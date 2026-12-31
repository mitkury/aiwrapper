import { parseArgs } from 'node:util';
import { connect, listDevices } from './device.mjs';
import { drive, readScreen } from '../controller.mjs';
import { monitor } from './monitor.mjs';
import { practice } from './practice.mjs';

async function main() {
  const { values } = parseArgs({
    options: {
      serial: { type: 'string' },
      list: { type: 'boolean' },
      practice: { type: 'boolean' },
      goal: { type: 'string' },
      read: { type: 'string' },
      steps: { type: 'string', default: '12' },
      auto: { type: 'boolean' },
      headless: { type: 'boolean' },
      help: { type: 'boolean' }
    }
  });
  if (values.help) {
    console.log(`node examples/computer/android/run.mjs --list
./examples/computer/local.sh --android [--serial ID | --practice] [--goal '...'] [--steps 12] [--auto] [--headless]
Use --read 'question' to inspect the current screen once without sending input.
Review each action by default. --auto permits actions without approval for this session.
Headless runs require --auto and a goal. Use only dedicated unlocked test devices.`);
    return;
  }
  if (values.list) {
    const devices = await listDevices();
    if (!devices.length) console.log('No Android devices connected.');
    for (const d of devices) console.log(d.serial, d.state, d.model);
    return;
  }
  const steps = Number(values.steps);
  if (!Number.isInteger(steps) || steps < 1 || steps > 100) throw Error('Choose 1–100 steps.');
  if (values.practice && values.serial !== undefined) throw Error('Choose practice or a device.');
  if (values.serial === '') throw Error('Provide a device serial.');
  if (values.read !== undefined && (values.auto || values.goal !== undefined))
    throw Error('Use --read on its own without --auto or --goal.');
  const goal = values.goal ?? (values.practice ? 'Turn on Dark theme in Display settings.' : '');
  if (values.read === undefined && values.headless && (!values.auto || !goal.trim()))
    throw Error('Headless runs need --auto and --goal.');
  const device = values.practice ? await practice() : await connect(values.serial);
  const controller = new AbortController();
  const stop = () => controller.abort();
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  try {
    const options = { device, goal, steps, auto: !!values.auto, signal: controller.signal };
    if (values.read !== undefined) {
      console.log(await readScreen({ ...options, goal: values.read }));
      return;
    }
    if (!values.headless) return await monitor(options);
    console.log(`Automatic control · ${device.name} · ${device.serial}`);
    const result = await drive({
      ...options,
      show: ({ step, note }) => {
        if (note) console.log(step ?? '·', note);
      }
    });
    console.log(JSON.stringify(result));
    if (result.status !== 'done') process.exitCode = 2;
  } finally {
    process.off('SIGINT', stop);
    process.off('SIGTERM', stop);
    await device.close?.();
  }
}

main().catch((error) => {
  console.error(error.name === 'AbortError' ? 'Stopped.' : error.message);
  process.exitCode = 1;
});
