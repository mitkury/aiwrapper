import { workspacePlan } from '../driver.mjs';

const shortcuts = new Map([
  ['calculator', 'calculator'],
  ['browser', 'browser'],
  ['firefox', 'browser'],
  ['editor', 'editor'],
  ['mousepad', 'editor']
]);

function validate({ steps }) {
  if (!Array.isArray(steps) || !steps.length || steps.length > 3)
    throw Error('Expected one to three tasks.');
  const plan = [];
  for (const { action, task } of steps) {
    if (typeof task !== 'string' || !task.trim() || task.length > 1000)
      throw Error('Invalid device task.');
    if (action === 'linux_to_android' || action === 'android_to_linux') {
      if (plan.at(-1)?.operation === 'paste' && plan.at(-1).task === task)
        throw Error('Repeated transfer. Try a shorter request.');
      const [from, to] = action.split('_to_');
      plan.push({ device: from, operation: 'read', task }, { device: to, operation: 'paste', task });
      continue;
    }
    const parts =
      typeof action === 'string' && /^(read|tap|control|launch)_(linux|android)$/.exec(action);
    if (!parts) throw Error('Invalid device plan.');
    const [, operation, device] = parts;
    if (operation === 'launch') {
      const app = shortcuts.get(task.toLowerCase());
      if (device !== 'linux' || !app)
        throw Error('Only the Linux browser, editor and calculator have launch shortcuts.');
      plan.push({ device, operation, task: app });
    } else plan.push({ device, operation, task });
  }
  return plan;
}

export async function prepare({
  devices,
  goal,
  previous,
  readOnly,
  route = workspacePlan,
  signal,
  show
}) {
  const desktop = /\b(linux|desktop|debian|computer|pc)\b/i.exec(goal);
  const phone = /\b(android|phone|emulator)\b/i.exec(goal);
  const target = !phone && desktop ? 'linux' : !desktop && phone ? 'android' : undefined;
  const targets = target ? [target] : ['linux', 'android'];
  const apps = Object.fromEntries(
    await Promise.all(
      targets.map(async (target) => [target, (await devices[target].inspect(signal)).app])
    )
  );
  await show({ apps });
  const question =
    /^(?:what|where|which|who|when|how|is|are|does|do|can you see)\b/i.test(goal) || goal.endsWith('?');
  const read =
    /^read\b/i.test(goal) && !/\b(copy|paste|transfer|type|enter|tap|click|send|open)\b/i.test(goal);
  if (readOnly || question || read)
    return targets.map((device) => ({ device, operation: 'read', task: goal }));
  const tap = /^(?:tap|click)\s+(.+)/i.exec(goal);
  const singleTap = tap && !/\b(and|then|twice|double)\b/i.test(goal);
  const once = (device) => [{ device, operation: 'tap', task: tap[1] }];
  if (singleTap && target) return once(target);

  const both = !!desktop && !!phone;
  const transfer = both && /\b(copy|paste|transfer)\b/i.test(goal);
  const scope = both ? (transfer ? 'transfer' : 'workspace') : (target ?? 'auto');
  const steps = validate(
    await route({ goal, scope, apps, previous_device: scope === 'auto' ? previous : undefined }, signal)
  );
  if (!both && (steps.length !== 1 || (target && steps[0].device !== target)))
    throw Error('Unexpected device switch.');
  if (transfer) checkTransfer(steps, goal, desktop.index, phone.index);
  else if (steps.some((step) => step.operation === 'paste')) {
    throw Error('Name both devices to transfer text.');
  }
  if (singleTap && !both) return once(steps[0].device);
  return steps;
}

// The planner may misread a direction or invent a return trip. Check before the first input.
function checkTransfer(steps, goal, desktop, phone) {
  const first = desktop < phone ? 'linux' : 'android';
  const prefix = goal.slice(0, Math.min(desktop, phone));
  const destinationFirst = /\b(?:to|into)\s+(?:the\s+)?$/i.test(prefix);
  const copies = steps.filter((step) => step.operation === 'paste');
  if (!copies.length || (copies[0].device === first) !== destinationFirst)
    throw Error('Unclear transfer direction. Specify the source first, then the destination.');
  const taps = steps.filter((step) => step.operation === 'tap');
  const wantsTap = /\b(tap|click)\b/i.test(goal);
  const returnTrip = /\b(?:copy|paste|transfer)\b.*\b(?:then|and)\b.*\bback\b/is.test(goal);
  if (
    steps.length !== 2 * copies.length + taps.length ||
    taps.length !== Number(wantsTap) ||
    (copies.length > 1 && !returnTrip && !/\bthen\b/i.test(goal)) ||
    (returnTrip && (copies.length !== 2 || copies[0].device === copies[1].device))
  )
    throw Error('Unexpected transfer steps. Check the direction and requested actions.');
}
