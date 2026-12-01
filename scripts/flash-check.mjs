// Flashes one demo through the page over the DevTools protocol, so the flasher can
// be re-tested on real hardware instead of by hand.
//
// The serial picker is browser chrome and cannot be driven from here, so this
// hands the app a port that was granted earlier; every step after that is the
// app's own code. Before running:
//
//   1. npm run serve
//   2. open the page in Chrome or Edge with --remote-debugging-port=9333
//   3. plug the Uno in and press Connect board once, picking the port
//   4. node scripts/flash-check.mjs [demo-id]
//
// Exits non-zero when the flash fails or the page logs an error.

const PORT = process.env.CDP_PORT ?? 9333;
const ORIGIN = (process.env.ORIGIN ?? 'http://localhost:5173/').replace(/\/$/, '');
const id = process.argv[2] ?? '01';

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = targets.find((t) => t.type === 'page' && t.url.startsWith(ORIGIN));
if (!page) throw new Error('No page target on the debug port.');

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});

let nextId = 1;
const pending = new Map();
const problems = [];

ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
    return;
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    problems.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
  }
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
    problems.push(msg.params.entry.text);
  }
});

function send(method, params = {}) {
  const messageId = nextId++;
  ws.send(JSON.stringify({ id: messageId, method, params }));
  return new Promise((resolve) => pending.set(messageId, resolve));
}

async function evaluate(expression) {
  const reply = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (reply.result?.exceptionDetails) {
    throw new Error(reply.result.exceptionDetails.exception?.description ?? 'evaluation failed');
  }
  return reply.result?.result?.value;
}

async function click(selector) {
  const box = await evaluate(`(() => {
    const el = document.querySelector('${selector}');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`);
  if (!box) throw new Error(`Nothing to click: ${selector}`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
}

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');
await send('Page.bringToFront');

// A fresh document, so nothing from an earlier attempt is left on screen.
await send('Page.navigate', { url: `${ORIGIN}/?check=${Date.now()}#${id}` });
await new Promise((r) => setTimeout(r, 1800));

const granted = await evaluate(`(async () => {
  const ports = await navigator.serial.getPorts();
  if (ports.length) navigator.serial.requestPort = async () => ports[0];
  return ports.map((p) => p.getInfo());
})()`);
if (!granted.length) {
  console.error('No granted serial port. Open the page, press Connect board, pick the port, run again.');
  process.exit(2);
}

await click('#connect');
await new Promise((r) => setTimeout(r, 1200));

const ready = await evaluate(`({
  port: document.querySelector('#port-state')?.textContent,
  heading: document.querySelector('.panel h2')?.textContent,
  disabled: document.querySelector('.flash')?.disabled,
})`);
if (ready.disabled) {
  console.error(`Flash button is disabled (${ready.port}).`);
  process.exit(2);
}

console.log(`Flashing ${ready.heading} over ${ready.port}`);
await click('.flash');

const started = Date.now();
let snapshot = null;
while (Date.now() - started < 120000) {
  await new Promise((r) => setTimeout(r, 300));
  snapshot = await evaluate(`({
    progress: document.querySelector('#progress')?.textContent ?? '',
    tone: document.querySelector('#progress')?.dataset.tone ?? '',
    log: document.querySelector('#log')?.textContent ?? '',
  })`);
  if (snapshot.tone === 'ok' || snapshot.tone === 'fail') break;
}

console.log(snapshot.log.trim());

if (snapshot.tone !== 'ok') {
  console.error('\nFAILED: ' + snapshot.progress);
  process.exit(1);
}
if (problems.length) {
  console.error('\nPage errors:\n' + problems.map((p) => ` - ${p}`).join('\n'));
  process.exit(1);
}

console.log(`\nDone in ${Date.now() - started} ms.`);
ws.close();
