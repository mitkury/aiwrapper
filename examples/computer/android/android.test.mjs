import assert from 'node:assert/strict';
import test from 'node:test';
import { PNG } from 'pngjs';
import { drive, readScreen } from '../controller.mjs';
import { setTimeout as delay } from 'node:timers/promises';
import { bridge, connect, inputArgs, label } from './device.mjs';
import { changed, screen } from '../screen.mjs';
import { monitor } from './monitor.mjs';
import { practice } from './practice.mjs';

function screenshot(width = 100, height = 200) {
  const png = new PNG({ width, height });
  png.data.fill(255);
  return PNG.sync.write(png);
}

const tap = { action: 'tap', point_2d: [250, 800] };
const phone = 'usb-123 device product:example model:Test_Phone transport_id:9\n';
const avd = 'emulator-5584 device product:sdk model:Virtual_Device transport_id:12\n';
const devices = (entries) => Buffer.from('List of devices attached\n' + entries);
const frame = screen(screenshot());
const options = {
  goal: 'Open Display',
  steps: 6,
  signal: new AbortController().signal,
  settle: 0
};

test('explicit physical target, online state and stable identity are required', async () => {
  await assert.rejects(
    connect(undefined, async () => devices(phone)),
    /explicitly/
  );
  await assert.rejects(
    connect(undefined, async () => devices(phone + avd)),
    /Choose one/
  );
  await assert.rejects(
    connect(undefined, async () => devices('')),
    /No devices/
  );
  await assert.rejects(
    connect('usb-123', async () => devices(phone.replace('device', 'unauthorized'))),
    /authorize/
  );
  const calls = [];
  const d = await connect('usb-123', async (args) => {
    calls.push(args);
    return args[0] === 'devices' ? devices(phone + avd) : 'another-phone';
  });
  assert.equal(d.name, 'Test Phone');
  await assert.rejects(d.act(tap, frame), /Device changed/);
  assert.deepEqual(calls.slice(1), [['-t', '9', 'get-serialno']]);
});

test('one emulator uses the pinned ADB transport for the whole decision loop', async () => {
  const sent = [];
  const d = await connect(undefined, async (args) => {
    if (args[0] === 'devices') return devices(avd);
    assert.deepEqual(args.slice(0, 2), ['-t', '12']);
    switch (args[2]) {
      case 'exec-out':
        assert.deepEqual(args.slice(3), ['screencap', '-p']);
        return screenshot();
      case 'get-serialno':
        return 'emulator-5584\n';
      case 'shell':
        if (args[3] === 'getprop') return '1\n';
        sent.push(args.slice(2));
        return '';
      default:
        assert.fail('Unexpected ADB command');
    }
  });
  assert.equal(d.emulator, true);
  const result = await drive({
    ...options,
    device: d,
    plan: async ({ history, png }) => {
      assert.equal(frame.png, png);
      return history.length ? { action: 'done' } : tap;
    }
  });
  assert.equal(result.status, 'done');
  assert.deepEqual(sent, [['shell', 'input', 'tap', '25', '160']]);
});

