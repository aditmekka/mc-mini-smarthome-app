// Checks that the list keeps its own scroll position when a demo is picked,
// and that the page itself never scrolls.

const PORT = process.env.CDP_PORT ?? 9442;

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

const report = JSON.parse(await evaluate(`(() => {
  const pane = document.querySelector('.list-scroll');
  const detail = document.querySelector('.detail-pane');

  pane.scrollTop = 420;
  // A real user cannot scroll the page. Try anyway and see whether it moves.
  window.scrollTo(0, 500);

  const before = {
    list: pane.scrollTop,
    pageY: window.scrollY,
  };

  // A card that is visible at this scroll position, as a user would click.
  document.querySelector('.card[data-id="04"]').click();

  return JSON.stringify({
    before,
    after: {
      list: pane.scrollTop,
      pageY: window.scrollY,
      detail: detail.scrollTop,
      heading: document.querySelector('.panel h2')?.textContent,
      listScrollable: pane.scrollHeight > pane.clientHeight,
      visible: (() => {
        const card = document.querySelector('.card[data-id="04"]');
        const box = card.getBoundingClientRect();
        const paneBox = pane.getBoundingClientRect();
        // Partly on screen is enough: the list must not jump for a visible card.
        return box.bottom > paneBox.top && box.top < paneBox.bottom;
      })(),
    },
  });
})()`));

console.log(JSON.stringify(report, null, 2));

const failures = [];
if (Math.abs(report.after.list - report.before.list) > 40) failures.push(`list jumped: ${report.before.list} -> ${report.after.list}`);
if (report.after.pageY !== 0) failures.push(`page scrolled to ${report.after.pageY}`);
if (!report.after.heading?.startsWith('04')) failures.push('demo 04 did not open');
if (!report.after.listScrollable) failures.push('list does not scroll on its own');
if (!report.after.visible) failures.push('selected card not kept in view');
if (report.after.detail !== 0) failures.push('demo panel did not start at its top');

if (failures.length) {
  console.error('\nFAILURES:\n' + failures.map((f) => ` - ${f}`).join('\n'));
  process.exit(1);
}
console.log('\nList keeps its own scroll, page does not move.');
ws.close();
