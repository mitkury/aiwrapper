import { setTimeout as delay } from 'node:timers/promises';
import { screenPlan } from './driver.mjs';
import { changed } from './screen.mjs';

export async function readScreen({ device, goal, signal, frame, plan = screenPlan, show = () => {} }) {
  if (!goal.trim() || goal.length > 1000) throw Error('Ask a question of up to 1,000 characters.');
  frame ??= await device.capture(signal);
  if (!frame.visible) throw Error('Blank or protected display. Check the device.');
  await show({ frame, status: 'Reading' });
  const { answer } = await plan({ goal, png: frame.png, history: [], read_only: true }, signal);
  signal.throwIfAborted();
  if (typeof answer !== 'string' || !answer.trim()) throw Error('Missing screen answer.');
  return answer;
}

export async function drive({
  device,
  goal,
  steps,
  signal,
  plan = screenPlan,
  review,
  show = () => {},
  settle = 550
}) {
  if (typeof goal !== 'string' || !goal.trim() || goal.length > 1000)
    throw Error('Give the agent a goal of up to 1,000 characters.');
  if (!Number.isInteger(steps) || steps < 1 || steps > 100) throw Error('Choose 1–100 steps.');
  const history = [];
  const pause = () => delay(settle, undefined, { signal });
  let justTyped = false;
  let stale = 0,
    previous,
    strikes = 0;
  for (let step = 1; step <= steps; step++) {
    signal.throwIfAborted();
    const frame = await device.capture(signal);
    if (!frame.visible) throw Error('Blank or protected display. Check the device.');
    await show({ frame, step, status: 'Thinking' });
    const decision = await plan(
      { goal, png: frame.png, history: history.slice(-6), just_typed: justTyped },
      signal
    );
    signal.throwIfAborted();
    const { action, text } = decision;
    if (action === 'type' && justTyped)
      return { status: 'blocked', note: 'Repeated typing. Check the field before continuing.' };
    if (action === 'wait') {
      await show({ status: 'Waiting', note: 'Wait for the screen to settle' });
      history.push('wait');
      await pause();
      continue;
    }
    const terminal = action === 'done' || action === 'blocked';
    const note = terminal ? String(text || action).slice(0, 400) : device.label(decision, frame);
    if (!terminal && previous && !changed(previous, frame) && note === history.at(-1)) {
      strikes++;
    } else strikes = 0;
    if (strikes >= 2) {
      return { status: 'blocked', note: 'Repeated action. Take over or try a more specific goal.' };
    }
    if (review && !terminal) await review({ decision, note, frame, step }, signal);
    signal.throwIfAborted();
    const fresh = await device.capture(signal);
    if (!fresh.visible || changed(frame, fresh, decision.point_2d)) {
      await show({
        frame: fresh,
        status: 'Rechecking',
        note: 'Screen changed. Discarded the decision.'
      });
      if (++stale === 3)
        return { status: 'blocked', note: 'Screen keeps changing. Try again when stable.' };
      continue;
    }
    stale = 0;
    if (terminal) return { status: action, note };
    await show({ frame: fresh, status: 'Acting', step, decision, note });
    signal.throwIfAborted();
    await device.act(decision, fresh, signal);
    justTyped = action === 'type';
    previous = fresh;
    history.push(note);
    await pause();
  }
  await show({ frame: await device.capture(signal) });
  return { status: 'limit', note: 'Step limit reached. Check the screen before continuing.' };
}
