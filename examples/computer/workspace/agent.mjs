import { setTimeout as delay } from 'node:timers/promises';
import { drive, readScreen } from '../controller.mjs';
import { changed } from '../screen.mjs';
import { screenPlan } from '../driver.mjs';
import { prepare } from './plan.mjs';

const names = { linux: 'Linux', android: 'Android' };

async function stableFrame(device, signal) {
  let prior = await device.capture(signal);
  for (let i = 0; i < 3; i++) {
    await delay(120, undefined, { signal });
    const frame = await device.capture(signal);
    if (!changed(prior, frame, undefined, { strict: true })) return frame;
    prior = frame;
  }
  throw Error('Source is still changing. Wait for it to settle and try again.');
}

function checkDestination(focus, expected) {
  if (!focus.window || focus.editing === false)
    throw Error(
      expected
        ? 'Destination focus changed. Nothing typed.'
        : 'Focus a text field on the destination and try again.'
    );
  if (expected && (focus.window !== expected.window || focus.app !== expected.app))
    throw Error('Destination focus changed. Nothing typed.');
}

async function checkSource(source, signal) {
  const [frame, focus] = await Promise.all([
    source.device.capture(signal),
    source.device.inspect(signal)
  ]);
  if (
    !frame.visible ||
    source.focus.window !== focus.window ||
    source.focus.app !== focus.app ||
    changed(source.frame, frame, undefined, { strict: true })
  )
    throw Error('Source changed. Nothing typed. Read the value again.');
}

// Review and re-observe before sending a single input, including cross-device text.
export async function send({ device, decision, seen, signal, show, review, source }) {
  signal.throwIfAborted();
  const [frame, focus] = await Promise.all([device.capture(signal), source && device.inspect(signal)]);
  if (source) checkDestination(focus, source.destination);
  if (!frame.visible) throw Error('Blank or protected display.');
  if (seen && changed(seen, frame, decision.point_2d)) throw Error('Screen changed. Input cancelled.');
  const note = device.label(decision, frame);
  if (review) {
    await show({ frame, status: 'Review' });
    const from = source && names[source.target] + ' (' + source.focus.app + ')';
    await review({ decision, note, frame, from, app: focus?.app }, signal);
  }
  signal.throwIfAborted();
  const [fresh, current] = await Promise.all([
    review || source ? device.capture(signal) : frame,
    source && device.inspect(signal),
    source && checkSource(source, signal)
  ]);
  signal.throwIfAborted();
  if (source) checkDestination(current, focus);
  if (!fresh.visible || changed(frame, fresh, decision.point_2d, { strict: !!source }))
    throw Error('Screen changed. Input cancelled.');
  await device.act(decision, fresh, signal);
  await show({ note, status: 'Acting' });
  await delay(500, undefined, { signal });
  await show({ frame: await device.capture(signal) });
}

export async function runTask({
  devices,
  goal,
  previous,
  readOnly = false,
  signal,
  review,
  show = () => {},
  route,
  vision = screenPlan
}) {
  if (typeof goal !== 'string' || !goal.trim() || goal.length > 1000)
    throw Error('Enter a goal of up to 1,000 characters.');
  signal.throwIfAborted();
  await show({ status: 'Planning' });
  const steps = await prepare({ devices, goal: goal.trim(), previous, readOnly, route, signal, show });
  signal.throwIfAborted();
  await show({ steps });
  let source, result;
  const answers = [];
  const reading = steps.every((step) => step.operation === 'read');
  for (const [index, { device: target, operation, task }] of steps.entries()) {
    signal.throwIfAborted();
    const device = devices[target];
    const update = (event) => show({ target, index, ...event });
    const approve = review && ((event, abort) => review({ target, index, ...event }, abort));
    const plan = (input, abort) => vision({ ...input, desktop: target === 'linux' }, abort);
    await update({ status: 'Checking', note: task });
    if (operation === 'read') {
      const next = steps[index + 1];
      const to = next?.operation === 'paste' && devices[next.device];
      const [frame, focus, destination] = await Promise.all([
        to ? stableFrame(device, signal) : device.capture(signal),
        to && device.inspect(signal),
        to && to.inspect(signal)
      ]);
      if (to) checkDestination(destination);
      const value = (await readScreen({ device, frame, goal: task, signal, show: update, plan })).trim();
      if (to) {
        if (/^not visible\b/i.test(value)) throw Error('Source value not visible. Nothing typed.');
        source = { device, frame, focus, value, target, destination };
      }
      if (reading) answers.push(names[target] + ' · ' + value);
      else if (index + 1 < steps.length) await update({ note: value });
      result = value;
    } else if (operation === 'tap') {
      const seen = await device.capture(signal);
      if (!seen.visible) throw Error('Blank or protected display.');
      await update({ frame: seen, status: 'Locating' });
      const decision = await plan({ goal: 'Tap once on ' + task, png: seen.png, history: [] }, signal);
      if (decision.action !== 'tap') throw Error('Could not locate the requested control.');
      await send({ device, decision, seen, signal, show: update, review: approve });
      result = 'Tapped ' + task + '.';
    } else if (operation === 'control') {
      const outcome = await drive({
        device,
        goal: steps.length === 1 ? goal : task,
        steps: 10,
        signal,
        review: approve,
        show: update,
        plan
      });
      if (outcome.status !== 'done') return outcome;
      result = outcome.note;
    } else {
      const decision = operation === 'paste' ? { action: 'type', text: source.value } : { action: task };
      await send({ device, decision, signal, show: update, review: approve, source });
      result =
        operation === 'paste' ? `Sent “${source.value}” to ${names[target]}.` : `Launched ${task}.`;
      source = undefined;
    }
  }
  if (answers.length > 1) return { status: 'done', note: answers.join('\n') };
  return { status: 'done', note: result, device: steps.at(-1).device };
}
