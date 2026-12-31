import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { screenReader } from '../screen.mjs';
import { toPixels } from '../live/vision.mjs';

const run = promisify(execFile);
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
const adb =
  [
    sdk,
    fileURLToPath(new URL('../../../.cache/android-sdk', import.meta.url)),
    join(homedir(), 'Library/Android/sdk'),
    join(homedir(), 'Android/Sdk')
  ]
    .filter(Boolean)
    .map((root) => join(root, 'platform-tools', 'adb'))
    .find(existsSync) || 'adb';

export async function bridge(args, signal) {
  try {
    const { stdout } = await run(adb, args, {
      encoding: 'buffer',
      timeout: 12000,
      maxBuffer: 32 * 1024 * 1024,
      signal
    });
    return stdout;
  } catch (error) {
    signal?.throwIfAborted();
    if (error.code === 'ENOENT') throw Error('Install Android Platform Tools and set ANDROID_HOME.');
    // execFile errors can contain the text the operator typed.
    throw Error('ADB request failed. Check the device connection and USB debugging authorization.');
  }
}

export async function listDevices(send = bridge) {
  const output = await send(['devices', '-l']);
  return output
    .toString()
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .filter(Boolean)
    .map((line) => {
      const [serial, state] = line.trim().split(/\s+/);
      return {
        serial,
        state,
        model: line.match(/\bmodel:(\S+)/)?.[1]?.replaceAll('_', ' ') ?? 'Android',
        transport: line.match(/\btransport_id:(\d+)/)?.[1]
      };
    });
}

export async function connect(serial, send = bridge, expectedAvd) {
  const devices = await listDevices(send);
  if (!serial && devices.length !== 1) {
    throw Error(
      devices.length
        ? 'Choose one device with --serial.'
        : 'No devices. Start an emulator or connect an authorized phone.'
    );
  }
  const device = serial ? devices.find((d) => d.serial === serial) : devices[0];
  if (!device || device.state !== 'device' || !device.transport) {
    throw Error('Device unavailable. Check adb devices -l and authorize debugging on the phone.');
  }
  const request = (args, signal) => send(['-t', device.transport, ...args], signal);
  const emulator =
    /^emulator-\d+$/.test(device.serial) &&
    (await request(['shell', 'getprop', 'ro.kernel.qemu'])).toString().trim() === '1';
  if (!emulator && !serial) throw Error('Select a dedicated phone explicitly with --serial.');
  if (
    expectedAvd &&
    (!emulator || (await request(['emu', 'avd', 'name'])).toString().split(/\r?\n/)[0] !== expectedAvd)
  )
    throw Error(`Expected the ${expectedAvd} test emulator on ${serial}.`);
  const screen = screenReader();
  async function verifyTarget(signal) {
    if ((await request(['get-serialno'], signal)).toString().trim() !== device.serial) {
      throw Error('Device changed. Reconnect before continuing.');
    }
    signal?.throwIfAborted();
  }
  return {
    label,
    name: device.model,
    serial: device.serial,
    emulator,
    async inspect(signal) {
      await verifyTarget(signal);
      const focus = (
        await request(
          [
            'exec-out',
            'dumpsys window displays | grep -m1 mCurrentFocus; dumpsys input_method | grep -m1 mServedInputConnection= | cut -c1-55'
          ],
          signal
        )
      ).toString();
      const match = focus.match(/mCurrentFocus=Window\{([a-f\d]+) u\d+ ([\w.]+)\//i);
      if (!match) throw Error('Android has no focused app. Unlock the test emulator and open an app.');
      return {
        window: match[1],
        app: match[2],
        editing: /mServedInputConnection=RemoteInputConnection/.test(focus)
      };
    },
    async capture(signal) {
      await verifyTarget(signal);
      return screen(await request(['exec-out', 'screencap', '-p'], signal));
    },
    async act(action, frame, signal) {
      const args = inputArgs(action, frame);
      await verifyTarget(signal);
      await request(['shell', 'input', ...args], signal);
    }
  };
}

const keys = new Map([
  ['back', 'BACK'],
  ['home', 'HOME'],
  ['recents', 'APP_SWITCH'],
  ['enter', 'ENTER'],
  ['delete', 'DEL']
]);

export function inputArgs({ action, point_2d, end_2d, text }, frame) {
  if (action === 'swipe_up' || action === 'swipe_down') {
    const [start, end] = action === 'swipe_up' ? [800, 225] : [225, 800];
    return inputArgs({ action: 'swipe', point_2d: [500, start], end_2d: [500, end] }, frame);
  }
  if (action === 'select_all') return ['keycombination', 'KEYCODE_CTRL_LEFT', 'KEYCODE_A'];
  if (keys.has(action)) return ['keyevent', 'KEYCODE_' + keys.get(action)];
  if (action === 'type') {
    if (typeof text !== 'string' || !/^[ -~]{1,240}$/.test(text) || text.includes('%s')) {
      throw Error('Enter 1–240 printable ASCII characters without a literal %s.');
    }
    // adb shell reparses the command on Android. Quote for that shell too.
    return ['text', "'" + text.replaceAll(' ', '%s').replaceAll("'", "'\\''") + "'"];
  }
  if (!['tap', 'hold', 'swipe'].includes(action)) throw Error('Unknown Android action.');
  const from = toPixels(point_2d, frame);
  if (action === 'tap') return ['tap', String(from.x), String(from.y)];
  const to = action === 'hold' ? from : toPixels(end_2d, frame);
  if (action === 'swipe' && from.x === to.x && from.y === to.y)
    throw Error('A swipe needs distinct start and end points.');
  return ['swipe', ...[from.x, from.y, to.x, to.y, action === 'hold' ? 700 : 340].map(String)];
}

export function label(decision, frame) {
  const [, x, y, endX, endY] = inputArgs(decision, frame);
  switch (decision.action) {
    case 'select_all':
      return 'Select all text';
    case 'type':
      return `Type ${decision.text.length} characters`;
    case 'tap':
      return `Tap at (${x}, ${y})`;
    case 'hold':
      return `Hold at (${x}, ${y})`;
    case 'swipe_up':
      return 'Swipe up';
    case 'swipe_down':
      return 'Swipe down';
    case 'swipe':
      return `Swipe (${x}, ${y}) → (${endX}, ${endY})`;
    default:
      return 'Press ' + decision.action;
  }
}
