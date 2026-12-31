import assert from 'node:assert/strict';
import test from 'node:test';
import { PNG } from 'pngjs';
import { screen, screenReader } from '../screen.mjs';
import { label } from '../android/device.mjs';
import { prepare } from './plan.mjs';
import { runTask } from './agent.mjs';
import { input } from './linux.mjs';
import { monitor } from './monitor.mjs';

function frame(value) {
  const png = new PNG({ width: 100, height: 100 });
  png.data.fill(value);
  for (let i = 3; i < png.data.length; i += 4) png.data[i] = 255;
  return screen(PNG.sync.write(png));
}

function setup(steps) {
  const calls = [],
    captures = [],
    controller = new AbortController();
  const guest = (name, value) => ({
    label,
    frame: frame(value),
    focus: { app: name === 'linux' ? 'Mousepad' : 'dev.example', window: name, editing: true },
    async inspect() {
      return { ...this.focus };
    },
    async capture() {
      captures.push(name);
      return this.frame;
    },
    async act(decision) {
      calls.push([name, decision]);
    }
  });
  const devices = { linux: guest('linux', 150), android: guest('android', 220) };
  const options = {
    goal: 'Copy the code from Linux to Android.',
    signal: controller.signal,
    devices,
    route: async (input) => {
      assert.equal(input.scope, 'transfer');
      assert.deepEqual(input.apps, { linux: 'Mousepad', android: 'dev.example' });
      assert.equal(input.png, undefined);
      return { steps };
    },
    vision: async ({ png, desktop, read_only }) => {
      assert.equal(png, devices[desktop ? 'linux' : 'android'].frame.png);
      if (read_only) return { answer: desktop ? '7612' : 'Complete' };
      return { action: 'tap', point_2d: [200, 400] };
    }
  };
  return { calls, captures, options, controller };
}

const copy = { action: 'linux_to_android', task: 'code' };

test('read, transfer, tap once, return a new answer on the other device', async () => {
  const { options, calls } = setup([
    copy,
    { action: 'tap_android', task: 'Check' },
    { action: 'android_to_linux', task: 'status' }
  ]);
  options.goal = 'Copy the code from Linux to Android, tap Check, then copy status back.';
  const approvals = [];
  const result = await runTask({
    ...options,
    review: async ({ target, decision }) => approvals.push([target, decision])
  });
  assert.equal(result.status, 'done');
  assert.deepEqual(calls, [
    ['android', { action: 'type', text: '7612' }],
    ['android', { action: 'tap', point_2d: [200, 400] }],
    ['linux', { action: 'type', text: 'Complete' }]
  ]);
  assert.deepEqual(approvals, calls);
});

test('reject an invalid later step, duplicate copy or wrong device before reading any screen', async () => {
  for (const step of [
    { action: 'shell', task: 'whoami' },
    { action: 'launch_linux', task: 'editor; id' },
    { action: 'android_to_linux', task: 'unexpected' },
    copy
  ]) {
    const { options, captures } = setup([copy, step]);
    await assert.rejects(runTask(options));
    assert.deepEqual(captures, []);
  }
  const { options, captures } = setup([]);
  await assert.rejects(
    runTask({
      ...options,
      goal: 'Open Android settings',
      route: ({ scope }) => {
        assert.equal(scope, 'android');
        return { steps: [{ action: 'launch_linux', task: 'browser' }] };
      }
    }),
    /Unexpected device/
  );
  assert.deepEqual(captures, []);
});

test('never type a missing value, apply stale input or continue after cancellation', async () => {
  const { options, calls, controller } = setup([copy]);
  await assert.rejects(
    runTask({ ...options, vision: async () => ({ answer: 'not visible' }) }),
    /not visible/
  );
  await assert.rejects(
    runTask({
      ...options,
      review: () => {
        options.devices.android.frame = frame(130);
      }
    }),
    /Screen changed/
  );
  await assert.rejects(runTask({ ...options, review: () => controller.abort() }), {
    name: 'AbortError'
  });
  assert.deepEqual(calls, []);
});

test('Linux text travels on stdin. Only bounded points and known actions become commands', () => {
  const text = "'; echo $(id) && whoami";
  const [command, , stdin] = input({ action: 'type', text });
  assert.equal(stdin, text);
  assert.ok(command.endsWith('--file -'));
  assert.ok(!command.includes(text));
  assert.throws(() => input({ action: 'type', text: 'one\ntwo' }));
  assert.throws(() => input({ action: 'tap', point_2d: [1, 1000] }, frame(240)));
  assert.throws(() => input({ action: 'browser; whoami' }));
  assert.equal(
    input({ action: 'tap', point_2d: [250, 777] }, frame(120))[0],
    'xdotool mousemove 25 77 click 1'
  );
});

