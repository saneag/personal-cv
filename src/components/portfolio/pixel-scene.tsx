'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

type Palette = Record<string, string>;

interface SpriteProps {
  rows: string[];
  palette: Palette;
  px: number;
  className?: string;
}

export function Sprite({ rows, palette, px, className }: SpriteProps) {
  const width = rows[0].length;
  return (
    <svg
      className={className}
      width={width * px}
      height={rows.length * px}
      viewBox={`0 0 ${width} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          palette[ch] ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[ch]} />
          ) : null,
        ),
      )}
    </svg>
  );
}

interface WalkerProps {
  frames: [string[], string[]];
  palette: Palette;
  px: number;
  seconds?: number;
}

export function Walker({ frames, palette, px, seconds = 0.4 }: WalkerProps) {
  const style = { animationDuration: `${seconds}s` };
  return (
    <div className="relative">
      <div className="animate-frame-a" style={style}>
        <Sprite rows={frames[0]} palette={palette} px={px} />
      </div>
      <div className="absolute inset-0 animate-frame-b" style={style}>
        <Sprite rows={frames[1]} palette={palette} px={px} />
      </div>
    </div>
  );
}

const CAT_BODY = [
  'dd...............o....o.',
  'bb..............opo..opo',
  'bb.............obbbbbbbo',
  'bb.ooooooooooooobbbbebbo',
  'bbbobbbbbbbbbbbbbbbbwwpo',
  '..obbssbbssbbssbbbbbwwo.',
  '..obbssbbssbbssbbwwwo...',
  '..owwwwwwwwwwwwo........',
];

const CAT_STRIDE_OUT = [
  '...bb...bb.....bb..bb...',
  '..bb.....bb...bb....bb..',
  '.bb.......bb.bb......bb.',
  '.dd.......dd.dd......dd.',
];

const CAT_STRIDE_IN = [
  '.....bb..bb..bb..bb.....',
  '.....bb..bb..bb..bb.....',
  '.....bb..bb..bb..bb.....',
  '.....dd..dd..dd..dd.....',
];

export const RUNNING_CAT: [string[], string[]] = [
  [...CAT_BODY, ...CAT_STRIDE_OUT],
  [...CAT_BODY, ...CAT_STRIDE_IN],
];

const MOUSE_BODY = [
  '.......oo.....',
  '......opgo....',
  '....ooggggoo..',
  'ttoggggggggegn',
  '.togggggglggo.',
  '..oggggggggoo.',
  '...oooooooo...',
];

const MOUSE: [string[], string[]] = [
  [...MOUSE_BODY, '...o.o..o.o...'],
  [...MOUSE_BODY, '...oo....oo...'],
];

const MOUSE_COLORS: Palette = {
  g: '#b9b4ad',
  l: '#d9d4cc',
  o: '#6b5f57',
  p: '#ff9fb0',
  e: '#111111',
  t: '#e8a0a8',
  n: '#ff6b8a',
};

export const SLEEPING_CAT = [
  '.o...o............',
  'opo.opo...........',
  'obbbbbbooooooooo..',
  'obdbdbbbbbssbbbbbo',
  'opbbbbbbbbbbbbbbbo',
  'owwwbbsbbsbbsbbbbo',
  '.obbbbbbbbbbbbbbbo',
  '..ooooooooooooooo.',
];

const CHICKEN_TOP = [
  '..........rrr...',
  '.g.......wwewO..',
  'gg.......wwwwr..',
  'ggwwwwwwwwwww...',
  '.gwwwwwwwwwwww..',
  '..wwwggwwwwww...',
  '..wwgggggwwww...',
  '...wwwwwwwww....',
  '....wwwwwww.....',
];

const CHICKEN: [string[], string[]] = [
  [...CHICKEN_TOP, '.......O.O......', '.......OO.OO....'],
  [...CHICKEN_TOP, '......O...O.....', '......OO..OO....'],
];

const PIGEON: [string[], string[]] = [
  ['.....ggg.', 'gg..ggegO', '.gggggggg', '..hhhhhg.', '...hhhh..', '....o.o..'],
  ['.hh..ggg.', 'hhh.ggegO', '.hggggggg', '..gggggg.', '...gggg..', '....o.o..'],
];

export const BALL = ['.y.', 'yyy', '.y.'];

const TREE = [
  '....gggggg....',
  '..gggggggggg..',
  '.ggggGggggggg.',
  'gggggggggGgggg',
  'ggGgggggggggGg',
  '.gggggggggggg.',
  '..ggggGgggg...',
  '.....tt.......',
  '.....tt.......',
  '.....tt.......',
  '.....tt.......',
  '....tttt......',
];

const FLOWER = ['.p.', 'pyp', '.p.'];

function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FLOWER_COLORS = ['#ff8fa3', '#ffffff', '#ffd60a', '#c9a0ff', '#ff6b6b', '#7cc8ff'];

const FLOWERS = (() => {
  const rand = seededRandom(7);
  return Array.from({ length: 48 }, () => ({
    left: `${(1 + rand() * 97).toFixed(1)}%`,
    top: `${(3 + rand() * 94).toFixed(1)}%`,
    color: FLOWER_COLORS[Math.floor(rand() * FLOWER_COLORS.length)],
    px: 3 + Math.floor(rand() * 3),
  }));
})();

const TREES: [string, string, number, string][] = [
  ['8%', '12%', 14, ''],
  ['92%', '10%', 13, ''],
  ['17%', '64%', 13, 'max-[600px]:hidden'],
  ['31%', '80%', 11, 'max-[600px]:hidden'],
  ['76%', '68%', 12, 'max-[600px]:hidden'],
  ['65%', '80%', 9, 'max-[600px]:hidden'],
];

const GRAY: Palette = {
  b: '#9a9aa5',
  s: '#6f6f7a',
  o: '#3a3a44',
  d: '#3a3a44',
  w: '#d9d9df',
  e: '#2ecc71',
  p: '#ff8fa3',
};
const BLACK: Palette = {
  b: '#2e2e38',
  s: '#1c1c24',
  o: '#0d0d12',
  d: '#0d0d12',
  w: '#4a4a58',
  e: '#ffd60a',
  p: '#ff8fa3',
};
export const TABBY: Palette = {
  b: '#f0923a',
  s: '#c4661c',
  o: '#7a3d10',
  d: '#5a2c0a',
  w: '#f9d9ad',
  e: '#1b1b1f',
  p: '#ff8fa3',
};
const CHICKEN_COLORS: Palette = {
  w: '#fff3dc',
  g: '#d8c29a',
  r: '#ff453a',
  e: '#1b1b1f',
  O: '#ff9f0a',
};
const PIGEON_COLORS: Palette = {
  g: '#7c8798',
  h: '#b8c0cc',
  e: '#1b1b1f',
  O: '#ff9f0a',
  o: '#ff9f0a',
};
export const BALL_COLORS: Palette = { y: '#ff453a' };
const TREE_COLORS: Palette = { g: '#2f9e44', G: '#1f7a33', t: '#8a5a2b' };

const CREAM: Palette = {
  b: '#f3e6cf',
  s: '#d9c4a0',
  o: '#6b5646',
  d: '#6b5646',
  w: '#ffffff',
  e: '#2ecc71',
  p: '#ff9fb0',
  g: '#4ec36b',
};

const SITTING_CAT = [
  '..oo........oo..',
  '..opo......opo..',
  '.obbbbbbbbbbbbo.',
  '.obbbbbbbbbbbbo.',
  '.obbgggbbgggbbo.',
  '.obbgggbbgggbbo.',
  '.obbbbbppbbbbbo.',
  '..obbbbbbbbbbo..',
  '...oooooooooo...',
  '..obbbbbbbbbbo..',
  '.obbbbbbbbbbbbo.',
  '.obbbwwwwwwbbbo.',
  '.obbbwwwwwwbbbo.',
  '.obbbwwwwwwbbbob',
  '.obbbbwwwwbbbbob',
  '.obbbbbbbbbbbbob',
  '.oooooooooooooo.',
];

// Pupil resting spots are the middle of each 3x2 eye socket; they shift by whole sprite pixels to follow the cursor.
const EYES = [
  [5, 4],
  [10, 4],
];

function SittingCat({ px }: { px: number }) {
  return (
    <svg
      width={SITTING_CAT[0].length * px}
      height={SITTING_CAT.length * px}
      viewBox={`0 0 ${SITTING_CAT[0].length} ${SITTING_CAT.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {SITTING_CAT.flatMap((row, y) =>
        [...row].map((ch, x) =>
          CREAM[ch] ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={CREAM[ch]} />
          ) : null,
        ),
      )}
      {EYES.map(([x, y]) => (
        <rect key={x} data-pupil="" x={x} y={y} width="1" height="1" fill="#111" />
      ))}
    </svg>
  );
}

const loop = (seconds: number): CSSProperties => ({ animationDuration: `${seconds}s` });

// Same duration, but running `lead` seconds further along its loop.
const ahead = (seconds: number, lead: number): CSSProperties => ({
  animationDuration: `${seconds}s`,
  animationDelay: `calc(var(--t, 0s) * -1 - ${lead}s)`,
});

const GRASS_TILE = 40;

function buildTufts() {
  const rand = seededRandom(20260101);
  const light: [number, number, number][] = [];
  const dark: [number, number, number][] = [];
  for (let i = 0; i < 70; i++) {
    const tuft: [number, number, number] = [
      1 + Math.floor(rand() * (GRASS_TILE - 2)),
      3 + Math.floor(rand() * (GRASS_TILE - 3)),
      2 + Math.floor(rand() * 2),
    ];
    (rand() > 0.5 ? light : dark).push(tuft);
  }
  return { light, dark };
}

const TUFTS = buildTufts();

function Tufts({ tufts, fill }: { tufts: [number, number, number][]; fill: string }) {
  return (
    <g style={{ fill }}>
      {tufts.map(([x, y, h], i) => (
        <g key={i}>
          <rect x={x - 1} y={y - h + 1} width="1" height={h - 1} />
          <rect x={x} y={y - h} width="1" height={h} />
          <rect x={x + 1} y={y - h + 1} width="1" height={h - 1} />
        </g>
      ))}
    </g>
  );
}

function GrassField() {
  return (
    <>
      <div className="absolute inset-0 bg-[light-dark(#6f9a5c,#1b4a2a)]" />
      <svg className="absolute inset-0 size-full" shapeRendering="crispEdges" aria-hidden="true">
        <defs>
          <pattern
            id="hero-grass"
            width={GRASS_TILE * 4}
            height={GRASS_TILE * 4}
            patternUnits="userSpaceOnUse"
          >
            <g transform="scale(4)">
              <Tufts tufts={TUFTS.dark} fill="light-dark(#628b51, #143a20)" />
              <Tufts tufts={TUFTS.light} fill="light-dark(#82ad6d, #2a7a40)" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-grass)" />
      </svg>
    </>
  );
}

