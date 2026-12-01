// Checks that a hovered card is not clipped by the list's scroll container.

const PORT = process.env.CDP_PORT ?? 9501;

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

await send('Runtime.enable');
// A previous check may have left reduced motion emulated and the list scrolled.
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

const evaluate = async (expression) => {
  const reply = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (reply.result?.exceptionDetails) throw new Error(reply.result.exceptionDetails.exception?.description);
  return reply.result?.result?.value;
};

const box = JSON.parse(await evaluate(`(() => {
  const card = document.querySelector('.card[data-id="03"]');
  card.scrollIntoView({ block: 'center' });
  const r = card.getBoundingClientRect();
  return JSON.stringify({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
})()`));

await new Promise((r) => setTimeout(r, 300));

await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y });
await new Promise((r) => setTimeout(r, 350));

const report = JSON.parse(await evaluate(`(async () => {
  const wait = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const pane = document.querySelector('.list-scroll');
  const card = document.querySelector('.card[data-id="03"]');
  const style = getComputedStyle(card);
  const cardBox = card.getBoundingClientRect();
  const paneBox = pane.getBoundingClientRect();
  const padLeft = parseFloat(getComputedStyle(pane).paddingLeft);

  // Then look at the very end of the list.
  pane.scrollTop = pane.scrollHeight;
  await wait();

  const last = [...document.querySelectorAll('.card')].pop();
  const lastBox = last.getBoundingClientRect();
  const endPaneBox = pane.getBoundingClientRect();

  return JSON.stringify({
    transform: style.transform,
    shadow: style.boxShadow,
    hoveredLeft: Math.round(cardBox.left),
    contentLeft: Math.round(paneBox.left + padLeft),
    clipLeft: Math.round(paneBox.left),
    lastCardBottom: Math.round(lastBox.bottom),
    paneBottom: Math.round(endPaneBox.bottom),
    lastCardShadowRoom: Math.round(endPaneBox.bottom - lastBox.bottom),
    scrolledToEnd: Math.abs(pane.scrollTop + pane.clientHeight - pane.scrollHeight) < 2,
  });
})()`));

console.log(JSON.stringify(report, null, 2));

const failures = [];
if (report.transform === 'none') failures.push('hover did not apply');
if (report.hoveredLeft <= report.clipLeft) failures.push(`hovered card touches the clip edge: ${report.hoveredLeft} <= ${report.clipLeft}`);
if (report.hoveredLeft < report.contentLeft - 2) failures.push(`hovered card clipped on the left: ${report.hoveredLeft} < ${report.contentLeft}`);
if (!report.scrolledToEnd) failures.push('list did not scroll to the end');
if (report.lastCardBottom > report.paneBottom) failures.push('last card runs past the list bottom');
if (report.lastCardShadowRoom < 5) failures.push(`only ${report.lastCardShadowRoom}px below the last card, shadow needs 5`);

if (failures.length) {
  console.error('\nFAILURES:\n' + failures.map((f) => ` - ${f}`).join('\n'));
  process.exit(1);
}
console.log('\nHover and scroll edges are clean.');
ws.close();
