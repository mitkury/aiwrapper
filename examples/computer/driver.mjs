import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';

const execute = promisify(execFile);
const binary = fileURLToPath(
  new URL(
    '../../target/debug/examples/computer' + (process.platform === 'win32' ? '.exe' : ''),
    import.meta.url
  )
);

export async function openDesk(headless, recordVideo) {
  const browser = await chromium.launch({ channel: 'chrome', headless, chromiumSandbox: true });
  try {
    const page = await browser.newPage({
      recordVideo,
      viewport: { width: 1130, height: 800 },
      serviceWorkers: 'block'
    });
    await page.route('**/*', (route) => route.abort());
    await page.setContent(await readFile(new URL('desk.html', import.meta.url), 'utf8'));
    page.setDefaultTimeout(3000);
    return { browser, page };
  } catch (error) {
    await browser.close();
    throw error;
  }
}

export function observe(page) {
  return page.locator('#surface').evaluate((surface) => {
    const controls = [...surface.querySelectorAll('[data-ref]')]
      .filter((el) => el.getClientRects().length && !el.disabled)
      .map((el) => {
        const rect = el.getBoundingClientRect();
        const x = Math.floor(rect.x + rect.width / 2);
        const y = Math.floor(rect.y + rect.height / 2);
        if (document.elementFromPoint(x, y) !== el) throw Error('Obscured or off-screen control');
        return {
          ref: Number(el.dataset.ref),
          name: el.getAttribute('aria-label') || el.textContent,
          value: el.tagName === 'INPUT' ? el.value : undefined,
          pressed: el.ariaPressed === null ? undefined : el.ariaPressed === 'true',
          x,
          y
        };
      });
    const visible = (id) =>
      surface.querySelector(id).hidden ? null : surface.querySelector(id).textContent;
    return {
      controls,
      review: visible('#review') && surface.querySelector('#summary').textContent,
      saved: visible('#saved')
    };
  });
}

function summary(goal) {
  return [goal.title, goal.scene, goal.stamp ? 'Stamp on' : 'Stamp off'].join(' · ');
}

// Same observation and executor as the model path, with a deterministic decision baseline.
export function rules(goal, view, single) {
  const actions = [];
  function choose(name) {
    const { ref } = view.controls.find((c) => c.name === name);
    actions.push(ref);
  }
  if (view.review !== null) {
    choose(view.review === summary(goal) ? 'Save draft' : 'Edit');
  } else {
    for (const c of view.controls) {
      if (c.name === 'Title' && c.value !== goal.title) choose(c.name);
      if (c.name === goal.scene && !c.pressed) choose(c.name);
      if (c.name === 'Stamp' && c.pressed !== goal.stamp) choose(c.name);
    }
    choose('Review');
  }
  return single ? actions.slice(0, 1) : actions;
}

export async function modelPlan(input, signal, env = process.env) {
  return (await modelRequest(input, signal, env, [])).actions;
}

async function modelRequest(input, signal, env, args) {
  const request = execute(binary, args, { env, signal, timeout: 45000, maxBuffer: 65536 });
  request.child.stdin.on('error', () => {}); // execFile reports early process exits.
  request.child.stdin.end(JSON.stringify(input));
  return JSON.parse((await request).stdout);
}

function validate(actions, view, { single, allowed }) {
  if (!Array.isArray(actions) || !actions.length || actions.length > (single ? 1 : 4)) {
    throw Error('Invalid number of actions');
  }
  return actions.map((ref, index) => {
    const target = view.controls.find((c) => c.ref === ref);
    if (!target || !allowed.includes(ref) || actions.indexOf(ref) !== index)
      throw Error('Unknown or repeated control #' + ref);
    if (['Review', 'Edit', 'Save draft'].includes(target.name) && index + 1 < actions.length) {
      throw Error('Cannot act across a page change');
    }
    return target;
  });
}

const local = {
  COMPUTER_PROVIDER: 'openai-compatible',
  COMPUTER_MODEL: 'qwen3-vl-2b',
  OPENAI_COMPATIBLE_BASE_URL: 'http://127.0.0.1:18998/v1'
};

export function localPlan(input, signal) {
  return modelPlan(input, signal, local);
}

export function screenPlan(input, signal) {
  return modelRequest(input, signal, local, ['--screen']);
}

export function workspacePlan(input, signal) {
  return modelRequest(input, signal, local, ['--workspace']);
}