const CLOCK_KEY = 'pixel-scene-clock';

interface Segment {
  t0: number;
  t1: number;
  t2: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface PathOptions {
  speed: number;
  pause: [number, number];
  step: [number, number];
}

const CANON_W = 1300;
const CANON_H = 800;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// A seeded random walk (walk, rest, walk...) in unit coordinates. It is a pure function of time, so the scene can resume anywhere.
function createPath(seed: number, { speed, pause, step }: PathOptions) {
  const rand = seededRandom(seed);
  const segs: Segment[] = [];
  let x = rand();
  let y = rand();
  let t = 0;
  const extend = (until: number) => {
    while (!segs.length || segs[segs.length - 1].t2 < until) {
      const angle = rand() * Math.PI * 2;
      const dist = step[0] + rand() * (step[1] - step[0]);
      const nx = clamp01(x + (Math.cos(angle) * dist) / CANON_W);
      const ny = clamp01(y + (Math.sin(angle) * dist) / CANON_H);
      const d = Math.hypot((nx - x) * CANON_W, (ny - y) * CANON_H);
      const move = Math.max(0.6, d / (speed * (0.75 + rand() * 0.5)));
      const rest = pause[0] + rand() * (pause[1] - pause[0]);
      segs.push({ t0: t, t1: t + move, t2: t + move + rest, x0: x, y0: y, x1: nx, y1: ny });
      x = nx;
      y = ny;
      t += move + rest;
    }
  };
  return (time: number) => {
    const at = Math.max(time, 0);
    extend(at);
    let lo = 0;
    let hi = segs.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (segs[mid].t2 <= at) lo = mid + 1;
      else hi = mid;
    }
    const s = segs[lo];
    const k = at >= s.t1 ? 1 : (at - s.t0) / (s.t1 - s.t0);
    const e = k * k * (3 - 2 * k);
    return { x: s.x0 + (s.x1 - s.x0) * e, y: s.y0 + (s.y1 - s.y0) * e };
  };
}

