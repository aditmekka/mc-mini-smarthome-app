// Measures the panel and the list across demos, to catch any width that moves.

const PORT = process.env.CDP_PORT ?? 9450;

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

const evaluate = async (expression) => {
  const reply = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (reply.result?.exceptionDetails) throw new Error(reply.result.exceptionDetails.exception?.description);
  return reply.result?.result?.value;
};

const rows = JSON.parse(await evaluate(`(async () => {
  const wait = () => new Promise((r) => setTimeout(r, 120));
  const out = [];
  for (const id of ['01', '02', '09', '12', '15']) {
    document.querySelector('.card[data-id="' + id + '"]').click();
    await wait();
    const pane = document.querySelector('.detail-pane');
    const panel = document.querySelector('.panel');
    const listPane = document.querySelector('.list-pane');
    out.push({
      id,
      paneWidth: Math.round(pane.getBoundingClientRect().width),
      panelWidth: Math.round(panel.getBoundingClientRect().width),
      listWidth: Math.round(listPane.getBoundingClientRect().width),
      listLeft: Math.round(listPane.getBoundingClientRect().left),
      paneScrollWidth: pane.scrollWidth,
      paneClientWidth: pane.clientWidth,
    });
  }
  return JSON.stringify(out);
})()`));

console.table(rows);

const panels = new Set(rows.map((r) => r.panelWidth));
const lists = new Set(rows.map((r) => r.listLeft));
const overflow = rows.filter((r) => r.paneScrollWidth > r.paneClientWidth);

if (panels.size > 1) console.error(`panel width changes: ${[...panels].join(', ')}`);
if (lists.size > 1) console.error(`list moves: ${[...lists].join(', ')}`);
if (overflow.length) console.error(`horizontal overflow inside the panel: ${overflow.map((o) => o.id).join(', ')}`);

console.log(panels.size === 1 && lists.size === 1 && !overflow.length ? 'Panel width is stable.' : 'NOT stable.');
ws.close();