test('gestures, navigation and remote shell quoting have a closed command surface', () => {
  assert.deepEqual(inputArgs({ ...tap, action: 'hold' }, frame), [
    'swipe',
    '25',
    '160',
    '25',
    '160',
    '700'
  ]);
  assert.deepEqual(inputArgs({ ...tap, action: 'swipe', end_2d: [999, 0] }, frame), [
    'swipe',
    '25',
    '160',
    '99',
    '0',
    '340'
  ]);
  assert.deepEqual(inputArgs({ action: 'swipe_up' }, frame), ['swipe', '50', '160', '50', '45', '340']);
  assert.deepEqual(inputArgs({ action: 'swipe_down' }, frame), [
    'swipe',
    '50',
    '45',
    '50',
    '160',
    '340'
  ]);
  assert.throws(() => inputArgs({ ...tap, action: 'swipe', end_2d: tap.point_2d }, frame), /distinct/);
  assert.deepEqual(inputArgs({ action: 'select_all' }, frame), [
    'keycombination',
    'KEYCODE_CTRL_LEFT',
    'KEYCODE_A'
  ]);
  assert.deepEqual(inputArgs({ action: 'recents' }, frame), ['keyevent', 'KEYCODE_APP_SWITCH']);
  assert.deepEqual(inputArgs({ action: 'type', text: "it's $5; (ok)" }, frame), [
    'text',
    "'it'\\''s%s$5;%s(ok)'"
  ]);
  for (const text of ['a\nb', 'a%sb', '★', '', ' '.repeat(241)]) {
    assert.throws(() => inputArgs({ action: 'type', text }, frame));
  }
  for (const point_2d of [[1000, 10], [-1, 0], [50.5, 80], ['1', 2], null]) {
    assert.throws(() => inputArgs({ ...tap, point_2d }, frame));
  }
  for (const action of ['shell', 'constructor', 'keyevent', 'unlock', 'swipe']) {
    assert.throws(() => inputArgs({ ...tap, action }, frame));
  }
});

test('model image stays bounded, coordinates use native pixels and stale targets are rejected', () => {
  const big = screen(screenshot(1080, 2400));
  assert.equal(big.preview.height, 840);
  assert.deepEqual(inputArgs(tap, big), ['tap', '270', '1920']);
  assert.ok(changed(frame, screen(screenshot(200, 100))));
  const patch = screen(screenshot());
  for (let y = 155; y < 165; y++) patch.preview.data.fill(0, (y * 100 + 20) * 4, (y * 100 + 30) * 4);
  assert.equal(changed(frame, patch), false);
  assert.equal(changed(frame, patch, tap.point_2d), true);
});

test('rotation, cancellation and failed approvals never dispatch a stale input', async () => {
  let i = 0;
  const rotated = screen(screenshot(200, 100));
  const device = {
    label,
    capture: async () => (i++ % 2 ? rotated : frame),
    act: () => assert.fail('Unexpected input')
  };
  const result = await drive({ ...options, device, plan: async () => tap });
  assert.equal(result.status, 'blocked');
  assert.equal(i, 6);
  device.capture = async () => frame;
  for (const phase of ['plan', 'review', 'show']) {
    const controller = new AbortController();
    const cancel = async () => {
      controller.abort();
      return tap;
    };
    await assert.rejects(
      drive({
        ...options,
        device,
        signal: controller.signal,
        plan: async () => tap,
        [phase]: phase === 'show' ? (e) => e.status === 'Acting' && cancel() : cancel
      }),
      { name: 'AbortError' }
    );
  }
});

test('blank screens, repeated taps and waits are bounded', async () => {
  let taps = 0;
  const device = { label, capture: async () => frame, act: async () => taps++ };
  const result = await drive({ ...options, device, plan: async () => tap });
  assert.equal(result.status, 'blocked');
  assert.equal(taps, 2);
  const waiting = await drive({ ...options, device, steps: 2, plan: async () => ({ action: 'wait' }) });
  assert.equal(waiting.status, 'limit');
  device.capture = async () => ({ ...frame, visible: false });
  await assert.rejects(drive({ ...options, device, plan: async () => tap }), /Blank/);
  assert.equal(taps, 2);
});

test('reading a screen can never dispatch input, even if the model returns a gesture', async () => {
  const device = { label, capture: async () => frame, act: () => assert.fail('Unexpected input') };
  await assert.rejects(
    readScreen({ ...options, device, plan: async () => tap }),
    /Missing screen answer/
  );
  const answer = await readScreen({
    ...options,
    device,
    plan: async (request) => {
      assert.equal(request.read_only, true);
      assert.equal(request.png, frame.png);
      return { answer: 'The total is $96.60.' };
    }
  });
  assert.equal(answer, 'The total is $96.60.');
});