interface Actor {
  el: HTMLElement;
  facing: number;
  moving: boolean;
  lift: number;
  boost: number;
  // Ground position after obstacle avoidance, kept between frames so animals slide around trunks at a walking pace.
  gx: number;
  gy: number;
  at: number;
}

// Extra gap so tilted or leaping sprites never touch a trunk.
const CLEARANCE = 6;
const MAX_SPEED = 520;
// Half-height of the strip of ground a trunk occupies: animals can pass in front of it or behind it, never through it.
const FOOTPRINT = 10;

interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

// Keeps an animal's feet out of every trunk footprint. It sidesteps vertically (in front of or behind the trunk) and drifts away
// horizontally while blocked, so it walks around the trunk instead of running up through it.
function avoidTrunks(x: number, y: number, w: number, h: number, boxes: Box[], drift: number) {
  for (const box of boxes) {
    const ox = (box.l + box.r) / 2;
    const oy = (box.t + box.b) / 2;
    const hw = (box.r - box.l) / 2 + w / 2 + CLEARANCE;
    const hh = (box.b - box.t) / 2;
    const dx = x + w / 2 - ox;
    const dy = y + h - oy;
    if (Math.abs(dx) >= hw || Math.abs(dy) >= hh) continue;
    y = oy + (dy >= 0 ? hh : -hh) - h;
    x += (dx >= 0 ? 1 : -1) * drift;
  }
  return { x, y };
}

