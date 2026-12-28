import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

export function openModel() {
  const binary = fileURLToPath(
    new URL(
      '../../../target/debug/examples/computer' + (process.platform === 'win32' ? '.exe' : ''),
      import.meta.url
    )
  );
  const worker = spawn(binary, ['--points'], {
    env: {
      COMPUTER_PROVIDER: 'openai-compatible',
      COMPUTER_MODEL: 'qwen3-vl-2b',
      OPENAI_COMPATIBLE_BASE_URL: 'http://127.0.0.1:18998/v1'
    },
    stdio: ['pipe', 'pipe', 'inherit']
  });
  let failure;
  worker.on('error', (error) => (failure = error));
  worker.stdin.on('error', (error) => (failure = error));
  const replies = createInterface({ input: worker.stdout })[Symbol.asyncIterator]();
  return {
    async point(png, instruction) {
      if (failure) throw failure;
      worker.stdin.write(JSON.stringify({ png, instruction }) + '\n');
      const timeout = setTimeout(() => worker.kill(), 15000);
      try {
        const { value, done } = await replies.next();
        if (done)
          throw failure ?? Error('Vision worker stopped. Check the local model server and Rust build.');
        return JSON.parse(value).point_2d;
      } finally {
        clearTimeout(timeout);
      }
    },
    close: () => worker.kill()
  };
}

export function toPixels(point, { width, height }) {
  if (
    !Array.isArray(point) ||
    point.length !== 2 ||
    point.some((v) => !Number.isInteger(v) || v < 0 || v >= 1000)
  ) {
    throw Error('Out-of-range model coordinates');
  }
  return { x: Math.floor((point[0] * width) / 1000), y: Math.floor((point[1] * height) / 1000) };
}

// Learn a swatch from a model-chosen point. Reject background, small patches,
// separated lookalikes, and changes in size. No hard-coded target RGB values.
export function locate(png, sample) {
  const { width, height, data } = PNG.sync.read(Buffer.from(png, 'base64'));
  const rgb = sample.rgb ?? data.readUInt32BE((sample.y * width + sample.x) * 4);
  let x0 = width,
    x1 = -1,
    y0 = height,
    y1 = -1,
    count = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data.readUInt32BE(i) !== rgb) continue;
    const x = (i / 4) % width,
      y = Math.floor(i / 4 / width);
    x0 = Math.min(x, x0);
    x1 = Math.max(x, x1);
    y0 = Math.min(y, y0);
    y1 = Math.max(y, y1);
    count++;
  }
  const w = x1 - x0 + 1,
    h = y1 - y0 + 1;
  if (
    count < 100 ||
    count > (width * height) / 4 ||
    Math.abs(w - h) > w * 0.1 ||
    count < w * h * 0.7 ||
    (sample.count && Math.abs(count - sample.count) > sample.count * 0.1)
  )
    return null;
  const x = Math.round((x0 + x1) / 2),
    y = Math.round((y0 + y1) / 2);
  if (data.readUInt32BE((y * width + x) * 4) !== rgb) return null;
  return { x, y, rgb, count };
}
