// Sets a real phone viewport over the DevTools protocol, reports horizontal
// overflow, and writes a screenshot.

import fs from 'node:fs/promises';

const PORT = process.env.CDP_PORT ?? 9337;
const WIDTH = Number(process.env.WIDTH ?? 390);
const HEIGHT = Number(process.env.HEIGHT ?? 844);
const SHOT = process.env.SHOT ?? 'shot-mobile.png';

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});

let nextId = 1;
const pending = new Map();
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});

const send = (method, params = {}) => {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve) => pending.set(id, resolve));
};

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width: WIDTH,
  height: HEIGHT,
  screenWidth: WIDTH,
  screenHeight: HEIGHT,
  deviceScaleFactor: 2,
  mobile: true,
});
// A navigate rather than a reload: reload drops the emulated metrics in this build.
await send('Page.navigate', { url: process.env.URL ?? 'http://localhost:5173/#15' });
await new Promise((r) => setTimeout(r, 2000));

// Optional: switch state before measuring, e.g. to test the Indonesian layout.
if (process.env.EXPR) {
  await send('Runtime.evaluate', { expression: process.env.EXPR });
  await new Promise((r) => setTimeout(r, 600));
}

const expression = `(() => {
  const w = document.documentElement.clientWidth;
  const wide = [...document.querySelectorAll('*')]
    .filter((el) => el.getBoundingClientRect().right > w + 1)
    .map((el) => {
      const cls = typeof el.className === 'string' && el.className ? '.' + el.className.split(' ').join('.') : '';
      return el.tagName.toLowerCase() + cls + ' right=' + Math.round(el.getBoundingClientRect().right);
    });
  return JSON.stringify({
    viewport: w,
    innerWidth: window.innerWidth,
    dpr: window.devicePixelRatio,
    viewportMeta: document.querySelector('meta[name="viewport"]')?.content ?? null,
    scrollWidth: document.documentElement.scrollWidth,
    overflowing: wide.slice(0, 10),
  }, null, 2);
})()`;

const reply = await send('Runtime.evaluate', { expression, returnByValue: true });
const report = JSON.parse(reply.result.result.value);
console.log(JSON.stringify(report, null, 2));

const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
await fs.writeFile(SHOT, Buffer.from(shot.result.data, 'base64'));
console.log(`screenshot: ${SHOT}`);

const failed = report.scrollWidth > report.viewport + 1 || report.overflowing.length > 0;
process.exit(failed ? 1 : 0);
