import { DEMOS, hexPath } from './demos.js';
import { t, demoText, partName, getLang, setLang, initLang, LANGS, flashMessages } from './i18n.js';
import { buildMock } from './mock.js';
import { UnoFlasher, parseIntelHex, FlashError } from './flasher.js';

const state = {
  selected: null,
  port: null,
  flasher: null,
  busy: false,
  hexCache: new Map(),
};

const $ = (sel) => document.querySelector(sel);

const listEl = $('#list');
const detailEl = $('#detail');
const portLabel = $('#port-state');
const connectBtn = $('#connect');

let activeMock = null;

const statusText = () => ({
  idle: t('status.ready'),
  missing: t('status.missing'),
  flashing: t('status.busy'),
  done: t('status.done'),
  failed: t('status.fail'),
});

function chip(text) {
  const span = document.createElement('span');
  span.className = 'chip';
  span.textContent = text;
  return span;
}

// Colour of the demo's number tile, by what the demo is made of.
function toneFor(demo) {
  if (demo.slug.includes('clothesline')) return 'pink';
  if (demo.lcd) return 'lavender';
  if (!demo.inputs.length) return 'sun';
  return 'blue';
}

function renderList() {
  // Rebuilding the cards would otherwise throw the list back to the top on every pick.
  const pane = listEl.closest('.list-scroll');
  const scroll = pane ? pane.scrollTop : 0;

  listEl.replaceChildren();

  for (const demo of DEMOS) {
    const available = demo.available !== false;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card';
    button.dataset.id = demo.id;
    button.dataset.tone = toneFor(demo);
    button.setAttribute('aria-pressed', String(state.selected?.id === demo.id));

    const head = document.createElement('span');
    head.className = 'card-head';
    const id = document.createElement('span');
    id.className = 'card-id';
    id.textContent = demo.id;
    const title = document.createElement('span');
    title.className = 'card-title';
    title.textContent = demoText(demo, 'title');
    head.append(id, title);

    const what = document.createElement('span');
    what.className = 'card-what';
    what.textContent = demoText(demo, 'what');

    const pins = document.createElement('span');
    pins.className = 'card-pins';
    const all = [...demo.inputs, ...demo.outputs].flatMap((p) => p.pins);
    for (const pin of all) pins.append(chip(pin));
    if (demo.lcd) pins.append(chip('I2C'));

    button.append(head, what, pins);

    if (!available) {
      button.classList.add('is-missing');
      const badge = document.createElement('span');
      badge.className = 'badge badge-missing';
      badge.textContent = statusText().missing;
      button.append(badge);
      button.setAttribute('aria-describedby', `missing-${demo.id}`);
    }

    button.addEventListener('click', () => select(demo));
    listEl.append(button);
  }

  if (pane) pane.scrollTop = scroll;
  revealSelected();
}

// Scrolls only the list, never the page, and only when the card is out of sight.
// A card the user just clicked is already visible, so the list stays where it was.
function revealSelected() {
  const pane = listEl.closest('.list-scroll');
  const card = state.selected ? listEl.querySelector(`.card[data-id="${state.selected.id}"]`) : null;
  if (!pane || !card) return;

  const cardBox = card.getBoundingClientRect();
  const paneBox = pane.getBoundingClientRect();
  const margin = 12;

  if (cardBox.bottom < paneBox.top + margin) {
    pane.scrollTop -= paneBox.top + margin - cardBox.top;
  } else if (cardBox.top > paneBox.bottom - margin) {
    // Below the fold: put the card's bottom inside the pane, so it is fully shown.
    pane.scrollTop += cardBox.bottom - (paneBox.bottom - margin);
  }
}

function pinTable(demo) {
  const rows = [...demo.inputs, ...demo.outputs];
  if (!rows.length && !demo.lcd) return null;

  const table = document.createElement('table');
  table.className = 'pins';
  const caption = document.createElement('caption');
  caption.textContent = t('connections');
  table.append(caption);

  const body = document.createElement('tbody');
  for (const row of rows) {
    const tr = document.createElement('tr');
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = partName(row.name);
    const pins = document.createElement('td');
    pins.textContent = row.pins.length ? row.pins.join(', ') : 'I2C bus';
    tr.append(name, pins);
    body.append(tr);
  }
  table.append(body);
  return table;
}

