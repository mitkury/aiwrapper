import { parseArgs } from 'node:util';
import { connect } from '../android/device.mjs';
import { runTask } from './agent.mjs';
import { linux } from './linux.mjs';
import { monitor } from './monitor.mjs';

async function main() {
  const {
    values: { goal, auto, headless, 'read-only': readOnly }
  } = parseArgs({
    options: {
      goal: { type: 'string' },
      'read-only': { type: 'boolean' },
      auto: { type: 'boolean' },
      headless: { type: 'boolean' }
    }
  });
  if (readOnly && (!headless || auto))
    throw Error('Use --read-only with --headless and without --auto.');
  if (headless && (!(auto || readOnly) || !goal?.trim()))
    throw Error('Headless runs need --goal and either --read-only or --auto.');
  const android = await connect('emulator-5584', undefined, 'aiwrapper_35');
  const controller = new AbortController();
  const stop = () => controller.abort();
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  const options = { devices: { linux, android }, goal, auto, signal: controller.signal };
  if (!headless) return monitor(options);
  const result = await runTask({
    ...options,
    readOnly,
    show: ({ target, note, steps, apps }) => {
      if (apps) console.log('Focused apps', apps);
      if (steps) console.log(steps.map((s) => s.device + ' · ' + s.operation).join(' → '));
      if (note) console.log(target, note);
    }
  });
  console.log(result.note);
  if (result.status !== 'done') process.exitCode = 2;
}

main().catch((error) => {
  console.error(error.name === 'AbortError' ? 'Stopped.' : error.message);
  process.exitCode = 1;
});
