// The bench preview: each demo gets its hardware parts drawn once, then a frame
// loop that switches them on and off with the same timings as the sketch.

import { screenPath, LCD_VIEWBOX } from './lcd.js';
import { PREVIEWS, LED_COLORS } from './previews.js';

const NS = 'http://www.w3.org/2000/svg';

// The bench palette, the same clay colours as the page: ink outlines, pastel
// faces, and a pale green 1602.
const C = {
  line: '#1e2a38',
  face: '#fffdf8',
  recess: '#eadfcb',
  inner: '#f6ecdb',
  hair: '#c9b89c',
  metal: '#a9d6e5',
  blueSoft: '#cfe9f4',
  sun: '#ffd98e',
  sunRim: '#b4791f',
  sunHole: '#f7dca6',
  rain: '#3f9ad6',
  wood: '#e8c9a0',
  woodRim: '#b98f5c',
  skin: '#e8c8a4',
  lcdBg: '#dcf3e5',
  lcdInk: '#14603a',
};

// Servo horn speed in degrees per second, and how fast the car crawls along its rail.
const SERVO_SPEED = 150;
const CAR_SPEED = 70;
const OBSTACLE_SPEED = 90;

// Where the IR obstacle sits, in user units on its own scene.
const IR_NEAR = 96;
const IR_FAR = 152;

function el(name, attrs = {}, text) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

function svg(viewBox, width) {
  const node = el('svg', { viewBox, class: 'mock-svg', 'aria-hidden': 'true', focusable: 'false' });
  if (width) node.style.width = `${width}px`;
  return node;
}

