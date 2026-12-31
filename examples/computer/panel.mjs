import { run } from './driver.mjs';

export async function mount(page, name, options) {
  let controller;
  const stop = () => controller?.abort();
  page.on('close', stop);
  await page.exposeFunction('stopRun', stop);
  await page.exposeFunction('startRun', async (goal) => {
    if (controller) return;
    controller = new AbortController();
    const { signal } = controller;
    let message;
    try {
      await page.evaluate(() => {
        window.resetEditor();
        document.querySelector('#state').textContent = 'Working…';
        document.querySelector('#run').disabled = true;
        document.querySelector('#stop').disabled = false;
      });
      const log = (message) =>
        page.evaluate((line) => {
          const list = document.querySelector('#events');
          const item = document.createElement('li');
          item.textContent = line;
          list.append(item);
          list.scrollTop = list.scrollHeight;
        }, message);
      const result = await run(page, goal, { ...options, signal, log, pace: 380 });
      console.log(JSON.stringify(result));
      message = 'Verified in ' + result.totalMs + ' ms · ' + result.rounds + ' rounds';
    } catch (error) {
      message = signal.aborted ? 'Stopped' : error.message;
    } finally {
      controller = undefined;
    }
    if (page.isClosed()) return;
    await page.evaluate((status) => {
      document.querySelector('#pointer').hidden = true;
      document.querySelector('#state').textContent = status;
      document.querySelector('#run').disabled = false;
      document.querySelector('#stop').disabled = true;
    }, message);
  });
  const mode = options.single ? 'Single action' : options.goalOnly ? 'Goal only' : 'Batched';
  await page
    .locator('#mode')
    .evaluate((el, text) => (el.textContent = text), [name, options.input, mode].join(' · '));
}
