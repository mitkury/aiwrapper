import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { screenReader } from '../screen.mjs';
import { toPixels } from '../live/vision.mjs';

const execute = promisify(execFile);
const config = fileURLToPath(new URL('../../../.cache/l/desk/ssh.config', import.meta.url));
const keys = new Map([
  ['home', 'super+d'],
  ['back', 'alt+Left'],
  ['recents', 'alt+Tab'],
  ['select_all', 'ctrl+a'],
  ['enter', 'Return'],
  ['delete', 'BackSpace'],
  ['address', 'ctrl+l'],
  ['escape', 'Escape']
]);
const apps = new Map([
  ['editor', 'mousepad'],
  ['calculator', 'galculator'],
  ['browser', 'firefox-esr']
]);

// Only fixed commands and validated pixel coordinates cross the SSH command line.
export function input({ action, point_2d, end_2d, text }, frame) {
  if (keys.has(action)) return [`xdotool key --clearmodifiers ${keys.get(action)}`, 'Press ' + action];
  if (apps.has(action))
    return [`nohup dbus-run-session ${apps.get(action)} </dev/null >/dev/null 2>&1 &`, 'Open ' + action];
  if (action === 'type') {
    if (typeof text !== 'string' || !/^[ -~]{1,240}$/.test(text))
      throw Error('Use 1–240 printable ASCII characters.');
    return ['xdotool type --clearmodifiers --delay 8 --file -', `Type ${text.length} characters`, text];
  }
  if (action === 'swipe_up' || action === 'swipe_down') {
    const down = action === 'swipe_up';
    return [`xdotool click --repeat 4 ${down ? 5 : 4}`, down ? 'Scroll down' : 'Scroll up'];
  }
  if (!['tap', 'hold', 'swipe'].includes(action)) throw Error('Unknown Linux action.');
  const { x, y } = toPixels(point_2d, frame);
  const start = `xdotool mousemove ${x} ${y}`;
  if (action === 'swipe') {
    const end = toPixels(end_2d, frame);
    return [
      `${start} mousedown 1 mousemove ${end.x} ${end.y} mouseup 1`,
      `Drag (${x}, ${y}) → (${end.x}, ${end.y})`
    ];
  }
  return [
    `${start} click ${action === 'tap' ? 1 : 3}`,
    `${action === 'tap' ? 'Click' : 'Right-click'} at (${x}, ${y})`
  ];
}

async function guest(command, signal, stdin = '') {
  signal?.throwIfAborted();
  const request = execute(
    'ssh',
    ['-T', '-F', config, 'lima-desk', `sudo -nHu deskuser env DISPLAY=:1 sh -c '${command}'`],
    { signal, encoding: 'buffer', timeout: 10000, maxBuffer: 8 * 1024 * 1024 }
  );
  request.child.stdin.on('error', () => {});
  request.child.stdin.end(stdin);
  try {
    return (await request).stdout;
  } catch {
    signal?.throwIfAborted();
    throw Error('Linux desktop unavailable. Check the desk VM and desk.service.');
  }
}

const screen = screenReader();
export const linux = {
  async inspect(signal) {
    const result = await guest(
      'id=$(xdotool getactivewindow 2>/dev/null) || exit 0; echo "$id"; xprop -id "$id" WM_CLASS',
      signal
    );
    const [window, wm] = result.toString().trim().split('\n');
    if (!/^\d+$/.test(window)) return { window: null, app: 'desktop' };
    const app = wm?.match(/"([\w.-]+)"$/)?.[1] ?? 'desktop';
    return { window, app };
  },
  label: (decision, frame) => input(decision, frame)[1],
  async capture(signal) {
    const bytes = await guest('scrot -z -o - | cat', signal);
    if (!bytes.length) throw Error('No Linux display. Check desk.service in the VM.');
    return screen(bytes);
  },
  async act(decision, frame, signal) {
    const [command, , stdin] = input(decision, frame);
    await guest(command, signal, stdin);
  }
};
