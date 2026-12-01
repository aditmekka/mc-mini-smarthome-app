// Samples a page expression over time, for checking animations.

const PORT = process.env.CDP_PORT ?? 9360;
const SAMPLES = Number(process.env.SAMPLES ?? 6);
const GAP = Number(process.env.GAP ?? 500);

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const pages = targets.filter((t) => t.type === 'page');
// Prefer a real web page over the browser's own dialogs.
const page = pages.find((t) => /^https?:/.test(t.url)) ?? pages.at(-1) ?? targets[0];
if (!page) throw new Error(`No page target. Saw: ${targets.map((t) => `${t.type} ${t.url}`).join(', ')}`);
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

await send('Runtime.enable');

// Wait for the app to render before sampling.
for (let i = 0; i < 40; i += 1) {
  const reply = await send('Runtime.evaluate', {
    expression: 'document.querySelectorAll(".mock-part").length',
    returnByValue: true,
  });
  if ((reply.result?.result?.value ?? 0) > 0) break;
  await new Promise((r) => setTimeout(r, 150));
}

const expression = process.env.EXPR ?? `(() => {
  const part = document.querySelector('.mock-part[data-id="touch"]');
  const finger = document.querySelector('.mock-finger');
  const servo = document.querySelector('.mock-servo-arm');
  const car = document.querySelector('.mock-car');
  return JSON.stringify({
    hash: location.hash,
    parts: document.querySelectorAll('.mock-part').length,
    partClass: part?.className,
    fingerTransform: finger ? getComputedStyle(finger).transform : null,
    fingerAttr: finger?.getAttribute('transform'),
    servo: servo?.getAttribute('transform'),
    car: car?.getAttribute('transform'),
    obstacle: document.querySelector('.mock-obstacle')?.getAttribute('transform'),
    lcdDots: (document.querySelector('.mock-lcd-path')?.getAttribute('d') ?? '').length,
  });
})()`;

for (let i = 0; i < SAMPLES; i += 1) {
  const reply = await send('Runtime.evaluate', { expression, returnByValue: true });
  console.log(`${(i * GAP).toString().padStart(5)}ms ${reply.result.result.value}`);
  await new Promise((r) => setTimeout(r, GAP));
}

ws.close();
