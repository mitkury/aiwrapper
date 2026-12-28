import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setImmediate as tick } from 'node:timers/promises';
import { PNG } from 'pngjs';
import { Controller } from './controller.mjs';
import { command, summary } from './trial.mjs';
import { locate, toPixels } from './vision.mjs';
import { openBoard } from './board.mjs';
import { replay } from './speech.mjs';

function fixture() {
  const pending = [],
    clicks = [],
    errors = [];
  const agent = new Controller({
    mode: 'stream',
    viewport: { width: 640, height: 400 },
    point(png, instruction) {
      const next = Promise.withResolvers();
      pending.push({ png, instruction, ...next });
      return next.promise;
    },
    click(x, y) {
      clicks.push([x, y]);
    },
    fail(error) {
      errors.push(error);
    }
  });
  agent.steer('Click orange');
  agent.offer('first');
  return { agent, pending, clicks, errors };
}

test('inference consumes the latest frame and skips the backlog', async () => {
  const { agent, pending, clicks } = fixture();
  agent.offer('intermediate');
  agent.offer('latest');
  assert.equal(pending.length, 1);
  pending[0].resolve([50, 50]);
  await tick();
  assert.equal(agent.stats.staleFrame, 1);
  assert.equal(pending[1].png, 'latest');
  pending[1].resolve([500, 500]);
  await tick();
  agent.offer('latest');
  assert.equal(pending.length, 2);
  assert.deepEqual(clicks, [[320, 200]]);
});

test('a correction on unchanged pixels cancels the old action, and stop drops the new one', async () => {
  const { agent, pending, clicks } = fixture();
  agent.steer('Click blue');
  pending[0].resolve([250, 250]);
  await tick();
  assert.equal(pending[1].instruction, 'Click blue');
  agent.steer(null);
  pending[1].resolve([750, 750]);
  await tick();
  assert.equal(agent.stats.staleIntent, 2);
  assert.deepEqual(clicks, []);
  agent.steer('Click orange');
  agent.close();
  pending[2].resolve([100, 100]);
  await tick();
  assert.deepEqual(clicks, []);
});

test('reject malformed or out-of-range coordinates before dispatch', async () => {
  for (const point of [[1000, 0], [-1, 200], [NaN, 20], [0.4, 100], [], undefined]) {
    assert.throws(() => toPixels(point, { width: 640, height: 400 }), /coordinates/);
  }
  const { pending, errors, clicks } = fixture();
  pending[0].resolve([640, 1100]);
  await tick();
  assert.equal(errors.length, 1);
  assert.deepEqual(clicks, []);
});

test('the tracker learns an arbitrary pixel color and rejects ambiguous or absent patches', () => {
  function picture(xs) {
    const image = new PNG({ width: 120, height: 80 });
    for (let x of xs) {
      for (let i = x - 6; i <= x + 6; i++)
        for (let j = 20; j <= 32; j++) image.data.writeUInt32BE(0xb7f14aff, (j * image.width + i) * 4);
    }
    return PNG.sync.write(image).toString('base64');
  }
  const sample = locate(picture([15]), { x: 15, y: 25 });
  assert.equal(locate(picture([60]), sample).x, 60);
  assert.equal(locate(picture([15, 60]), sample), null);
  assert.equal(locate(picture([]), sample), null);
  assert.equal(locate(picture([15]), { x: 40, y: 30 }), null);
});

test('stop has priority and ambiguous speech does not select a color', () => {
  assert.equal(command('stop clicking orange'), 'pause');
  assert.equal(command('Click the BLUE circle'), 'blue');
  assert.equal(command('blue or orange'), null);
  assert.equal(command('keep going'), null);
  assert.deepEqual(
    summary([
      { hit: true, ms: 7 },
      { hit: false, ms: 25 },
      { hit: true, ms: 11 }
    ]),
    { hits: 2, misses: 1, mean: 9, p50: 7, p95: 11 }
  );
});

test('the scorer records late input even when paused', async () => {
  const board = await openBoard(17, () => {});
  try {
    await board.start('orange', 10000);
    await board.steer(null);
    await board.click(5, 5);
    const [click] = await board.finish();
    assert.equal(click.requested, null);
    assert.equal(click.hit, false);
  } finally {
    await board.close();
  }
});

test('new speech preempts an older transcription before it finishes', async () => {
  const wave = Buffer.alloc(44 + 32 * 680);
  wave.write('RIFF');
  wave.write('WAVEfmt ', 8);
  wave.writeUInt32LE(16, 16);
  wave.writeUInt16LE(1, 20);
  wave.writeUInt16LE(1, 22);
  wave.writeUInt32LE(16000, 24);
  wave.writeUInt16LE(16, 34);
  wave.write('data', 36);
  wave.writeUInt32LE(wave.length - 44, 40);
  wave.writeInt16LE(900, 44);
  wave.writeInt16LE(900, 44 + 320 * 32);
  const first = Promise.withResolvers();
  const events = [];
  let count = 0;
  await replay(wave, {
    signal: new AbortController().signal,
    onSpeech() {
      if (++count === 2) first.resolve('orange');
    },
    transcribe: () => (count === 1 ? first.promise : 'blue'),
    receive: (phrase, current) => events.push([phrase.text, current])
  });
  assert.deepEqual(events, [
    ['orange', false],
    ['blue', true]
  ]);
});
