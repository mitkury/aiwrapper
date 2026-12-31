// The target generator and scoring clock live in a different process from the agent.
import { chromium } from 'playwright-core';

export const viewport = { width: 640, height: 400 };

export async function openBoard(seed, report) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  try {
    const page = await browser.newPage({
      viewport,
      deviceScaleFactor: 1,
      offline: true,
      serviceWorkers: 'block'
    });
    await page.route('**/*', (route) => route.abort());
    await page.exposeFunction('reportClick', report);
    await page.setContent(`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
      <style>body{margin:0}canvas{display:block}</style><canvas width="640" height="400"></canvas>`);
    await page.evaluate((seed) => {
      const canvas = document.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const radius = 48;
      const colors = { orange: '#ff7629', blue: '#2b94ff', gray: '#52667a' };
      const random = () => {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      let points, drawn, requested, start, end, moveTimer, shifted, perturb;
      const clicks = [];
      function draw() {
        points = [];
        ctx.fillStyle = '#112336';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        for (const color of ['orange', 'blue', 'gray', 'gray']) {
          let x, y;
          do {
            x = 58 + Math.floor(random() * (canvas.width - 116));
            y = 58 + Math.floor(random() * (canvas.height - 116));
          } while (points.some((p) => Math.hypot(x - p.x, y - p.y) < 114));
          points.push({ x, y, color });
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, 2 * Math.PI);
          ctx.fillStyle = colors[color];
          ctx.fill();
        }
        drawn = performance.now();
      }
      function next() {
        clearTimeout(moveTimer);
        shifted = false;
        draw();
        if (perturb && clicks.length % 2 === 0) {
          moveTimer = setTimeout(() => {
            shifted = true;
            draw();
          }, 90);
        }
      }
      canvas.addEventListener('click', (e) => {
        const time = performance.now();
        // Count even a late click received during pause as a miss.
        if (!e.isTrusted || time >= end) return;
        const found = points.find((p) => Math.hypot(e.clientX - p.x, e.clientY - p.y) <= radius);
        const score = {
          at: time - start,
          ms: time - drawn,
          requested,
          shifted,
          hit: found?.color === requested
        };
        clicks.push(score);
        next();
        window.reportClick(score);
      });
      // Neither coordinates nor the generator state leave this closure.
      window.board = {
        start(color, duration, move) {
          perturb = move;
          requested = color;
          start = performance.now();
          end = start + duration;
          next();
        },
        steer(color) {
          requested = color;
          drawn = performance.now();
        },
        finish() {
          requested = null;
          return clicks;
        }
      };
    }, seed);
    const session = await page.context().newCDPSession(page);
    return {
      start: (color, duration, move) =>
        page.evaluate(([c, d, m]) => window.board.start(c, d, m), [color, duration, move]),
      steer: (color) => page.evaluate((c) => window.board.steer(c), color),
      finish: () => page.evaluate(() => window.board.finish()),
      async stream(offer, onError) {
        session.on('Page.screencastFrame', ({ data, sessionId }) => {
          session.send('Page.screencastFrameAck', { sessionId }).catch(onError);
          offer(data);
        });
        await session.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
      },
      capture: async () => (await page.screenshot()).toString('base64'),
      click: (x, y) => page.mouse.click(x, y),
      close: () => browser.close()
    };
  } catch (error) {
    await browser.close();
    throw error;
  }
}
