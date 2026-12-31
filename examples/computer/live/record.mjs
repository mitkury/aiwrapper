// Replay one synthetic WAV into both policies and save the actual observations.
// The recording is self-contained. Only the local test script is voiced.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { sample, replay } from './speech.mjs';
import { command, trial } from './trial.mjs';

const output = new URL('../../../test-results/', import.meta.url);
const wave = await sample();
const template = await readFile(new URL('viewer.html', import.meta.url), 'utf8');
await mkdir(output, { recursive: true });

async function record(guarded) {
  const events = [];
  const abort = new AbortController();
  let origin, previous;
  const now = () => (origin ? Math.round(performance.now() - origin) : 0);
  function trace(event) {
    if (event.type === 'instruction' && event.text === 'Pause') event = { type: 'listening' };
    events.push({ ...event, at: now() });
  }
  const result = await trial({
    mode: 'stream',
    duration: 30000,
    start: null,
    trace,
    async control({ steer, stop }) {
      origin = performance.now();
      await replay(wave, {
        signal: abort.signal,
        onSpeech: guarded ? () => steer('Pause') : undefined,
        async receive(phrase, current) {
          trace({ type: 'text', ...phrase });
          const intent = command(phrase.text);
          if (intent) previous = intent === 'pause' ? null : phrase.text;
          if (guarded && !current) return;
          if (intent) await steer(phrase.text);
          else if (guarded && previous && /keep going/i.test(phrase.text)) await steer(previous);
        }
      });
      await delay(1200);
      stop();
    }
  }).finally(() => abort.abort());
  const duration = now();
  const data = { events, duration, guarded, wav: wave.toString('base64'), audioMs: wave.length / 32 };
  const html = template.replace('/*TRACE*/null', () => JSON.stringify(data).replaceAll('<', '\\u003c'));
  const name = guarded ? 'live-replay' : 'live-overlap';
  await writeFile(new URL(name + '.html', output), html);
  const commands = events.filter((e) => e.type === 'instruction');
  const phrases = events.filter((e) => e.type === 'text');
  const scores = events.filter((e) => e.type === 'score');
  const pause = commands.find((e) => e.intent === 'pause');
  const spokenStop = phrases.find((e) => command(e.text) === 'pause');
  const duringRecognition = scores.filter((e) => e.at > spokenStop?.endMs && e.at < pause?.at).length;
  const hits = (color) => result.clicks.filter((e) => e.requested === color && e.hit).length;
  const report = {
    commands,
    phrases,
    duringRecognition,
    orange: hits('orange'),
    blue: hits('blue'),
    whilePaused: result.clicks.filter((c) => !c.requested).length,
    misses: result.misses,
    staleIntent: result.staleIntent,
    firstClickMs: scores[0]?.at,
    duration
  };
  console.log(name, report);
  await writeFile(new URL(name + '.json', output), JSON.stringify(report, null, 2) + '\n');
  if (!report.orange || !report.blue || !pause || report.whilePaused || (guarded && duringRecognition))
    process.exitCode = 1;
}

await record(false);
await record(true);
