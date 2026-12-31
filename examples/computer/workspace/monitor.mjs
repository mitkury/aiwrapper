import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { runTask, send } from './agent.mjs';

export async function monitor({ devices, signal, goal, auto, headless = false, ready, route, vision }) {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true, headless });
  const frames = new Map();
  let pending,
    task,
    previous,
    frozen,
    refresh,
    approvalId = 0,
    revision = 0;
  const stop = () => task?.abort();
  try {
    const page = await browser.newPage({
      viewport: headless ? { width: 1360, height: 850 } : null,
      offline: true,
      serviceWorkers: 'block'
    });
    page.once('close', stop);
    await page.route('**/*', (route) => route.abort());
    await page.setContent(await readFile(new URL('monitor.html', import.meta.url), 'utf8'));
    const show = async ({ frame, ...event }) => {
      if (page.isClosed()) return;
      if (frame) {
        const last = frames.get(event.target);
        if (!last || last.frame.png !== frame.png) {
          frames.set(event.target, { frame, revision: ++revision });
          event.png = frame.png;
          event.revision = revision;
        } else if (Object.keys(event).length === 1) return;
      }
      await page.evaluate((event) => window.render(event), event);
    };
    const review = auto
      ? undefined
      : async ({ target, decision, note, from, app }, current) => {
          const approval = Promise.withResolvers();
          pending = { id: ++approvalId, resolve: approval.resolve };
          current.addEventListener('abort', approval.resolve, { once: true });
          try {
            current.throwIfAborted();
            await show({ target, decision, from, app, approvalId, proposal: note, status: 'Review' });
            await approval.promise;
            current.throwIfAborted();
          } finally {
            current.removeEventListener('abort', approval.resolve);
            pending = undefined;
            await show({ clear: true });
          }
        };
    const tick = () =>
      Promise.all(
        Object.entries(devices).map(async ([target, device]) => {
          try {
            await show({ target, frame: await device.capture(signal) });
          } catch (error) {
            frames.delete(target);
            if (!signal.aborted && !page.isClosed()) await show({ target, offline: error.message });
          }
        })
      );
    await page.exposeFunction('command', async (command) => {
      if (command.kind === 'stop') return stop();
      if (command.kind === 'approve') {
        if (pending && command.id === pending.id) pending.resolve();
        return;
      }
      if (task || signal.aborted) return;
      if (command.kind === 'freeze') {
        frozen = { target: command.target, ...frames.get(command.target) };
        return;
      }
      const active = new AbortController();
      task = active;
      const current = AbortSignal.any([active.signal, signal]);
      try {
        await show({ busy: true, request: command.goal, status: 'Checking' });
        await refresh;
        current.throwIfAborted();
        if (command.kind === 'run' || command.kind === 'read') {
          const outcome = await runTask({
            devices,
            goal: command.goal,
            readOnly: command.kind === 'read',
            previous,
            signal: current,
            review,
            route,
            vision,
            show
          });
          current.throwIfAborted();
          if (outcome.status === 'done') previous = outcome.device;
          await show({
            status: outcome.status === 'done' ? 'Finished' : 'Paused',
            result: outcome.note
          });
        } else if (command.kind === 'manual') {
          const { target, decision } = command;
          const last =
            frozen?.target === target && frozen.revision === command.revision
              ? frozen
              : frames.get(target);
          if (!last || last.revision !== command.revision) throw Error('View changed. Try again.');
          await send({
            device: devices[target],
            seen: last.frame,
            decision,
            signal: current,
            show: (event) => show({ target, ...event })
          });
          previous = target;
          await show({ status: 'Ready' });
        }
      } catch (error) {
        await show(
          current.aborted
            ? { status: 'Stopped', result: 'Stopped by operator.' }
            : { status: 'Paused', result: error.message }
        );
      } finally {
        frozen = undefined;
        task = undefined;
        await show({ busy: false });
      }
    });
    await show({ auto: !!auto, goal: goal ?? '' });
    await tick();
    const poll = async () => {
      while (!signal.aborted && !page.isClosed()) {
        await delay(850);
        if (!task && !signal.aborted && !page.isClosed()) await (refresh = tick());
      }
    };
    if (ready) await Promise.race([ready(page), poll()]);
    else await poll();
  } finally {
    stop();
    await browser.close();
  }
}