function led(part) {
  const color = LED_COLORS[part.color] ?? LED_COLORS.amber;
  const node = svg('0 0 80 80');
  node.append(el('circle', { cx: 40, cy: 40, r: 27, fill: color, class: 'mock-led-halo' }));
  node.append(el('circle', { cx: 40, cy: 40, r: 20, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('circle', { cx: 40, cy: 40, r: 14, fill: color, class: 'mock-led-die' }));
  node.append(el('circle', { cx: 35, cy: 34, r: 4, fill: '#ffffff', opacity: 0.22 }));
  return node;
}

function buzzer(part) {
  const node = svg('0 0 96 80');

  // Brass, so it does not read as another anonymous dark module.
  const body = el('g', { class: 'mock-buzzer' });
  body.append(el('circle', { cx: 34, cy: 40, r: 26, fill: C.sun, stroke: C.line, 'stroke-width': 2 }));
  body.append(el('circle', { cx: 34, cy: 40, r: 18, fill: 'none', stroke: C.sunRim, 'stroke-width': 1 }));
  body.append(el('circle', { cx: 34, cy: 40, r: 8, fill: C.sunHole, stroke: C.line, 'stroke-width': 2 }));
  body.append(el('circle', { cx: 24, cy: 30, r: 4.5, fill: '#fff6e0', opacity: 0.25 }));
  node.append(body);

  [0, 1, 2].forEach((i) => {
    const path = el('path', {
      d: `M ${62 + i * 10} ${30 - i * 3} q ${9 + i * 3} 10 0 ${20 + i * 6}`,
      class: 'mock-wave',
      stroke: C.sunRim,
      fill: 'none',
      'stroke-width': 2.5,
      'stroke-linecap': 'round',
    });
    path.style.animationDelay = `${i * 150}ms`;
    node.append(path);
  });
  return node;
}

function servo(part) {
  const node = svg('0 0 112 92');
  const pivotX = 46;
  const pivotY = 46;

  node.append(el('rect', { x: 10, y: 56, width: 20, height: 10, rx: 2, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('rect', { x: 62, y: 56, width: 20, height: 10, rx: 2, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('circle', { cx: 20, cy: 61, r: 2, fill: C.recess }));
  node.append(el('circle', { cx: 72, cy: 61, r: 2, fill: C.recess }));

  node.append(el('rect', { x: 18, y: 28, width: 56, height: 34, rx: 3, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('rect', { x: 24, y: 34, width: 14, height: 22, rx: 2, fill: C.inner, stroke: C.hair, 'stroke-width': 1 }));
  node.append(el('circle', { cx: pivotX, cy: pivotY, r: 13, fill: C.inner, stroke: C.line, 'stroke-width': 2 }));

  // The horn turns on the spline only: one axis, nothing else moves.
  const arm = el('g', { class: 'mock-servo-arm', transform: `rotate(-90 ${pivotX} ${pivotY})` });
  arm.append(el('rect', { x: pivotX, y: pivotY - 4.5, width: 38, height: 9, rx: 4.5, fill: '#e8a33d' }));
  arm.append(el('circle', { cx: pivotX + 30, cy: pivotY, r: 2.4, fill: C.line }));
  arm.append(el('circle', { cx: pivotX, cy: pivotY, r: 5, fill: '#f2b455', stroke: C.line, 'stroke-width': 1 }));
  node.append(arm);
  node.dataset.arm = 'true';
  return node;
}

function ir(part) {
  const node = svg('0 0 168 84');

  node.append(el('rect', { x: 6, y: 34, width: 52, height: 32, rx: 3, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('rect', { x: 12, y: 40, width: 40, height: 8, rx: 1.5, fill: C.inner }));
  node.append(el('circle', { cx: 24, cy: 54, r: 6, fill: C.recess, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('circle', { cx: 44, cy: 54, r: 6, fill: C.recess, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('circle', { cx: 24, cy: 54, r: 3, fill: '#d9483f', class: 'mock-emitter' }));

  // The beam is fixed; the obstacle is what moves in and out of it.
  node.append(el('path', {
    d: 'M 58 52 L 92 52',
    class: 'mock-beam',
    stroke: '#d9483f',
    'stroke-width': 2,
    'stroke-dasharray': '5 4',
    'stroke-linecap': 'round',
  }));
  node.append(el('path', {
    d: 'M 58 46 q 17 6 0 12',
    class: 'mock-beam',
    stroke: '#d9483f',
    fill: 'none',
    'stroke-width': 2,
    'stroke-linecap': 'round',
  }));

  node.append(el('line', { x1: 2, y1: 66, x2: 164, y2: 66, stroke: C.hair, 'stroke-width': 2, 'stroke-linecap': 'round' }));

  const obstacle = el('g', { class: 'mock-obstacle', transform: `translate(${IR_FAR} 66)` });
  obstacle.append(el('rect', { x: -16, y: -32, width: 32, height: 32, rx: 2, fill: C.wood, stroke: C.line, 'stroke-width': 2 }));
  obstacle.append(el('line', { x1: -16, y1: -22, x2: 16, y2: -22, stroke: C.line, 'stroke-width': 1 }));
  obstacle.append(el('line', { x1: 0, y1: -32, x2: 0, y2: 0, stroke: C.woodRim, 'stroke-width': 1 }));
  node.append(obstacle);

  return node;
}

function rain(part) {
  const node = svg('0 0 80 80');
  node.append(el('rect', { x: 18, y: 30, width: 44, height: 30, rx: 3, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  [-4, 4, 12].forEach((dy) => {
    node.append(el('path', {
      d: `M 24 ${40 + dy} h 32 M 24 ${36 + dy} h 32`,
      stroke: C.hair,
      'stroke-width': 2,
    }));
  });
  [0, 1, 2].forEach((i) => {
    const drop = el('line', {
      x1: 26 + i * 14, y1: 8, x2: 24 + i * 14, y2: 20,
      class: 'mock-drop',
      stroke: C.rain,
      'stroke-width': 2,
      'stroke-linecap': 'round',
    });
    drop.style.animationDelay = `${i * 220}ms`;
    node.append(drop);
  });
  return node;
}

function touch(part) {
  const node = svg('0 0 80 80');
  node.append(el('rect', { x: 22, y: 40, width: 36, height: 26, rx: 3, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('circle', { cx: 40, cy: 53, r: 7, fill: 'none', stroke: C.line, 'stroke-width': 2 }));

  // The finger travels straight down onto the pad, then lifts again.
  const finger = el('g', { class: 'mock-finger' });
  finger.append(el('rect', { x: 30, y: 4, width: 20, height: 32, rx: 10, fill: C.skin, stroke: C.line, 'stroke-width': 2 }));
  finger.append(el('ellipse', { cx: 40, cy: 28, rx: 5.5, ry: 6, fill: '#fbf0e2' }));
  node.append(finger);
  return node;
}

function dht(part) {
  const node = svg('0 0 80 80');
  node.append(el('rect', { x: 26, y: 22, width: 28, height: 38, rx: 2, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  for (let i = 0; i < 5; i += 1) {
    node.append(el('line', { x1: 32, y1: 30 + i * 5, x2: 48, y2: 30 + i * 5, stroke: C.hair, 'stroke-width': 2 }));
  }
  node.append(el('circle', { cx: 40, cy: 66, r: 2, fill: '#57a86b', class: 'mock-dht-dot' }));
  return node;
}

const RAIL_Y = 66;
const CAR_START = 104;
const CAR_END = 198;

function sonic(part) {
  const node = svg('0 0 224 84');

  node.append(el('rect', { x: 6, y: 26, width: 60, height: 32, rx: 3, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('circle', { cx: 24, cy: 42, r: 9, fill: C.recess, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('circle', { cx: 46, cy: 42, r: 9, fill: C.recess, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('circle', { cx: 24, cy: 42, r: 4, fill: C.metal, class: 'mock-beam' }));
  node.append(el('path', { d: 'M 70 33 q 12 9 0 18', class: 'mock-beam', stroke: '#e8a33d', fill: 'none', 'stroke-width': 2, 'stroke-linecap': 'round' }));

  node.append(el('line', { x1: 82, y1: RAIL_Y, x2: 214, y2: RAIL_Y, stroke: C.hair, 'stroke-width': 2, 'stroke-linecap': 'round' }));

  const car = el('g', { class: 'mock-car', transform: `translate(${CAR_END} ${RAIL_Y})` });
  car.append(el('rect', { x: -22, y: -30, width: 44, height: 18, rx: 5, fill: C.metal }));
  car.append(el('rect', { x: -11, y: -40, width: 22, height: 14, rx: 4, fill: C.blueSoft }));
  car.append(el('circle', { cx: -12, cy: -11, r: 6, fill: C.inner, stroke: C.line, 'stroke-width': 2 }));
  car.append(el('circle', { cx: 12, cy: -11, r: 6, fill: C.inner, stroke: C.line, 'stroke-width': 2 }));
  node.append(car);
  node.dataset.car = 'true';
  return node;
}

function light(part) {
  const node = svg('0 0 96 84');

  node.append(el('rect', { x: 20, y: 38, width: 44, height: 30, rx: 3, fill: C.face, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('circle', { cx: 42, cy: 58, r: 9, fill: C.recess, stroke: C.line, 'stroke-width': 2 }));
  node.append(el('path', {
    d: 'M 36 58 l 3 -4 l 3 4 l 3 -4 l 3 4',
    stroke: C.metal,
    fill: 'none',
    'stroke-width': 2,
    'stroke-linecap': 'round',
  }));

  // Light is only there when the sensor reads bright.
  [[30, 30, 23, 17], [42, 26, 42, 11], [54, 30, 61, 17]].forEach(([x1, y1, x2, y2]) => {
    node.append(el('line', {
      x1, y1, x2, y2,
      class: 'mock-beam',
      stroke: C.sun,
      'stroke-width': 2,
      'stroke-linecap': 'round',
    }));
  });

  return node;
}

const PARTS = { led, buzzer, servo, ir, rain, touch, dht, sonic, light };

function buildLcd() {
  const node = svg(LCD_VIEWBOX);
  node.classList.add('mock-lcd');
  node.append(el('rect', { x: 0, y: 0, width: 103, height: 26, rx: 4, fill: C.lcdBg, stroke: C.line, 'stroke-width': 2 }));
  const path = el('path', { d: '', fill: C.lcdInk, class: 'mock-lcd-path' });
  node.append(path);
  return { node, path };
}

export function buildMock(demo, opts = {}) {
  const preview = PREVIEWS[demo.id];
  if (!preview) return null;

  const root = document.createElement('div');
  root.className = 'mock';
  const onlyPart = preview.parts.length === 1 ? preview.parts[0].kind : null;
  if (onlyPart && onlyPart !== 'lcd') root.classList.add('mock-solo');
  else if (preview.parts.length <= 3 && !preview.parts.some((part) => part.kind === 'lcd')) {
    // Few parts and no screen, so the stage can afford bigger parts.
    root.classList.add('mock-large');
  }
  root.setAttribute('role', 'img');
  root.setAttribute('aria-label', opts.label ?? `Preview of demo ${demo.id}: ${demo.title}. ${demo.what}`);

  const row = document.createElement('div');
  row.className = 'mock-row';

  const nodes = new Map();
  let lcdPath = null;
  let readout = null;

  for (const part of preview.parts) {
    const holder = document.createElement('div');
    holder.className = 'mock-part';
    holder.dataset.id = part.id;

    if (part.kind === 'lcd') {
      holder.classList.add('mock-part-wide');
      const lcd = buildLcd();
      lcdPath = lcd.path;
      holder.append(lcd.node);
      const label = document.createElement('span');
      label.className = 'mock-label';
      label.textContent = opts.lcdLabel ?? '1602 LCD';
      holder.append(label);
    } else {
      const draw = PARTS[part.kind];
      if (!draw) continue;
      if (part.kind === 'sonic') holder.classList.add('mock-part-track');
      if (part.kind === 'ir') holder.classList.add('mock-part-scene');
      holder.append(draw(part));
      const label = document.createElement('span');
      label.className = 'mock-label';
      const pin = document.createElement('span');
      pin.className = 'mock-pin';
      pin.textContent = part.pin ?? '';
      label.append(pin);

      if (!readout && part.kind === 'dht') {
        readout = document.createElement('span');
        readout.className = 'mock-readout';
        readout.textContent = '';
        holder.append(readout);
      }
      holder.append(label);
    }

    nodes.set(part.id, holder);
    row.append(holder);
  }

  root.append(row);

  const servoArm = root.querySelector('.mock-servo-arm');
  const car = root.querySelector('.mock-car');
  const obstacle = root.querySelector('.mock-obstacle');

  const offsets = [];
  let total = 0;
  for (const frame of preview.frames) {
    offsets.push(total);
    total += frame.dur;
  }

  let angleNow = preview.frames[0].angle ?? 90;
  let carNow = CAR_END;
  let obstacleNow = IR_FAR;

  const setArm = () => servoArm?.setAttribute('transform', `rotate(${-angleNow} 46 46)`);
  const setCar = () => car?.setAttribute('transform', `translate(${carNow} ${RAIL_Y})`);
  const setObstacle = () => obstacle?.setAttribute('transform', `translate(${obstacleNow} 66)`);
  const obstacleTarget = (frame) => (frame.blocked ? IR_NEAR : IR_FAR);

  const apply = (frame) => {
    for (const [id, node] of nodes) node.classList.toggle('is-on', Boolean(frame.on?.includes(id)));
    if (frame.lines && lcdPath) lcdPath.setAttribute('d', screenPath(frame.lines));
    if (readout) readout.textContent = frame.readout ?? '';
  };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    const frame = preview.frames.find((f) => f.on?.length) ?? preview.frames[0];
    apply(frame);
    if (frame.angle !== undefined) { angleNow = frame.angle; setArm(); }
    if (frame.distance !== undefined) {
      carNow = CAR_START + (Math.min(frame.distance, 100) / 100) * (CAR_END - CAR_START);
      setCar();
    }
    if (frame.blocked !== undefined) {
      obstacleNow = obstacleTarget(frame);
      setObstacle();
    }
    return { element: root, stop: () => {}, replay: () => {} };
  }

  let frameIndex = 0;
  let started = 0;
  let last = 0;
  let handle = 0;

  const loop = (now) => {
    const elapsed = (now - started) % total;
    let index = 0;
    for (let i = 0; i < offsets.length; i += 1) {
      if (elapsed >= offsets[i]) index = i;
    }
    if (index !== frameIndex) {
      frameIndex = index;
      apply(preview.frames[index]);
    }

    const dt = last ? Math.min(now - last, 64) : 16;
    last = now;

    const frame = preview.frames[index];

    if (servoArm && frame.angle !== undefined) {
      const step = (SERVO_SPEED * dt) / 1000;
      const delta = frame.angle - angleNow;
      angleNow += Math.min(Math.abs(delta), step) * Math.sign(delta);
      setArm();
    }

    if (car && frame.distance !== undefined) {
      const target = CAR_START + (Math.min(frame.distance, 100) / 100) * (CAR_END - CAR_START);
      const step = (CAR_SPEED * dt) / 1000;
      const delta = target - carNow;
      carNow += Math.min(Math.abs(delta), step) * Math.sign(delta);
      setCar();
    }

    if (obstacle && frame.blocked !== undefined) {
      const target = obstacleTarget(frame);
      const step = (OBSTACLE_SPEED * dt) / 1000;
      const delta = target - obstacleNow;
      obstacleNow += Math.min(Math.abs(delta), step) * Math.sign(delta);
      setObstacle();
    }

    handle = requestAnimationFrame(loop);
  };

  const start = () => {
    started = performance.now();
    last = 0;
    frameIndex = 0;
    // Paint the first frame now, so the stage is never blank for a frame.
    apply(preview.frames[0]);
    const first = preview.frames[0];
    if (first.angle !== undefined && servoArm) { angleNow = first.angle; setArm(); }
    if (first.distance !== undefined && car) {
      carNow = CAR_START + (Math.min(first.distance, 100) / 100) * (CAR_END - CAR_START);
      setCar();
    }
    if (first.blocked !== undefined && obstacle) {
      obstacleNow = obstacleTarget(first);
      setObstacle();
    }
    handle = requestAnimationFrame(loop);
  };

  start();

  return {
    element: root,
    replay: () => {
      cancelAnimationFrame(handle);
      start();
    },
    stop: () => cancelAnimationFrame(handle),
  };
}
