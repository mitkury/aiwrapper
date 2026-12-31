import { openBoard, viewport } from './board.mjs';
import { Controller } from './controller.mjs';
import { openModel } from './vision.mjs';

export function summary(clicks) {
  const hits = clicks
    .filter((c) => c.hit)
    .map((c) => c.ms)
    .sort((a, b) => a - b);
  const percentile = (q) => (hits.length ? Math.round(hits[Math.ceil(hits.length * q) - 1]) : null);
  return {
    hits: hits.length,
    misses: clicks.length - hits.length,
    mean: hits.length ? Math.round(hits.reduce((a, b) => a + b, 0) / hits.length) : null,
    p50: percentile(0.5),
    p95: percentile(0.95)
  };
}

// The scorer alone gets the requested color. The model gets the original text.
export function command(text) {
  if (/\b(stop|pause)\b/i.test(text)) return 'pause';
  const colors = text.toLowerCase().match(/\b(orange|blue)\b/g) ?? [];
  return colors.length === 1 ? colors[0] : null;
}

export async function trial({
  mode,
  seed = 17,
  duration = 60000,
  trace = () => {},
  start = 'Click the orange circle.',
  control,
  model,
  pace = 0,
  move = false
}) {
  const done = Promise.withResolvers();
  const board = await openBoard(seed, (score) => trace({ type: 'score', score }));
  const worker = model ?? openModel();
  let timer,
    finished = false,
    revision = 0;
  const fail = (error) => {
    if (!finished) done.reject(error);
  };
  const agent = new Controller({
    mode,
    viewport,
    point: worker.point,
    trace,
    fail,
    pace,
    async click(x, y) {
      await board.click(x, y);
      if (mode === 'serial' && !finished) agent.offer(await board.capture());
    }
  });
  const started = performance.now();
  function stop() {
    finished = true;
    agent.close();
    done.resolve();
  }
  async function steer(text) {
    const intent = command(text);
    if (!intent || finished) return false;
    const mine = ++revision;
    agent.steer(null);
    await board.steer(intent === 'pause' ? null : intent);
    if (finished || mine !== revision) return false;
    trace({ type: 'instruction', text, intent, at: performance.now() - started });
    if (intent !== 'pause') agent.steer(text);
    return true;
  }
  try {
    await board.start(start ? command(start) : null, duration, move);
    timer = setTimeout(stop, duration);
    if (start) agent.steer(start);
    if (mode === 'serial') agent.offer(await board.capture());
    else await board.stream((png) => agent.offer(png), fail);
    Promise.resolve(control?.({ steer, stop })).catch(fail);
    await done.promise;
    const clicks = await board.finish();
    return { mode, seed, duration, move, ...summary(clicks), ...agent.stats, clicks };
  } finally {
    finished = true;
    clearTimeout(timer);
    agent.close();
    if (!model) worker.close();
    await board.close();
  }
}