function select(demo) {
  state.selected = demo;
  history.replaceState(null, '', `#${demo.id}`);
  renderList();
  renderDetail();
}

function stageBar(onReplay) {
  const bar = document.createElement('div');
  bar.className = 'stage-bar';

  const label = document.createElement('span');
  label.className = 'stage-cap';
  label.textContent = t('preview');

  const replay = document.createElement('button');
  replay.type = 'button';
  replay.className = 'replay';
  replay.textContent = t('replay');
  replay.addEventListener('click', onReplay);

  bar.append(label, replay);
  return bar;
}

function renderDetail() {
  activeMock?.stop();
  activeMock = null;

  // A newly picked demo starts at the top of its own panel.
  detailEl.scrollTop = 0;

  const demo = state.selected;
  detailEl.replaceChildren();

  if (!demo) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    const lead = document.createElement('p');
    lead.textContent = t('empty.lead');
    const hint = document.createElement('p');
    hint.className = 'muted';
    hint.textContent = t('empty.hint');
    empty.append(lead, hint);
    detailEl.append(empty);
    return;
  }

  const article = document.createElement('article');
  article.className = 'panel';

  const header = document.createElement('header');
  header.className = 'panel-head';
  const h2 = document.createElement('h2');
  h2.textContent = `${demo.id} · ${demoText(demo, 'title')}`;
  header.append(h2);
  article.append(header);

  const what = document.createElement('p');
  what.className = 'panel-what';
  what.textContent = demoText(demo, 'what');
  article.append(what);

  if (demo.mismatch) {
    const warning = document.createElement('p');
    warning.className = 'note note-warn';
    warning.textContent = demoText(demo, 'mismatch');
    article.append(warning);
  }

  const mock = buildMock(demo, {
    label: t('mock.label', {
      id: demo.id,
      title: demoText(demo, 'title'),
      what: demoText(demo, 'what'),
    }),
    lcdLabel: t('lcd.label'),
  });
  if (mock) {
    activeMock = mock;
    const stage = document.createElement('section');
    stage.className = 'stage';
    stage.append(stageBar(() => mock.replay()), mock.element);
    article.append(stage);
  }

  const table = pinTable(demo);
  if (table) article.append(table);

  if (demo.note) {
    const note = document.createElement('p');
    note.className = 'note';
    note.textContent = demoText(demo, 'note');
    article.append(note);
  }

  if (demo.available === false) {
    const missing = document.createElement('p');
    missing.className = 'note note-fail';
    missing.id = `missing-${demo.id}`;
    missing.textContent = demo.reason;
    article.append(missing);
  }

  const actions = document.createElement('div');
  actions.className = 'actions';

  const flashBtn = document.createElement('button');
  flashBtn.type = 'button';
  flashBtn.className = 'flash';
  flashBtn.textContent = t('flash');
  flashBtn.disabled = demo.available === false || state.busy || !state.port;
  flashBtn.addEventListener('click', () => runFlash());

  const hint = document.createElement('p');
  hint.className = 'hint';
  hint.textContent = demo.available === false
    ? t('hint.noFirmware')
    : state.port
      ? t('hint.overwrite')
      : t('hint.connect');

  actions.append(flashBtn, hint);
  article.append(actions);

  const progress = document.createElement('div');
  progress.className = 'progress';
  progress.id = 'progress';
  progress.setAttribute('role', 'status');
  progress.setAttribute('aria-live', 'polite');
  progress.textContent = '';
  article.append(progress);

  const log = document.createElement('pre');
  log.className = 'log';
  log.id = 'log';
  log.textContent = '';
  article.append(log);

  detailEl.append(article);
}

function logLine(text) {
  const log = $('#log');
  if (!log) return;
  log.textContent += `${text}\n`;
}

function setStatus(text, tone) {
  const el = $('#progress');
  if (!el) return;
  el.textContent = text;
  el.dataset.tone = tone ?? '';
}

async function ensureFlasher() {
  if (!state.port) throw new FlashError(t('flash.noPort'));
  if (!state.flasher) {
    state.flasher = new UnoFlasher(state.port, {
      messages: flashMessages(),
      onLog: logLine,
      onProgress: (done, total) => {
        const pct = Math.round((done / total) * 100);
        setStatus(t('status.writing', { p: pct, d: done, t: total }), 'busy');
      },
    });
    await state.flasher.connect();
  }
  return state.flasher;
}