test('a second type action cannot append a duplicate even after a wait', async () => {
  let sent = 0;
  const device = { label, capture: async () => frame, act: async () => sent++ };
  const result = await drive({
    ...options,
    device,
    plan: async ({ history, just_typed }) => {
      assert.equal(just_typed, history.length > 0);
      return history.length === 1 ? { action: 'wait' } : { action: 'type', text: 'Mars' };
    }
  });
  assert.equal(sent, 1);
  assert.equal(result.status, 'blocked');
});

test('operator can cancel a preview with Escape, approve the next one and take over', async () => {
  const sent = [];
  const device = {
    label,
    name: 'Test',
    serial: 'offline',
    capture: async () => frame,
    act: async (d) => sent.push(d.action)
  };
  await monitor({
    ...options,
    device,
    headless: true,
    plan: async ({ history, read_only }) =>
      read_only ? { answer: 'Screen answer' } : history.length ? { action: 'done' } : tap,
    ready: async (page) => {
      page.setDefaultTimeout(4000);
      await page.click('#read');
      await page.getByText('Screen answer').waitFor();
      assert.deepEqual(sent, []);
      await page.click('#start');
      await page.locator('#mark').waitFor();
      await page.keyboard.press('Escape');
      await page.getByText('Stopped', { exact: true }).waitFor();
      assert.deepEqual(sent, []);
      await page.click('#start');
      await page.click('#approve');
      await page.getByText('done', { exact: true }).first().waitFor();
      await page.click('[data-key=home]');
      await page.locator('li').filter({ hasText: 'Manual' }).waitFor();
      assert.deepEqual(sent, ['tap', 'home']);
    }
  });
});

test(
  'local model reaches the correct switch state in exactly two taps',
  {
    skip: process.env.ANDROID_LOCAL_TEST !== '1'
  },
  async () => {
    const device = await practice();
    try {
      let taps = 0;
      const result = await drive({
        ...options,
        goal: 'Turn on Dark theme in Display settings.',
        device,
        show: ({ decision }) => {
          if (decision?.action === 'tap') taps++;
        }
      });
      assert.equal(result.status, 'done');
      assert.equal(taps, 2);
      assert.equal((await device.capture()).preview.data.readUInt32BE(0), 0x1e2024ff);
    } finally {
      await device.close();
    }
  }
);

test(
  'real AIWrapper emulator returns from Settings to the launcher',
  {
    skip: !process.env.ANDROID_EMULATOR_TEST,
    timeout: 45000
  },
  async () => {
    const device = await connect(process.env.ANDROID_EMULATOR_TEST);
    assert.ok(device.emulator, 'Only run this check on the example emulator');
    const adb = async (...args) => (await bridge(['-s', device.serial, ...args])).toString();
    const name = await adb('emu', 'avd', 'name');
    assert.equal(name.split(/\r?\n/)[0], 'aiwrapper_35');
    assert.equal((await adb('shell', 'getprop', 'sys.boot_completed')).trim(), '1');
    await adb('shell', 'am', 'start', '-W', '-a', 'android.settings.SETTINGS');
    const foreground = async () =>
      (await adb('shell', 'dumpsys', 'activity', 'activities'))
        .split('\n')
        .find((line) => /topResumedActivity|mResumedActivity/.test(line)) || '';
    assert.match(await foreground(), /com\.android\.settings/);
    const before = await device.capture();
    assert.ok(before.visible);
    await device.act({ action: 'home' }, before);
    for (let i = 0; i < 12; i++) {
      await delay(350);
      if (/launcher/i.test(await foreground())) {
        assert.ok(changed(before, await device.capture()));
        return;
      }
    }
    assert.fail('Expected the launcher in the foreground');
  }
);

test('workspace checks the AVD name on the pinned transport before admitting it', async () => {
  const send = async (args) => {
    if (args[0] === 'devices') return devices(avd);
    assert.deepEqual(args.slice(0, 2), ['-t', '12']);
    if (args[2] === 'shell') return '1\n';
    assert.deepEqual(args.slice(2), ['emu', 'avd', 'name']);
    return 'other\r\nOK\r\n';
  };
  await assert.rejects(connect('emulator-5584', send, 'aiwrapper_35'), /Expected the aiwrapper_35/);
});
