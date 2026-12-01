// Screenshots a page after a real delay, so animated states can be captured.

import fs from 'node:fs/promises';

const PORT = process.env.CDP_PORT ?? 9364;
const URL_TO_OPEN = process.env.URL ?? 'http://localhost:5173/';
const WAIT = Number(process.env.WAIT ?? 1500);
const OUT = process.env.SHOT ?? 'shot.png';

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = targets.find((t) => t.type === 'page' && t.url.includes('localhost:5173'))
  ?? targets.find((t) => t.type === 'page');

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
await send('Emulation.setDeviceMetricsOverride', {
  width: Number(process.env.WIDTH ?? 1440),
  height: Number(process.env.HEIGHT ?? 900),
  deviceScaleFactor: 1,
  mobile: false,
});
// The cache-busting query has to land before the hash, or it becomes part of the hash.
const target = new URL(URL_TO_OPEN);
target.searchParams.set('shot', String(Date.now()));
await send('Page.navigate', { url: target.toString() });
await new Promise((r) => setTimeout(r, WAIT));

// Optional: run a snippet before capturing, e.g. to force a state.
// Optional: scroll the demo list before capturing, to shoot a mid-list state.
if (process.env.SCROLL || process.env.EXPR) {
  await send('Runtime.enable');
  if (process.env.SCROLL) {
    await send('Runtime.evaluate', {
      expression: `document.querySelector('.list-scroll').scrollTop = ${Number(process.env.SCROLL)}`,
    });
  }
  if (process.env.EXPR) {
    await send('Runtime.evaluate', { expression: process.env.EXPR });
  }
  // A real hover, so the card lift can be checked without guessing.
  if (process.env.HOVER) {
    const box = await send('Runtime.evaluate', {
      expression: `(() => {
        const card = document.querySelector(${JSON.stringify(process.env.HOVER)});
        if (!card) return null;
        const r = card.getBoundingClientRect();
        return JSON.stringify({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      })()`,
      returnByValue: true,
    });
    const point = box.result?.result?.value ? JSON.parse(box.result.result.value) : null;
    if (point) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y });
    }
  }
  await new Promise((r) => setTimeout(r, 400));
}

const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
await fs.writeFile(OUT, Buffer.from(shot.result.data, 'base64'));
console.log(`saved ${OUT}`);

ws.close();