test('review window shows the destination, cancels and then approves one transfer', async () => {
  const { options, calls } = setup([copy]);
  const previous = [];
  await monitor({
    ...options,
    headless: true,
    route: (input) => {
      if (input.scope === 'auto') {
        previous.push(input.previous_device);
        return { steps: [{ action: 'read_' + input.previous_device, task: 'Title' }] };
      }
      return options.route(input);
    },
    ready: async (page) => {
      page.setDefaultTimeout(4500);
      await page.fill('#goal', 'Linux receipt');
      await page.click('#read');
      await page.waitForSelector('.result');
      assert.equal(await page.textContent('.result'), '7612');
      await page.fill('#goal', options.goal);
      let cancelled;
      for (const approve of [false, true]) {
        await page.click('#run');
        await page.waitForSelector('#approve:visible');
        assert.equal(
          await page.textContent('#proposal'),
          'Linux (Mousepad) → Android (dev.example) · Type “7612”'
        );
        assert.equal(await page.getAttribute('article.active', 'id'), 'android');
        assert.equal(calls.length, 0);
        if (approve) {
          await page.evaluate((id) => window.command({ kind: 'approve', id }), cancelled);
          assert.equal(await page.isVisible('#approve'), true);
          await page.click('#approve');
        } else {
          cancelled = Number(await page.getAttribute('#approve', 'data-id'));
          await page.keyboard.press('Escape');
        }
        await page.waitForSelector('#run:visible');
        assert.equal(await page.textContent('#status'), approve ? 'Finished' : 'Stopped');
        await page.evaluate(() => window.command({ kind: 'run', goal: 'Check the title' }));
      }
      assert.deepEqual(previous, ['linux', 'android']);
      assert.deepEqual(calls, [['android', { action: 'type', text: '7612' }]]);
    }
  });
});

test('questions and explicit read-only mode cannot dispatch input, even for imperative goals', async () => {
  const { options, calls, captures } = setup([copy]);
  const route = () => assert.fail('Unexpected planning');
  const result = await runTask({ ...options, route, goal: 'What is the bill amount?' });
  assert.equal(result.note, 'Linux · 7612\nAndroid · Complete');
  assert.equal(result.device, undefined);
  assert.deepEqual(captures.splice(0), ['linux', 'android']);
  options.devices.linux.inspect = () => assert.fail('Out of scope');
  await runTask({ ...options, route, readOnly: true, goal: 'Tap Check on Android' });
  assert.deepEqual(captures, ['android']);
  await assert.rejects(
    runTask({
      ...options,
      route,
      goal: 'Read the Android code',
      vision: async () => ({ action: 'tap' })
    }),
    /Missing screen answer/
  );
  assert.deepEqual(calls, []);
});

test('one named tap cannot turn into a navigation loop', async () => {
  const { options, calls } = setup([]);
  await runTask({ ...options, goal: 'Tap Check on Android.' });
  assert.deepEqual(calls, [['android', { action: 'tap', point_2d: [200, 400] }]]);
});

test('a transfer is rejected when either app changes, the field loses focus or one digit changes', async () => {
  for (const [edit, reason] of [
    [(d) => (d.linux.focus.window = 'other'), /Source changed/],
    [(d) => (d.android.focus.window = 'other'), /Destination focus/],
    [(d) => (d.android.focus.editing = false), /Destination focus/],
    [
      (d) => {
        const f = frame(150);
        f.preview.data.fill(0, 800, 824);
        d.linux.frame = f;
      },
      /Source changed/
    ],
    [
      (d) => {
        d.linux.capture = () => {
          throw Error('Disconnected');
        };
      },
      /Disconnected/
    ]
  ]) {
    const { options, calls } = setup([copy]);
    await assert.rejects(runTask({ ...options, review: () => edit(options.devices) }), reason);
    assert.deepEqual(calls, []);
  }
});

test('automatic transfers also check focus and recheck their source after extraction', async () => {
  const { options, calls } = setup([copy]);
  options.devices.android.focus.editing = false;
  await assert.rejects(runTask(options), /Focus a text field/);
  options.devices.android.focus.editing = true;
  await assert.rejects(
    runTask({
      ...options,
      vision: () => {
        options.devices.android.focus.window = 'other';
        return { answer: '12' };
      }
    }),
    /Destination focus/
  );
  await assert.rejects(
    runTask({
      ...options,
      vision: () => {
        options.devices.linux.frame = frame(133);
        return { answer: '12' };
      }
    }),
    /Source changed/
  );
  assert.deepEqual(calls, []);
});

test('an unchanged screen reuses only the last frame of the same guest', () => {
  const read = screenReader();
  const bytes = Buffer.from(frame(120).png, 'base64');
  const first = read(bytes);
  assert.equal(first, read(Buffer.from(bytes)));
  assert.notEqual(first, screenReader()(bytes));
  read(Buffer.from(frame(122).png, 'base64'));
  assert.notEqual(first, read(bytes));
});

test('transfer direction and unnamed clicks are enforced even if the planner overreaches', async () => {
  const { options, calls, captures } = setup([{ action: 'android_to_linux', task: 'code' }]);
  await assert.rejects(runTask(options), /direction/);
  assert.deepEqual(captures, []);
  await runTask({
    ...options,
    goal: 'Click File in Mousepad',
    route: () => ({ steps: [{ action: 'control_linux', task: 'open a browser' }] })
  });
  assert.deepEqual(calls, [['linux', { action: 'tap', point_2d: [200, 400] }]]);
});

test(
  'local planner routes a single copy and a round trip in order',
  { skip: !process.env.WORKSPACE_LOCAL_TEST, timeout: 30000 },
  async () => {
    const { options } = setup([]);
    options.devices.android.focus.app = 'dev.aiwrapper.tips';
    const plan = async (goal) =>
      (await prepare({ goal, devices: options.devices, signal: options.signal, show: () => {} })).map(
        (step) => step.device + '.' + step.operation
      );
    assert.deepEqual(await plan('Copy the visible app name from Android to Linux.'), [
      'android.read',
      'linux.paste'
    ]);
    assert.deepEqual(
      await plan(
        'Read the bill amount on Linux, paste it into Android, tap 15% on Android, then read the total on Android and paste it back into Linux.'
      ),
      ['linux.read', 'android.paste', 'android.tap', 'android.read', 'linux.paste']
    );
    assert.deepEqual(await plan('Open Firefox.'), ['linux.launch']);
  }
);
