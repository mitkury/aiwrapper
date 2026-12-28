import { parseArgs } from 'node:util';
import { localPlan, modelPlan, openDesk, run } from './driver.mjs';
import { mount } from './panel.mjs';

const { values } = parseArgs({
  options: {
    headless: { type: 'boolean' },
    single: { type: 'boolean' },
    local: { type: 'boolean' },
    'goal-only': { type: 'boolean' },
    model: { type: 'boolean' },
    input: { type: 'string', default: 'controls' }
  }
});
const { headless, single, input, local, model, 'goal-only': goalOnly } = values;
if (!['controls', 'screen', 'both'].includes(input)) throw Error('Use --input controls, screen or both');
if (model && local) throw Error('Use either --local or --model');
if (model && (!process.env.COMPUTER_PROVIDER || !process.env.COMPUTER_MODEL)) {
  throw Error('Set COMPUTER_PROVIDER and COMPUTER_MODEL');
}
if (!local && !model && (input !== 'controls' || goalOnly)) throw Error('Select --local or --model');
if (single && goalOnly) throw Error('Use --goal-only with batches');

const plan = local ? localPlan : model ? modelPlan : undefined;
const name = local ? 'Local model' : model ? process.env.COMPUTER_MODEL : 'Offline rules';
const options = { plan, input, single, goalOnly };
const { browser, page } = await openDesk(!!headless);
try {
  if (headless) {
    const goal = { title: 'Desert light', scene: 'Dunes', stamp: true };
    const result = await run(page, goal, { ...options, log: console.log });
    console.log('Verified', JSON.stringify(result));
  } else {
    await mount(page, name, options);
    await page.waitForEvent('close', { timeout: 0 });
  }
} finally {
  await browser.close();
}
