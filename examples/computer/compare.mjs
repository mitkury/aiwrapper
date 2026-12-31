// Uses only the local server. Keep failures in the output.
import { localPlan, openDesk, run } from './driver.mjs';

const goals = [
  { title: 'Desert light', scene: 'Dunes', stamp: true },
  { title: 'Snow day', scene: 'Alpine', stamp: false },
  { title: 'Montevideo', scene: 'Coast', stamp: true }
];
const { browser, page } = await openDesk(true);
async function compare(goal, modes, layout) {
  for (const mode of modes) {
    const input = ['single', 'goal-only'].includes(mode) ? 'controls' : mode;
    const steps = [];
    const plan = async (obs, signal) => {
      const actions = await localPlan(obs, signal);
      steps.push(actions);
      return actions;
    };
    await page.evaluate(() => window.resetEditor());
    try {
      const result = await run(page, goal, {
        input,
        plan,
        single: mode === 'single',
        goalOnly: mode === 'goal-only'
      });
      console.log(JSON.stringify({ layout, goal, mode, steps, ...result }));
    } catch (error) {
      console.log(JSON.stringify({ layout, goal, mode, steps, error: error.message }));
      process.exitCode = 1;
    }
  }
}
try {
  for (const goal of goals) {
    await compare(goal, ['controls', 'screen', 'both', 'single', 'goal-only'], 'original');
  }
  // Repeat the identical task after relocating Dunes from badge 3 to badge 4.
  await page.locator('#scenes').evaluate((row) => {
    const [, left, right] = row.children;
    [left.textContent, right.textContent] = [right.textContent, left.textContent];
  });
  await compare(goals[0], ['controls', 'screen', 'both'], 'swapped');
} finally {
  await browser.close();
}
