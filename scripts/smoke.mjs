// Drives the page over the Chrome DevTools Protocol to check that the list, the
// bench preview, selection and disabled states work in a real browser.

const PORT = process.env.CDP_PORT ?? 9333;
const ORIGIN = process.env.ORIGIN ?? 'http://localhost:5173/';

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
    problems.push(`exception: ${msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text}`);
  }
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
    problems.push(`console: ${msg.params.entry.text}`);
  }
});

function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve) => pending.set(id, resolve));
}

const evaluate = async (expression) => {
  const reply = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (reply.result?.exceptionDetails) {
    throw new Error(reply.result.exceptionDetails.exception?.description ?? 'evaluation failed');
  }
  return reply.result?.result?.value;
};

await send('Runtime.enable');
await send('Log.enable');

const result = await evaluate(`(() => {
  const cards = [...document.querySelectorAll('.card')];
  const flash = () => document.querySelector('.flash');

  const start = { cards: cards.length, detail: document.querySelector('.panel h2')?.textContent ?? null };

  cards.find((c) => c.dataset.id === '15').click();
  const picked = {
    heading: document.querySelector('.panel h2')?.textContent,
    pins: [...document.querySelectorAll('.pins tr')].map((tr) => tr.textContent.trim()),
    flashDisabled: flash()?.disabled,
    hint: document.querySelector('.hint')?.textContent,
    hash: location.hash,
    pressed: document.querySelector('.card[data-id="15"]').getAttribute('aria-pressed'),
    mock: {
      parts: document.querySelectorAll('.mock-part').length,
      lit: document.querySelectorAll('.mock-part.is-on').length,
      lcdDots: (document.querySelector('.mock-lcd-path')?.getAttribute('d') ?? '').length,
    },
  };

  const missingBadges = document.querySelectorAll('.card .badge-missing').length;

  document.querySelector('.card[data-id="08"]').click();
  const mismatched = {
    heading: document.querySelector('.panel h2')?.textContent,
    warning: document.querySelector('.note-warn')?.textContent,
  };

  return JSON.stringify({
    start,
    picked,
    missingBadges,
    mismatched,
    nunitoLoaded: [...document.fonts].some((f) => f.family.replace(/["']/g, '') === 'Nunito' && f.status === 'loaded'),
    monoLoaded: [...document.fonts].some((f) => f.family.replace(/["']/g, '') === 'IBM Plex Mono' && f.status === 'loaded'),
    lang: document.documentElement.lang,
    title: document.title,
    h1Count: document.querySelectorAll('h1').length,
  });
})()`);

const parsed = JSON.parse(result);
console.log(JSON.stringify(parsed, null, 2));

const failures = [];
if (parsed.start.cards !== 15) failures.push(`expected 15 cards, found ${parsed.start.cards}`);
if (parsed.picked.heading !== '15 · Parking distance') failures.push('demo 15 heading wrong');
if (parsed.picked.pins.length < 3) failures.push('connection table missing rows');
if (parsed.picked.flashDisabled !== true) failures.push('flash button enabled with no port');
if (parsed.picked.hash !== '#15') failures.push('hash not updated');
if (parsed.picked.pressed !== 'true') failures.push('aria-pressed not set');
if (parsed.missingBadges !== 0) failures.push(`${parsed.missingBadges} demos still show no firmware`);
if (!parsed.mismatched.warning) failures.push('demo 08 missing the mismatch warning');
if (!parsed.nunitoLoaded) failures.push('Nunito did not load');
if (!parsed.monoLoaded) failures.push('IBM Plex Mono did not load');
if (parsed.picked.mock.parts < 5) failures.push(`no bench preview rendered, found ${parsed.picked.mock.parts} parts`);
if (parsed.picked.mock.lcdDots < 100) failures.push('LCD dot matrix did not draw');

// With reduced motion the preview shows one static frame instead of looping.
await send('Page.enable');
await send('Emulation.setEmulatedMedia', {
  features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
});
await send('Page.navigate', { url: `${ORIGIN}#15` });
await new Promise((r) => setTimeout(r, 1800));

const reduced = await evaluate(`(() => ({
  parts: document.querySelectorAll('.mock-part').length,
  lit: document.querySelectorAll('.mock-part.is-on').length,
}))()`);

if (reduced.parts === 0) failures.push('no preview under reduced motion');
if (reduced.lit === 0) failures.push('reduced motion shows no lit state at all');
if (parsed.lang !== 'en') failures.push('html lang missing');
if (parsed.h1Count !== 1) failures.push(`expected one h1, found ${parsed.h1Count}`);
failures.push(...problems);

if (failures.length) {
  console.error('\nFAILURES:\n' + failures.map((f) => ` - ${f}`).join('\n'));
  process.exit(1);
}
console.log('\nAll checks passed, no console errors.');
ws.close();
