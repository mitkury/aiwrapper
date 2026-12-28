import { parseArgs } from 'node:util';
import { trial } from './trial.mjs';

const { values } = parseArgs({
  options: {
    seconds: { type: 'string', default: '60' },
    seed: { type: 'string', default: '17' },
    mode: { type: 'string', default: 'all' },
    move: { type: 'boolean', default: false }
  }
});
const seconds = Number(values.seconds),
  seed = Number(values.seed);
const modes = values.move ? ['serial', 'stream'] : ['serial', 'stream', 'track'];
if (!Number.isInteger(seconds) || seconds < 1 || seconds > 300 || !Number.isSafeInteger(seed)) {
  throw Error('Use 1–300 whole seconds and an integer seed.');
}
if (values.mode !== 'all' && !modes.includes(values.mode))
  throw Error('Use all or one of ' + modes.join(', '));
for (const mode of modes) {
  if (values.mode !== 'all' && values.mode !== mode) continue;
  console.error('Running', mode, 'for', seconds, 's…');
  const result = await trial({ mode, duration: seconds * 1000, seed, move: values.move });
  const { clicks, ...stats } = result;
  if (values.move) {
    const shifted = clicks.filter((c) => c.shifted);
    stats.shifted = shifted.length;
    stats.shiftedHits = shifted.filter((c) => c.hit).length;
  }
  console.error({ ...stats, firstClickMs: Math.round(clicks[0]?.at) });
  console.log(JSON.stringify(result));
  if (!result.hits) process.exitCode = 1;
}
