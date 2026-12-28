import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { after, before, beforeEach, test } from 'node:test';
import { modelPlan, observe, openDesk, run } from './driver.mjs';

const goal = { title: 'Día de playa ☀', scene: 'Dunes', stamp: true };
let page, browser;
before(async () => {
  ({ page, browser } = await openDesk(true));
});
beforeEach(async () => page.evaluate(() => window.resetEditor()));
after(async () => browser?.close());

test('mouse, key and input events reach the editor in two rounds', async () => {
  await page.evaluate(() => {
    window.received = [];
    for (const type of ['click', 'keydown', 'input']) {
      document.querySelector('#surface').addEventListener(type, (e) => {
        if (e.isTrusted) window.received.push([type, e.key || e.target.dataset.ref]);
      });
    }
  });
  const result = await run(page, goal);
  assert.equal(result.rounds, 2);
  assert.equal(result.actions, 5);
  const events = await page.evaluate(() => window.received);
  assert.deepEqual(
    events.filter(([type]) => type === 'click').map(([, ref]) => ref),
    ['1', '3', '5', '6', '8']
  );
  assert.ok(events.some(([type, key]) => type === 'keydown' && key === 'Tab'));
  assert.ok(events.some(([type, ref]) => type === 'input' && ref === '1'));
  assert.match((await observe(page)).saved, /Día de playa ☀ · Dunes · Stamp on/);
});

test('single actions and batches reach the same outcome for different goals', async () => {
  for (const scene of ['Coast', 'Dunes', 'Alpine']) {
    for (const stamp of [false, true]) {
      for (const single of [false, true]) {
        await page.evaluate(() => window.resetEditor());
        const result = await run(page, { ...goal, scene, stamp }, { single });
        assert.equal(result.rounds, single ? 3 + Number(stamp) + Number(scene !== 'Coast') : 2);
      }
    }
  }
});

test('an invalid batch has no partial effects', async () => {
  for (const actions of [[1, 88], [1, 1], [1, 6, 2], [1, 2, 3, 4, 5], []]) {
    await assert.rejects(run(page, goal, { plan: () => actions }), /control|actions|page change/);
    assert.equal(await page.inputValue('#title'), '');
  }
});

test('a moved target invalidates the observation', async () => {
  await assert.rejects(
    run(page, goal, {
      plan: async () => {
        await page.locator('#scenes').evaluate((el) => (el.style.flexDirection = 'row-reverse'));
        return [4];
      }
    }),
    /Screen changed/
  );
  assert.equal(await page.locator('#card').getAttribute('data-scene'), 'Coast');
  await page.locator('#scenes').evaluate((el) => (el.style.flexDirection = ''));
});

test('interrupt between actions drops the rest of the batch', async () => {
  const controller = new AbortController();
  await assert.rejects(
    run(page, goal, {
      signal: controller.signal,
      log: (line) => {
        if (line.startsWith('#1')) controller.abort();
      }
    }),
    { name: 'AbortError' }
  );
  assert.equal(await page.inputValue('#title'), goal.title);
  assert.equal(await page.locator('#card').getAttribute('data-scene'), 'Coast');
});

test('a model cannot authorize a mismatched save or loop indefinitely', async () => {
  await assert.rejects(
    run(page, goal, { plan: ({ single }) => (single ? [8] : [1, 3, 6]) }),
    /Review differs/
  );
  assert.equal((await observe(page)).saved, null);
  await page.evaluate(() => window.resetEditor());
  await assert.rejects(run(page, goal, { plan: ({ single }) => (single ? [7] : [6]) }), /No progress/);
});

test('Rust receives a marked screenshot and constrains the streamed response to visible IDs', async () => {
  const requests = [];
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    requests.push(JSON.parse(Buffer.concat(chunks)));
    const content = JSON.stringify({ actions: requests.length === 1 ? [1, 3, 5, 6] : [8] });
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    res.end(
      'data: ' +
        JSON.stringify({ choices: [{ delta: { content }, finish_reason: 'stop' }] }) +
        '\n\ndata: [DONE]\n\n'
    );
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const env = {
      COMPUTER_PROVIDER: 'openai-compatible',
      COMPUTER_MODEL: 'fixture',
      OPENAI_COMPATIBLE_BASE_URL: 'http://127.0.0.1:' + server.address().port + '/v1'
    };
    await run(page, goal, { input: 'screen', plan: (obs, signal) => modelPlan(obs, signal, env) });
    assert.equal(requests.length, 2);
    const items = requests[0].messages.at(-1).content;
    assert.deepEqual(
      items.map((i) => i.type),
      ['image_url', 'text']
    );
    assert.match(items[0].image_url.url, /^data:image\/png;base64,iVBOR/);
    assert.deepEqual(requests[1].response_format.json_schema.schema.properties.actions.items.enum, [7, 8]);
  } finally {
    server.close();
  }
});

test('Escape stops a pending decision in the interactive panel', async () => {
  const { mount } = await import('./panel.mjs');
  const pending = Promise.withResolvers();
  const plan = (_, signal) => {
    pending.resolve();
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  };
  await mount(page, 'Test', { plan, input: 'controls' });
  await page.locator('#run').click();
  await pending.promise;
  await page.keyboard.press('Escape');
  await page.getByText('Stopped', { exact: true }).waitFor();
  assert.equal(await page.inputValue('#title'), '');
  assert.equal(await page.isEnabled('#run'), true);
});