// Reads the trunk footprints and depth-sorts every tree by its base, so animals can be drawn in front of or behind each one.
function syncTrees(root: HTMLElement): Box[] {
  const origin = root.getBoundingClientRect();
  const boxes: Box[] = [];
  root.parentElement?.querySelectorAll<HTMLElement>('[data-tree]').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0) return;
    const base = r.bottom - origin.top;
    const z = String(Math.round(base));
    if (el.style.zIndex !== z) el.style.zIndex = z;
    if (el.dataset.tree === 'main') root.parentElement?.style.setProperty('--tz', z);
    // The trunk occupies columns 4-8 of the 14-wide tree sprite.
    boxes.push({
      l: r.left - origin.left + r.width * (4 / 14),
      t: base - FOOTPRINT,
      r: r.left - origin.left + r.width * (8 / 14),
      b: base + FOOTPRINT,
    });
  });
  return boxes;
}
const PAD = 16;
const TOP = 72;
const BOTTOM = 24;

// Drives the free-roaming animals: the ball and pigeon wander on their own, the chicken and grey cat trail them with a varying lag.
function startWanderers(root: HTMLElement, now: () => number, animate: boolean) {
  const actor = (name: string): Actor | null => {
    const el = root.querySelector<HTMLElement>(`[data-actor="${name}"]`);
    return el ? { el, facing: 1, moving: false, lift: 0, boost: 0, gx: NaN, gy: 0, at: 0 } : null;
  };
  const ball = actor('ball');
  const chicken = actor('chicken');
  const pigeon = actor('pigeon');
  const cat = actor('cat');
  if (!ball || !chicken || !pigeon || !cat) return () => {};

  const ballPath = createPath(11, { speed: 140, pause: [0.8, 3], step: [150, 450] });
  const pigeonPath = createPath(23, { speed: 130, pause: [0.5, 2.2], step: [200, 550] });
  const chickenLag = (t: number) =>
    Math.max(0.5, 1.2 + 0.9 * Math.sin(t * 0.43) + 0.5 * Math.sin(t * 1.07 + 2));
  const catLag = (t: number) =>
    Math.max(0.5, 1.5 + 1.0 * Math.sin(t * 0.37) + 0.5 * Math.sin(t * 0.91 + 1));

  interface PlaceOptions {
    flip?: boolean;
    offsetX?: number;
    offsetY?: number;
    floatBy?: number;
    hop?: number;
    // 0..1 target for the excited state: the cat's pounce or the pigeon's startled flutter.
    boost?: number;
    boostHop?: number;
    boostLift?: number;
    boostRate?: number;
    boostMoves?: boolean;
    tilt?: number;
    flies?: boolean;
  }

  const place = (
    a: Actor,
    path: ReturnType<typeof createPath>,
    time: number,
    t: number,
    {
      flip = true,
      offsetX = 0,
      offsetY = 0,
      floatBy = 0,
      hop = 0,
      boost = 0,
      boostHop = 0,
      boostLift = 0,
      boostRate = 6,
      boostMoves = true,
      tilt = 0,
      flies = false,
    }: PlaceOptions = {},
  ) => {
    const W = root.clientWidth;
    const H = root.clientHeight;
    const toPx = (p: { x: number; y: number }) => ({
      x: PAD + p.x * Math.max(0, W - 2 * PAD - a.el.offsetWidth),
      y: TOP + p.y * Math.max(0, H - TOP - BOTTOM - a.el.offsetHeight),
    });
    const cur = toPx(path(time));
    const prev = toPx(path(time - 0.25));
    const dx = cur.x - prev.x;
    if (Math.abs(dx) > 1) a.facing = dx > 0 ? 1 : -1;
    a.boost += (boost - a.boost) * 0.15;
    const moving = Math.hypot(dx, cur.y - prev.y) > 3 || (boostMoves && a.boost > 0.3);
    if (moving !== a.moving) {
      a.moving = moving;
      a.el.toggleAttribute('data-moving', moving);
    }
    a.lift += ((moving ? floatBy : 0) + a.boost * boostLift - a.lift) * 0.12;
    const leap = Math.abs(Math.sin(t * boostRate)) * a.boost;
    const bounce = (moving ? Math.abs(Math.sin(t * 9)) * hop : 0) + leap * boostHop;
    const gx = Math.min(
      Math.max(cur.x - a.facing * offsetX, PAD),
      Math.max(PAD, W - PAD - a.el.offsetWidth),
    );
    const wantY = cur.y + offsetY;
    if (flies) {
      a.gx = gx;
      a.gy = wantY;
    } else {
      let nx = gx;
      let ny = wantY;
      if (!Number.isNaN(a.gx)) {
        const dist = Math.hypot(gx - a.gx, wantY - a.gy);
        const reach = Math.min(dist, MAX_SPEED * Math.min(Math.max(t - a.at, 0), 0.05));
        if (dist > 0) {
          nx = a.gx + ((gx - a.gx) / dist) * reach;
          ny = a.gy + ((wantY - a.gy) / dist) * reach;
        }
      }
      const dt = Math.min(Math.max(t - a.at, 0), 0.05);
      const clear = avoidTrunks(
        nx,
        ny,
        a.el.offsetWidth,
        a.el.offsetHeight,
        boxes,
        MAX_SPEED * 0.6 * dt,
      );
      a.gx = Math.min(Math.max(clear.x, PAD), Math.max(PAD, W - PAD - a.el.offsetWidth));
      a.gy = clear.y;
    }
    a.at = t;
    a.el.style.zIndex = flies ? '9000' : String(Math.round(a.gy + a.el.offsetHeight));
    const x = a.gx;
    const y = a.gy - a.lift - bounce;
    a.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scaleX(${flip ? a.facing : 1}) rotate(${(-leap * tilt).toFixed(1)}deg)`;
  };

  let boxes: Box[] = [];
  let pouncing = false;
  let pecking = false;
  const frame = () => {
    const t = now();
    boxes = syncTrees(root);
    place(ball, ballPath, t, t, { flip: false, hop: 16 });
    // Negative tilt and hop tip the chicken's head down and dip it, like pecking the ball.
    place(chicken, ballPath, t - chickenLag(t), t, {
      offsetX: 70,
      boost: pecking ? 1 : 0,
      boostRate: 10,
      boostMoves: false,
      boostHop: -6,
      tilt: -28,
    });
    place(pigeon, pigeonPath, t, t, {
      floatBy: 26,
      hop: 10,
      boost: pouncing ? 1 : 0,
      boostHop: 14,
      boostLift: 24,
      flies: true,
    });
    place(cat, pigeonPath, t - catLag(t), t, {
      offsetX: 110,
      offsetY: 24,
      boost: pouncing ? 1 : 0,
      boostHop: 34,
      tilt: 14,
    });
    const c = cat.el.getBoundingClientRect();
    const p = pigeon.el.getBoundingClientRect();
    const dist = Math.hypot(
      c.x + c.width / 2 - (p.x + p.width / 2),
      c.y + c.height / 2 - (p.y + p.height / 2),
    );
    pouncing = dist < (pouncing ? 200 : 140);
    const k = chicken.el.getBoundingClientRect();
    const b = ball.el.getBoundingClientRect();
    const eat = Math.hypot(
      k.x + k.width / 2 - (b.x + b.width / 2),
      k.y + k.height / 2 - (b.y + b.height / 2),
    );
    pecking = !ball.moving && eat < (pecking ? 110 : 80);
  };

  frame();
  if (!animate) return () => {};
  let raf = requestAnimationFrame(function loop() {
    frame();
    raf = requestAnimationFrame(loop);
  });
  return () => cancelAnimationFrame(raf);
}

const WATCHER_KEY = 'pixel-scene-watcher';
const WATCH_START = 280;
const WATCH_STOP = 250;
const WATCH_SPEED = 170;

// The sitting cat: eyes follow the cursor, and when the cursor gets far away she walks over until she is ~250px from it.
function startWatcher(root: HTMLElement, animate: boolean) {
  const el = root.querySelector<HTMLElement>('[data-actor="watcher"]');
  if (!el) return { stop: () => {}, save: () => {} };
  const pupils = [...el.querySelectorAll<SVGRectElement>('[data-pupil]')];

  let fx = 0.22;
  let fy = 0.72;
  try {
    const s = JSON.parse(localStorage.getItem(WATCHER_KEY) ?? 'null');
    if (typeof s?.x === 'number' && typeof s?.y === 'number') [fx, fy] = [s.x, s.y];
  } catch {}

  let x = NaN;
  let y = 0;
  let facing = 1;
  let moving = false;
  let gaze = '';
  let cursor: { x: number; y: number } | null = null;
  const onMove = (e: PointerEvent) => {
    cursor = { x: e.clientX, y: e.clientY };
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  let last = performance.now();
  const frame = (at: number) => {
    const dt = Math.min((at - last) / 1000, 0.05);
    last = at;
    const W = root.clientWidth;
    const H = root.clientHeight;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (Number.isNaN(x)) {
      x = fx * W;
      y = fy * H;
    }
    const rect = root.getBoundingClientRect();
    const inside =
      cursor !== null &&
      cursor.x >= rect.left &&
      cursor.x <= rect.right &&
      cursor.y >= rect.top &&
      cursor.y <= rect.bottom;
    const target = inside && cursor ? { x: cursor.x - rect.left, y: cursor.y - rect.top } : null;

    let walking = false;
    if (target) {
      const dx = target.x - (x + w / 2);
      const dy = target.y - (y + h / 2);
      const dist = Math.hypot(dx, dy);
      if (dist > (moving ? WATCH_STOP : WATCH_START)) {
        const step = Math.min(WATCH_SPEED * dt, dist - WATCH_STOP);
        const nx = Math.min(Math.max(x + (dx / dist) * step, PAD), Math.max(PAD, W - PAD - w));
        const ny = Math.min(Math.max(y + (dy / dist) * step, TOP), Math.max(TOP, H - BOTTOM - h));
        walking = Math.hypot(nx - x, ny - y) > 0.01;
        if (Math.abs(dx) > 1) facing = dx > 0 ? 1 : -1;
        x = nx;
        y = ny;
      }
    }
    const clear = avoidTrunks(x, y, w, h, syncTrees(root), WATCH_SPEED * 0.6 * dt);
    x = Math.min(Math.max(clear.x, PAD), Math.max(PAD, W - PAD - w));
    y = clear.y;
    el.style.zIndex = String(Math.round(y + h));
    if (walking !== moving) {
      moving = walking;
      el.toggleAttribute('data-moving', moving);
    }

    if (target && !moving) {
      const ex = x + w * 0.47;
      const ey = y + h * 0.3;
      const d = Math.hypot(target.x - ex, target.y - ey) || 1;
      const ux = (target.x - ex) / d;
      const uy = (target.y - ey) / d;
      const shift = `${Math.abs(ux) > 0.3 ? Math.sign(ux) : 0} ${uy > 0.25 ? 1 : 0}`;
      if (shift !== gaze) {
        gaze = shift;
        pupils.forEach((p) => p.setAttribute('transform', `translate(${shift})`));
      }
    }

    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scaleX(${moving ? facing : 1})`;
  };

  frame(last);
  let raf = 0;
  if (animate) {
    raf = requestAnimationFrame(function loop(at) {
      frame(at);
      raf = requestAnimationFrame(loop);
    });
  }
  return {
    stop: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    },
    save: () => {
      const W = root.clientWidth;
      const H = root.clientHeight;
      if (!W || !H || Number.isNaN(x)) return;
      try {
        localStorage.setItem(WATCHER_KEY, JSON.stringify({ x: x / W, y: y / H }));
      } catch {}
    },
  };
}

