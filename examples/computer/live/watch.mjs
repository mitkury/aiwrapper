import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { trial } from './trial.mjs';
import { parseArgs } from 'node:util';

const {
  values: { track, check }
} = parseArgs({ options: { track: { type: 'boolean' }, check: { type: 'boolean' } } });
const mode = track ? 'track' : 'stream';
const monitor = await chromium.launch({ channel: 'chrome', chromiumSandbox: true, headless: !!check });
try {
  const page = await monitor.newPage({
    viewport: { width: 1130, height: 740 },
    offline: true,
    serviceWorkers: 'block'
  });
  await page.route('**/*', (route) => route.abort());
  await page.setContent(await readFile(new URL('viewer.html', import.meta.url), 'utf8'));
  const send = (event) => {
    if (!page.isClosed())
      page
        .evaluate((e) => window.show(e), event)
        .catch((error) => {
          if (!page.isClosed()) console.error(error.message);
        });
  };
  const started = performance.now();
  const result = await trial({
    mode,
    pace: track ? 230 : 0,
    duration: check ? 15000 : 300000,
    start: null,
    trace: send,
    async control({ steer, stop }) {
      page.once('close', stop);
      if (page.isClosed()) return stop();
      await page.exposeFunction('sendCommand', async (text) => {
        const accepted = await steer(text);
        send({
          type: 'text',
          text: accepted ? text : 'Choose orange, blue or stop.',
          at: performance.now() - started
        });
      });
      if (track)
        await page
          .locator('#caption')
          .evaluate((el) => (el.textContent = 'Local tracker · 230 ms viewing delay · Isolated Chrome'));
      if (check) {
        await page.getByText('Orange', { exact: true }).click();
        await page.waitForFunction(() => Number(document.querySelector('#hits').textContent) >= 2);
        await page.locator('input[aria-label=Instruction]').fill('Click the blue circle.');
        await page.keyboard.press('Enter');
        await page.getByText('Following blue').waitFor();
        await page.waitForFunction(() => Number(document.querySelector('#hits').textContent) >= 5);
        await page.keyboard.press('Escape');
        await page.getByText('Stopped', { exact: true }).waitFor();
        await page.waitForTimeout(700);
        stop();
      }
    }
  });
  const { clicks, ...stats } = result;
  console.log(stats);
  if (
    check &&
    (!['orange', 'blue'].every((color) => clicks.some((c) => c.requested === color && c.hit)) ||
      clicks.some((c) => !c.requested))
  )
    throw Error('Expected hits on both targets and no paused clicks');
} finally {
  await monitor.close();
}
