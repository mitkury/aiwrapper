import { PNG } from 'pngjs';
import { toPixels } from './live/vision.mjs';

// Compare the original bytes before decoding. Each device retains at most one screenshot.
export function screenReader() {
  let last, frame;
  return (bytes) => {
    if (last?.equals(bytes)) return frame;
    frame = screen(bytes);
    last = bytes.length <= 4 * 1024 * 1024 ? bytes : undefined;
    return frame;
  };
}

export function screen(bytes) {
  if (bytes.length < 24 || bytes.readUInt32BE(16) * bytes.readUInt32BE(20) > 16_000_000)
    throw Error('Unexpected screenshot dimensions.');
  const { width, height, data } = PNG.sync.read(bytes);
  // Leave room for base64, the goal and recent actions within the 2 MB Rust request.
  const ratio = Math.min(1, 840 / Math.max(width, height), Math.sqrt(345000 / (width * height)));
  const preview = new PNG({ width: Math.round(width * ratio), height: Math.round(height * ratio) });
  let visible = false;
  for (let y = 0; y < preview.height; y++) {
    const row = Math.floor(y / ratio) * width;
    for (let x = 0; x < preview.width; x++) {
      const pixel = data.readUInt32BE((row + Math.floor(x / ratio)) * 4);
      preview.data.writeUInt32BE(pixel, (y * preview.width + x) * 4);
      if (pixel >>> 8 !== 0) visible = true;
    }
  }
  let encoded;
  return {
    width,
    height,
    preview,
    visible,
    get png() {
      return (encoded ??= PNG.sync.write(preview, { deflateLevel: 2, colorType: 2 }).toString('base64'));
    }
  };
}

export function changed(before, after, point, { strict = false } = {}) {
  if (before === after) return false;
  if (before.width !== after.width || before.height !== after.height) return true;
  const { width, height, data } = before.preview;
  const target = point && toPixels(point, before.preview);
  let left = width,
    right = 0;
  let changes = 0,
    nearby = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data.readUInt32BE(i) === after.preview.data.readUInt32BE(i)) continue;
    if (strict) {
      // A blinking insertion caret can change a narrow column. A digit spans several.
      const x = (i / 4) % width;
      left = Math.min(left, x);
      right = Math.max(right, x);
      if (right - left >= 2) return true;
    }
    if (++changes > width * height * 0.012) return true;
    if (
      target &&
      Math.abs(((i / 4) % width) - target.x) < 18 &&
      Math.abs(Math.floor(i / 4 / width) - target.y) < 18 &&
      ++nearby > 40
    )
      return true;
  }
  return false;
}
