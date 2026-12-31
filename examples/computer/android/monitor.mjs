import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { drive, readScreen } from '../controller.mjs';
import { changed } from '../screen.mjs';

export async function monitor({ device, goal, steps, auto, signal, headless = false, ready, plan }) {
  const browser = await chromium.launch({ channel: 'chrome', headless, chromiumSandbox: true });
  let pending,
    task,
    lastFrame,
    refresh,
    revision = 0;
  const stop = () => task?.abort();
  try {
    const page = await browser.newPage({
      viewport: { width: 1120, height: 820 },
      offline: true,
      serviceWorkers: 'block'
    });
    page.once('close', stop);
    await page.route('**/*', (route) => route.abort());
    await page.setContent(await readFile(new URL('monitor.html', import.meta.url), 'utf8'));
    const show = async ({ frame, ...event }) => {
      if (page.isClosed()) return;
      if (frame) {
        if (lastFrame?.png !== frame.png) revision++;
        event.revision = revision;
        lastFrame = frame;
        event.png = frame.png;
      }
      await page.evaluate((update) => window.render(update), event);
    };
    const review = auto
      ? undefined
      : async ({ decision, note, step }, signal) => {
          const approval = Promise.withResolvers();
          pending = approval.resolve;
          const cancel = () => approval.resolve();
          signal.addEventListener('abort', cancel, { once: true });
          try {
            signal.throwIfAborted();
            await show({ status: 'Review', step, decision, proposal: note });
            await approval.promise;
            signal.throwIfAborted();
          } finally {
            pending = undefined;
            signal.removeEventListener('abort', cancel);
          }
        };
    async function run(command) {
      const active = new AbortController();
      task = active;
      const current = AbortSignal.any([signal, active.signal]);
      try {
        const seen = lastFrame;
        await show({ busy: true, status: 'Checking' });
        await refresh;
        current.throwIfAborted();
        if (command.kind === 'read') {
          const note = await readScreen({ device, goal: command.goal, signal: current, show, plan });
          await show({ status: 'Ready', note });
        } else if (command.kind === 'start') {
          const result = await drive({
            device,
            goal: command.goal,
            steps,
            signal: current,
            show,
            review,
            plan
          });
          await show(result);
        } else if (command.kind === 'manual') {
          const frame = await device.capture(current);
          if (
            !seen ||
            command.revision !== revision ||
            changed(seen, frame, command.decision.point_2d)
          ) {
            await show({ frame, status: 'Ready', note: 'Screen changed. Try again.' });
          } else {
            await device.act(command.decision, frame, current);
            await show({ status: 'Ready', note: 'Manual · ' + device.label(command.decision, frame) });
            await delay(350);
          }
        }
      } catch (error) {
        if (!page.isClosed())
          await show(
            current.aborted
              ? { status: 'Stopped', note: 'Stopped by operator' }
              : { status: 'Paused', note: error.message }
          );
      } finally {
        if (!page.isClosed() && !signal.aborted) {
          task = undefined;
          await show({ busy: false });
        }
      }
    }
    await page.exposeFunction('command', (command) => {
      if (command.kind === 'stop') return stop();
      if (command.kind === 'approve') return pending?.();
      if (!task && !signal.aborted) return run(command);
    });
    await show({ name: device.name, serial: device.serial, auto, goal, steps, status: 'Ready' });
    let error;
    const tick = async () => {
      try {
        const frame = await device.capture(signal);
        if (!task && lastFrame?.png !== frame.png) {
          await show({ frame, ...(error ? { status: 'Ready' } : {}) });
        }
        error = undefined;
      } catch (e) {
        if (page.isClosed() || signal.aborted) return;
        if (!task && error !== e.message) {
          error = e.message;
          lastFrame = undefined;
          await show({ status: 'Disconnected', note: error, png: null });
        }
      }
    };
    await tick();
    const update = async () => {
      while (!page.isClosed() && !signal.aborted) {
        await delay(500);
        if (!task && !page.isClosed() && !signal.aborted) await (refresh = tick());
      }
    };
    if (ready) await Promise.race([ready(page), update()]);
    else await update();
  } finally {
    stop();
    await browser.close();
  }
}
