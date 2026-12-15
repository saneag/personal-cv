'use client';

import { useEffect, useRef } from 'react';
import { BALL, BALL_COLORS, RUNNING_CAT, Sprite, TABBY, Walker } from './pixel-scene';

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

  useEffect(() => {
    const container = root.current;
    const catEl = cat.current;
    const bodyEl = body.current;
    const ballEl = ball.current;
    if (!container || !catEl || !bodyEl || !ballEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = window.matchMedia('(min-width: 901px)');
    if (reduced) return;

    const s = {
      width: container.clientWidth,
      cx: 40,
      cy: 0,
      cvy: 0,
      dir: 1,
      rest: 1,
      bx: 240,
      by: 0,
      bvx: 0,
      bvy: 0,
    };
    let raf = 0;
    let last = 0;

    const kick = () => {
      s.bvx = s.dir * rand(160, 340);
      s.bvy = rand(110, 190);
      const roll = Math.random();
      if (roll < 0.35) s.rest = rand(0.8, 2.2);
      else if (roll < 0.6) s.cvy = 170;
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
      let speed = 0;
      if (s.rest > 0) {
        s.rest -= dt;
        s.dir = s.bx + BALL_W / 2 >= s.cx + CAT_W / 2 ? 1 : -1;
      } else {
        const nose = s.cx + (s.dir > 0 ? CAT_W - 2 : 2);
        const dx = s.bx + BALL_W / 2 - nose;
        s.dir = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) < 6 && s.by < 8) kick();
        else {
          speed = Math.abs(dx) > 150 ? RUN_SPEED : WALK_SPEED;
          s.cx = Math.min(Math.max(s.cx + s.dir * speed * dt, 0), s.width - CAT_W);
          moving = true;
          if (grounded && Math.random() < 0.25 * dt) s.cvy = 170;
        }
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
      stop();
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 max-[900px]:hidden"
    >
      <div ref={ball} className="absolute bottom-0 left-0 will-change-transform">
        <Sprite rows={BALL} palette={BALL_COLORS} px={PX} />
      </div>
      <div ref={cat} className="absolute bottom-0 left-0 will-change-transform">
        <div
          ref={body}
          className="origin-center [&:not([data-moving])_*]:[animation-play-state:paused]"
        >
          <Walker frames={RUNNING_CAT} palette={TABBY} px={PX} />
        </div>
      </div>
    </div>
  );
}