function instruction(goal, view, clicked, { single, goalOnly }) {
  if (view.review !== null) {
    return (
      'The requested card is ' +
      summary(goal) +
      '. Only edit if there is an error. Which single badge saves this draft?'
    );
  }
  const title = JSON.stringify(goal.title);
  if (goalOnly) {
    return (
      'Create a postcard with title ' +
      title +
      ', scene ' +
      goal.scene +
      (goal.stamp ? ' and a stamp.' : ' without a stamp.') +
      ' Review it and save a draft.'
    );
  }
  const names = ['Title', goal.scene, ...(goal.stamp ? ['Stamp'] : []), 'Review'];
  const remaining = names.filter(
    (name) => !view.controls.some((c) => c.name === name && clicked.has(c.ref))
  );
  if (single) return 'Which number is the ' + remaining[0] + ' control?';
  return (
    'Create a postcard titled ' +
    title +
    '. Choose these controls in order: ' +
    remaining.join(', ') +
    '. Return only the matching numbers.'
  );
}

function label({ ref, name, value, pressed }) {
  let state = '';
  if (value !== undefined) state = ' = ' + JSON.stringify(value);
  else if (name === 'Stamp') state = pressed ? ' on' : ' off';
  else if (pressed) state = ' (selected)';
  return '#' + ref + ' ' + name + state;
}

async function capture(page, goal, view, clicked, options) {
  const observation = {
    allowed: view.controls.filter((c) => !clicked.has(c.ref)).map((c) => c.ref),
    goal: instruction(goal, view, clicked, options),
    single: options.single || view.review !== null
  };
  if (options.input !== 'screen') {
    observation.controls = {
      ...(view.review && { review: view.review }),
      buttons: view.controls.map(label)
    };
  }
  if (options.input !== 'controls') {
    await page.locator('#pointer').evaluate((el) => (el.hidden = true));
    const png = await page.locator('#surface').screenshot({ scale: 'css' });
    observation.png = png.toString('base64');
  }
  return observation;
}

export async function run(
  page,
  goal,
  {
    plan,
    input = 'controls',
    single = false,
    goalOnly = false,
    signal = new AbortController().signal,
    pace = 0,
    log = () => {}
  } = {}
) {
  const start = performance.now();
  const metrics = { rounds: 0, actions: 0, captureMs: 0, planMs: 0, inputMs: 0, firstMs: null };
  const elapsed = () => Math.round(performance.now() - start);
  const seen = new Set();
  const clicked = new Set();
  for (let round = 1; round <= 8; round++) {
    signal.throwIfAborted();
    const before = elapsed();
    let view = await observe(page);
    const signature = JSON.stringify([view, ...clicked]);
    if (seen.has(signature)) throw Error('No progress. The editor returned to a previous state.');
    seen.add(signature);
    const observation = await capture(page, goal, view, clicked, { input, single, goalOnly });
    metrics.rounds = round;
    const captured = elapsed();
    metrics.captureMs += captured - before;
    signal.throwIfAborted();
    const actions = plan ? await plan(observation, signal) : rules(goal, view, single);
    metrics.planMs += elapsed() - captured;
    signal.throwIfAborted();
    await log('Round ' + round + ' · ' + (elapsed() - captured) + ' ms to decide');
    for (const target of validate(actions, view, observation)) {
      const { x, y, ref, name } = target;
      if (pace) {
        await page.locator('#pointer').evaluate(
          (el, { x, y }) => {
            el.style.left = x + 'px';
            el.style.top = y + 'px';
            el.hidden = false;
          },
          { x, y }
        );
        await delay(pace, undefined, { signal });
      }
      const now = await observe(page);
      const current = now.controls.find((c) => c.ref === ref);
      if (
        JSON.stringify(view) !== JSON.stringify(now) ||
        !current ||
        current.x !== x ||
        current.y !== y ||
        current.name !== name
      ) {
        throw Error('Screen changed. Discarded the remaining actions.');
      }
      if (name === 'Save draft' && now.review !== summary(goal)) {
        throw Error('Review differs from the request. Draft not saved.');
      }
      signal.throwIfAborted();
      const dispatch = elapsed();
      await page.mouse.click(x, y);
      metrics.firstMs ??= elapsed();
      if (name === 'Title') {
        const field = page.locator('#surface input:focus');
        signal.throwIfAborted();
        await field.press('ControlOrMeta+a');
        signal.throwIfAborted();
        if (!(await field.count())) throw Error('Lost focus');
        signal.throwIfAborted();
        await page.keyboard.insertText(goal.title);
        signal.throwIfAborted();
        await field.press('Tab');
      }
      metrics.inputMs += elapsed() - dispatch;
      metrics.actions++;
      if (['Review', 'Edit'].includes(name)) clicked.clear();
      else clicked.add(ref);
      view = await observe(page);
      await log(
        '#' + ref + ' ' + name + ' (' + x + ', ' + y + ')' + (name === 'Title' ? ' + text + Tab' : '')
      );
      if (view.saved !== null) {
        if (view.saved !== 'Draft saved in this tab · ' + summary(goal))
          throw Error('Wrong saved draft');
        return { ...metrics, totalMs: elapsed() };
      }
    }
  }
  throw Error('Stopped after eight decisions without a verified draft');
}