// Resumes the animation clock from where the previous page load stopped, so a refresh keeps every animal in place.
function useSceneClock() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let saved = 0;
    try {
      saved = Number(localStorage.getItem(CLOCK_KEY)) || 0;
    } catch {}
    const start = performance.now();
    const elapsed = () => saved + (performance.now() - start) / 1000;
    const save = () => {
      watcher.save();
      try {
        localStorage.setItem(CLOCK_KEY, String(elapsed()));
      } catch {}
    };
    el.style.setProperty('--t', `${saved}s`);
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stop = startWanderers(el, elapsed, animate);
    const watcher = startWatcher(el, animate);
    el.dataset.ready = '';
    const onHide = () => document.visibilityState === 'hidden' && save();
    const id = setInterval(save, 1000);
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      save();
      stop();
      watcher.stop();
      clearInterval(id);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);
  return ref;
}

export function PixelScene() {
  const clock = useSceneClock();
  return (
    <div
      className="pointer-events-none absolute inset-0 isolate overflow-hidden"
      aria-hidden="true"
    >
      <GrassField />
      <div className="absolute inset-0 [--tree-top:42%] max-[600px]:[--tree-top:68%]">
        {FLOWERS.map(({ left, top, color, px }) => (
          <div key={`${left}-${top}`} className="absolute" style={{ left, top }}>
            <Sprite rows={FLOWER} palette={{ p: color, y: '#ffd60a' }} px={px} />
          </div>
        ))}

        {TREES.map(([left, top, px, className]) => (
          <div
            key={`${left}-${top}`}
            data-tree
            className={`absolute -translate-x-1/2 origin-top max-[600px]:scale-[0.55] ${className}`}
            style={{ left, top }}
          >
            <Sprite rows={TREE} palette={TREE_COLORS} px={px} />
          </div>
        ))}

        <div
          ref={clock}
          className="absolute inset-0 opacity-0 transition-opacity duration-300 data-[ready]:opacity-100 [&_*]:[animation-delay:calc(var(--t,0s)*-1)]"
        >
          <div
            data-actor="watcher"
            className="group absolute top-0 left-0 will-change-transform [&:not([data-moving])_*]:[animation-play-state:paused]"
          >
            <div className="group-data-[moving]:hidden">
              <SittingCat px={5} />
            </div>
            <div className="hidden group-data-[moving]:block">
              <div className="animate-bob">
                <Walker frames={RUNNING_CAT} palette={CREAM} px={4} seconds={0.25} />
              </div>
            </div>
          </div>

          <div data-actor="ball" className="absolute top-0 left-0 will-change-transform">
            <Sprite rows={BALL} palette={BALL_COLORS} px={5} />
          </div>
          <div
            data-actor="chicken"
            className="absolute top-0 left-0 origin-bottom will-change-transform [&:not([data-moving])_*]:[animation-play-state:paused]"
          >
            <div className="animate-bob">
              <Walker frames={CHICKEN} palette={CHICKEN_COLORS} px={5} seconds={0.3} />
            </div>
          </div>

          <div className="absolute top-[48%] left-[4%]">
            <div className="origin-bottom animate-breathe">
              <Sprite rows={SLEEPING_CAT} palette={TABBY} px={5} />
            </div>
            <span className="absolute -top-4 left-1 animate-zzz font-mono text-lg font-bold text-ink-soft">
              z
            </span>
            <span
              className="absolute -top-8 left-8 animate-zzz font-mono text-base font-bold text-ink-soft"
              style={{ animationDelay: 'calc(var(--t, 0s) * -1 + 1.2s)' }}
            >
              z
            </span>
          </div>

          <div
            data-actor="cat"
            className="absolute top-0 left-0 will-change-transform [&:not([data-moving])_*]:[animation-play-state:paused]"
          >
            <div className="animate-bob">
              <Walker frames={RUNNING_CAT} palette={GRAY} px={4} seconds={0.25} />
            </div>
          </div>
          <div
            data-actor="pigeon"
            className="absolute top-0 left-0 will-change-transform [&:not([data-moving])_*]:[animation-play-state:paused]"
          >
            <Walker frames={PIGEON} palette={PIGEON_COLORS} px={6} seconds={0.2} />
          </div>

          <div
            className="absolute left-[88%] -ml-[48px] animate-orbit-z"
            style={{ ...loop(6), top: 'calc(var(--tree-top) + 170px)' }}
          >
            <div className="animate-orbit-y" style={loop(6)}>
              <div className="animate-orbit-x" style={loop(3)}>
                <div className="animate-flip" style={loop(6)}>
                  <div className="animate-bob">
                    <Walker frames={RUNNING_CAT} palette={BLACK} px={4} seconds={0.25} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className="absolute left-[88%] -ml-[21px] animate-orbit-z"
            style={{ ...ahead(6, 0.9), top: 'calc(var(--tree-top) + 194px)' }}
          >
            <div className="animate-orbit-y" style={ahead(6, 0.9)}>
              <div className="animate-orbit-x" style={ahead(3, 0.9)}>
                <div className="animate-flip" style={ahead(6, 0.9)}>
                  <div className="animate-bob">
                    <Walker frames={MOUSE} palette={MOUSE_COLORS} px={3} seconds={0.15} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div data-tree="main" className="absolute top-(--tree-top) left-[88%] -translate-x-1/2">
          <Sprite rows={TREE} palette={TREE_COLORS} px={18} />
        </div>
      </div>
    </div>
  );
}
