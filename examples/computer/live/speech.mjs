// A microphone-free, repeatable input stream. Send only audio that has arrived
// so far to a local recognizer. The agent never receives the reference script.
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const model = fileURLToPath(new URL('../../../.cache/computer/ggml-tiny.en.bin', import.meta.url));
const bytesPerMs = 32; // 16 kHz, mono PCM16

export async function sample() {
  const dir = await mkdtemp(join(tmpdir(), 'computer-voice-'));
  try {
    const file = join(dir, 'commands.wav');
    await exec('say', [
      '-o',
      file,
      '--file-format=WAVE',
      '--data-format=LEI16@16000',
      'Click the orange circle. [[slnc 500]] Keep going for a little while. [[slnc 1100]] Now click the blue circle. [[slnc 2000]] Please stop.'
    ]);
    return await readFile(file);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function audioData(wav) {
  if (
    wav.toString('ascii', 0, 4) !== 'RIFF' ||
    wav.toString('ascii', 8, 12) !== 'WAVE' ||
    wav.readUInt16LE(20) !== 1 ||
    wav.readUInt16LE(22) !== 1 ||
    wav.readUInt32LE(24) !== 16000 ||
    wav.readUInt16LE(34) !== 16
  )
    throw Error('Expected a mono 16 kHz PCM16 WAV');
  for (let pos = 12; pos + 8 <= wav.length;) {
    const size = wav.readUInt32LE(pos + 4);
    if (wav.toString('ascii', pos, pos + 4) === 'data') return wav.subarray(pos + 8, pos + 8 + size);
    pos += 8 + size + (size % 2);
  }
  throw Error('No WAV data');
}

async function recognize(samples, signal) {
  const header = Buffer.from(
    '524946460000000057415645666d74201000000001000100803e0000007d0000020010006461746100000000',
    'hex'
  );
  header.writeUInt32LE(samples.length + 36, 4);
  header.writeUInt32LE(samples.length, 40);
  const task = exec('whisper-cli', ['-ng', '-np', '-nt', '-otxt', '-of', '-', '-m', model, '-f', '-'], {
    signal,
    timeout: 10000
  });
  task.child.stdin.on('error', () => {});
  task.child.stdin.end(Buffer.concat([header, samples]));
  return (await task).stdout.trim();
}

export async function replay(wav, { receive, signal, onSpeech, transcribe = recognize }) {
  const pcm = audioData(wav);
  const start = performance.now();
  let first,
    last,
    onset,
    generation = 0,
    pending = Promise.resolve(),
    failure;
  for (let pos = 0; pos < pcm.length; pos += 20 * bytesPerMs) {
    const end = Math.min(pcm.length, pos + 20 * bytesPerMs);
    await delay(Math.max(0, start + end / bytesPerMs - performance.now()), undefined, { signal });
    if (failure) throw failure;
    for (let i = pos; i + 1 < end; i += 2) {
      if (Math.abs(pcm.readInt16LE(i)) > 450) {
        if (first === undefined) {
          generation++;
          first = Math.max(0, pos - 100 * bytesPerMs);
          onset = pos / bytesPerMs;
          await onSpeech?.();
        }
        last = end;
        break;
      }
    }
    if (first === undefined || (end - last < 240 * bytesPerMs && end < pcm.length)) continue;
    // Keep listening during inference. A new phrase can invalidate a late transcript.
    const samples = pcm.subarray(first, end);
    const endMs = last / bytesPerMs,
      startMs = onset,
      id = generation;
    pending = pending
      .then(async () => {
        const text = await transcribe(samples, signal);
        signal.throwIfAborted();
        await receive(
          { text, startMs, endMs, recognizedMs: Math.round(performance.now() - start) },
          id === generation
        );
      })
      .catch((error) => {
        failure = error;
      });
    first = undefined;
  }
  await pending;
  if (failure) throw failure;
}