async function runFlash() {
  const demo = state.selected;
  if (!demo || state.busy) return;

  state.busy = true;
  const button = detailEl.querySelector('.flash');
  if (button) button.disabled = true;
  const log = $('#log');
  if (log) log.textContent = '';
  logLine(t('log.flashing', { slug: demo.slug }));
  setStatus(t('status.resetting'), 'busy');

  try {
    const flasher = await ensureFlasher();

    let firmware = state.hexCache.get(demo.slug);
    if (!firmware) {
      const response = await fetch(hexPath(demo));
      if (!response.ok) throw new FlashError(t('log.missing', { id: demo.id }));
      firmware = parseIntelHex(await response.text(), flashMessages());
      state.hexCache.set(demo.slug, firmware);
    }

    await flasher.flash(firmware);
    setStatus(statusText().done, 'ok');
    logLine(t('log.done'));
  } catch (error) {
    const message = error instanceof FlashError ? error.message : String(error);
    setStatus(`${statusText().failed}: ${message}`, 'fail');
    logLine(message);
  } finally {
    state.busy = false;
    if (button) button.disabled = demo.available === false || !state.port;
  }
}

async function connect() {
  if (!('serial' in navigator)) {
    portLabel.textContent = t('port.noSerial');
    return;
  }
  if (state.port) {
    await state.flasher?.disconnect();
    state.flasher = null;
    state.port = null;
    connectBtn.textContent = t('connect');
    portLabel.textContent = t('port.none');
    renderDetail();
    return;
  }

  try {
    const port = await navigator.serial.requestPort({
      filters: [{ usbVendorId: 0x2341 }, { usbVendorId: 0x1a86 }, { usbVendorId: 0x0403 }],
    });
    state.port = port;
    connectBtn.textContent = t('disconnect');
    const info = port.getInfo();
    const vid = info.usbVendorId?.toString(16).padStart(4, '0') ?? '????';
    portLabel.textContent = t('port.open', { v: vid });
    renderDetail();
  } catch (error) {
    if (error.name !== 'NotFoundError') {
      portLabel.textContent = t('port.error', { m: error.message });
    }
  }
}

navigator.serial?.addEventListener('disconnect', (event) => {
  if (state.port && event.target === state.port) {
    state.flasher = null;
    state.port = null;
    connectBtn.textContent = t('connect');
    portLabel.textContent = t('port.unplugged');
    renderDetail();
  }
});

connectBtn.addEventListener('click', connect);

// Header, heading and language switch, in one place so a language change
// repaints every fixed label together.
const titleEl = document.querySelector('#app-title');
const headingEl = document.querySelector('#list-heading');
const switchEl = document.querySelector('#lang-switch');

function paintChrome() {
  const ready = DEMOS.filter((demo) => demo.available !== false).length;
  if (titleEl) titleEl.textContent = t('app.title');
  const countEl = document.querySelector('#demo-count');
  if (countEl) countEl.textContent = t('app.subtitle', { n: ready });
  if (headingEl) headingEl.textContent = t('demos');
  if (switchEl) {
    switchEl.setAttribute('aria-label', t('lang.group'));
    for (const button of switchEl.querySelectorAll('.lang')) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === getLang()));
    }
  }
  connectBtn.textContent = state.port ? t('disconnect') : t('connect');
  if (!state.port) portLabel.textContent = t('port.none');
  connectBtn.disabled = !('serial' in navigator);
  if (!('serial' in navigator)) portLabel.textContent = t('port.noSerial');
}

function applyLanguage() {
  paintChrome();
  renderList();
  renderDetail();
}

for (const button of document.querySelectorAll('#lang-switch .lang')) {
  button.addEventListener('click', () => {
    if (button.dataset.lang === getLang()) return;
    setLang(button.dataset.lang);
    applyLanguage();
  });
}

initLang();
paintChrome();
applyLanguage();

// A demo id in the hash opens straight to that demo, which is handy for a bookmark at the stand.
const fromHash = DEMOS.find((demo) => demo.id === location.hash.replace('#', ''));
if (fromHash) select(fromHash);

window.addEventListener('hashchange', () => {
  const demo = DEMOS.find((item) => item.id === location.hash.replace('#', ''));
  if (demo && demo.id !== state.selected?.id) select(demo);
});
