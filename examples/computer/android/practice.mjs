// Offline touch fixture for exercising the real vision loop without an SDK or a phone.
import { chromium } from 'playwright-core';
import { inputArgs, label } from './device.mjs';
import { screen } from '../screen.mjs';

export async function practice() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 800 }, offline: true });
    await page.setContent(`<!doctype html>
      <style>
        body {margin:24px;background:#f9fafc;color:#202124;font:18px Arial}
        body.dark {background:#1e2024;color:white}
        header {font:600 14px Arial;display:flex;justify-content:space-between}
        h1 {font-size:40px;font-weight:400;margin:68px 0 32px}
        button,div {display:block;color:inherit;background:none;width:100%;text-align:left;
          font:inherit;border:0;padding:18px 8px;border-bottom:1px solid #8883}
        button {cursor:pointer}
        small {display:block;font-size:14px;opacity:.78;margin-top:6px}
        b {float:right;width:48px;height:28px;border-radius:20px;background:#94969a}
        b:before {content:'';display:block;width:20px;height:20px;border-radius:50%;margin:4px;background:white}
        .dark b {background:#4285f4}
        .dark b:before {margin-left:24px}
      </style>
      <header>10:24 <span>Practice &nbsp; 100%</span></header>
      <section id="settings">
        <h1>Settings</h1>
        <div>Network &amp; internet<small>Mobile, Wi-Fi, hotspot</small></div>
        <div>Connected devices<small>Bluetooth, pairing</small></div>
        <div>Apps<small>Recent apps, default apps</small></div>
        <div>Battery<small>100% · Fully charged</small></div>
        <button onclick="openDisplay(true)">Display<small>Dark theme, font size, brightness</small></button>
        <div>Sound &amp; vibration<small>Volume, haptics</small></div>
      </section>
      <section id="display" hidden>
        <h1>Display</h1>
        <div>Brightness level<small>75%</small></div>
        <div>Screen timeout<small>After 2 minutes of inactivity</small></div>
        <button onclick="toggle()"><b></b>Dark theme<small id="state">Off</small></button>
        <div>Display size and text</div>
      </section>
      <script>
        function openDisplay(show) {
          document.getElementById('settings').hidden = show;
          document.getElementById('display').hidden = !show;
        }
        function toggle() {
          document.getElementById('state').textContent = document.body.classList.toggle('dark') ? 'On' : 'Off';
        }
      </script>`);
    return {
      label,
      name: 'Practice · Offline fixture',
      serial: 'No Android device',
      emulator: false,
      capture: async () => screen(await page.screenshot()),
      async act(decision, frame, signal) {
        signal.throwIfAborted();
        const [command, x, y] = inputArgs(decision, frame);
        if (command === 'tap') return page.mouse.click(Number(x), Number(y));
        if (['home', 'back'].includes(decision.action))
          return page.evaluate(() => window.openDisplay(false));
        throw Error(
          'Practice supports Display, Dark theme, Home and Back. Connect Android for other actions.'
        );
      },
      close: () => browser.close()
    };
  } catch (error) {
    await browser.close();
    throw error;
  }
}
