'use client';

import { useEffect, useRef } from 'react';
import { BALL, BALL_COLORS, RUNNING_CAT, SLEEPING_CAT, Sprite, TABBY, Walker } from './pixel-scene';

const SITTING_CAT = [
  '......o...o...',
  '.....obo.obo..',
  '.....obbbbbo..',
  '.....bebbebo..',
  '.....bbbpbbo..',
  '..ooobbwwwbo..',
  '.obbbbbwwwbo..',
  'dbbbbbbwwbbo..',
  'dbbbbbbbbbbo..',
  '.dbbbbbbbbwwo.',
  '..ooooooooooo.',
];

const PX = 2;
const CAT_W = 24 * PX;
const BALL_W = 3 * PX;
const GRAVITY = 900;
const WALK_SPEED = 70;
const RUN_SPEED = 190;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

// A tiny cat that patrols the bottom edge of the header and bats a ball around.
export function HeaderCat() {
  const root = useRef<HTMLDivElement>(null);
  const cat = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLDivElement>(null);
  const walk = useRef<HTMLDivElement>(null);
  const sit = useRef<HTMLDivElement>(null);
  const lie = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = root.current;
    const catEl = cat.current;
    const bodyEl = body.current;
    const ballEl = ball.current;
    const walkEl = walk.current;
    const sitEl = sit.current;
    const lieEl = lie.current;
    if (!container || !catEl || !bodyEl || !ballEl || !walkEl || !sitEl || !lieEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = window.matchMedia('(min-width: 901px)');
    if (reduced) {
      container.style.opacity = '1';
      return;
    }

    const s = {
      width: container.clientWidth,
      cx: 40,
      cy: 0,
      cvy: 0,
      dir: 1,
      pose: 'sit' as 'walk' | 'sit' | 'lie',
      rest: 1,
      chase: 12,
      bx: 240,
      by: 0,
      bvx: 0,
      bvy: 0,
    };
    const KEY = 'header-cat';
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (saved && typeof saved.cx === 'number' && typeof saved.bx === 'number') {
        s.cx = Math.min(Math.max(saved.cx, 0), Math.max(0, s.width - CAT_W));
        s.bx = Math.min(Math.max(saved.bx, 0), Math.max(0, s.width - BALL_W));
        s.dir = saved.dir === -1 ? -1 : 1;
      }
    } catch {}
    const save = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify({ cx: s.cx, bx: s.bx, dir: s.dir }));
      } catch {}
    };
    const saveTimer = window.setInterval(save, 1000);
    catEl.style.transform = `translate3d(${s.cx}px, 0, 0)`;
    bodyEl.style.transform = `scaleX(${s.dir})`;
    ballEl.style.transform = `translate3d(${s.bx}px, 0, 0)`;
    container.style.opacity = '1';
    window.addEventListener('pagehide', save);

    const poses = { walk: walkEl, sit: sitEl, lie: lieEl };
    let raf = 0;
    let last = 0;

    const kick = () => {
      s.bvx = s.dir * rand(160, 340);
      s.bvy = rand(110, 190);
      const roll = Math.random();
      if (roll < 0.3) {
        s.pose = 'sit';
        s.rest = rand(2, 5);
      } else if (roll < 0.55) s.cvy = 170;
    };

    const frame = (at: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((at - last) / 1000, 0.05);
      last = at;
      s.width = container.clientWidth;

      s.bvy -= GRAVITY * dt;
      s.by += s.bvy * dt;
      s.bx += s.bvx * dt;
      if (s.by <= 0) {
        s.by = 0;
        s.bvy = s.bvy < -60 ? -s.bvy * 0.55 : 0;
        s.bvx *= 1 - Math.min(1, 1.6 * dt);
      }
      if (s.bx < 0 || s.bx > s.width - BALL_W) {
        s.bx = Math.min(Math.max(s.bx, 0), s.width - BALL_W);
        s.bvx *= -0.8;
      }

      const grounded = s.cy <= 0 && s.cvy <= 0;
      if (!grounded) {
        s.cvy -= GRAVITY * dt;
        s.cy = Math.max(0, s.cy + s.cvy * dt);
        if (s.cy === 0) s.cvy = 0;
      }

      let moving = false;
      const toBall = s.bx + BALL_W / 2 - (s.cx + CAT_W / 2);
      // Only turn around when the ball is clearly on the other side, so the cat never jitters in place.
      if (s.pose !== 'lie' && Math.abs(toBall) > 14) s.dir = toBall >= 0 ? 1 : -1;

      if (s.pose !== 'walk') {
        s.rest -= dt;
        if (s.rest <= 0) {
          if (s.pose === 'sit' && Math.random() < 0.35) {
            s.pose = 'lie';
            s.rest = rand(4, 8);
          } else {
            s.pose = 'walk';
            s.chase = rand(8, 18);
          }
        }
      } else {
        s.chase -= dt;
        const nose = s.cx + (s.dir > 0 ? CAT_W - 2 : 2);
        const dx = s.bx + BALL_W / 2 - nose;
        if (Math.abs(dx) < 6 && s.by < 8) kick();
        else if (s.chase <= 0 && grounded && Math.abs(toBall) > 60) {
          s.pose = 'sit';
          s.rest = rand(3, 7);
        } else {
          const speed = Math.abs(dx) > 150 ? RUN_SPEED : WALK_SPEED;
          s.cx = Math.min(Math.max(s.cx + s.dir * speed * dt, 0), s.width - CAT_W);
          moving = true;
          if (grounded && Math.random() < 0.25 * dt) s.cvy = 170;
        }
      }

      for (const [name, el] of Object.entries(poses)) {
        el.style.display = name === s.pose ? '' : 'none';
      }
      catEl.style.transform = `translate3d(${s.cx}px, ${-s.cy}px, 0)`;
      bodyEl.style.transform = `scaleX(${s.dir}) rotate(${s.cy > 0 ? -12 * Math.sign(s.cvy || 1) * s.dir : 0}deg)`;
      if (moving || !grounded) bodyEl.setAttribute('data-moving', '');
      else bodyEl.removeAttribute('data-moving');
      ballEl.style.transform = `translate3d(${s.bx}px, ${-s.by}px, 0) rotate(${s.bx * 4}deg)`;
    };

    const start = () => {
      if (raf || !desktop.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onChange = () => (desktop.matches ? start() : stop());
    desktop.addEventListener('change', onChange);
    start();
    return () => {
      desktop.removeEventListener('change', onChange);
      window.clearInterval(saveTimer);
      window.removeEventListener('pagehide', save);
      stop();
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 opacity-0 max-[900px]:hidden"
    >
      <div ref={ball} className="absolute bottom-0 left-0 will-change-transform">
        <Sprite rows={BALL} palette={BALL_COLORS} px={PX} />
      </div>
      <div ref={cat} className="absolute bottom-0 left-0 will-change-transform">
        <div
          ref={body}
          className="origin-center [&:not([data-moving])_*]:[animation-play-state:paused]"
        >
          <div ref={walk} style={{ display: 'none' }}>
            <Walker frames={RUNNING_CAT} palette={TABBY} px={PX} />
          </div>
          <div ref={sit} className="flex justify-center">
            <Sprite rows={SITTING_CAT} palette={TABBY} px={PX} />
          </div>
          <div ref={lie} className="flex justify-center" style={{ display: 'none' }}>
            <Sprite rows={SLEEPING_CAT} palette={TABBY} px={PX} />
          </div>
        </div>
      </div>
    </div>
  );
}
