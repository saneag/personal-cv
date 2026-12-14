'use client';

import { useEffect, useRef, useState } from 'react';
import { PixelArt } from './pixel-art';

const STORAGE_KEY = 'parrot-dismissed';
const PX = 4;
const COOLDOWN_MS = 6000;
const IDLE_MS = 800;
const SPEAK_MS = 4200;
const CHAT_MS = 7000;
const SETTLE_MS = 350;
const GLIDE_MS = 1600;
const HEIGHTS = [8, 52, 24, 68];

const LINES: Record<string, string[]> = {
  hero: ['Squawk! Hire him!', 'Pretty developer! Pretty developer!'],
  experience: [
    'Five years of shipping real products!',
    'Works on my machine!',
    'React! React! Also TypeScript!',
  ],
  projects: ['Ship it! Ship it!', 'Squawk! Nice commit history!'],
  contact: ['Send email! Alex wants an interview!', 'Shh, the sloth is typing...'],
  footer: ['Is that all? Squawk.', 'Thanks for scrolling! Squawk!'],
};

const RARE = ['Still here? Impressive.', 'Psst... the sloth is the real senior engineer.'];

const PALETTE: Record<string, string> = {
  R: '#e23b3b',
  W: '#f4f0e6',
  b: '#161616',
  O: '#f0993f',
  B: '#2f6fe0',
  Y: '#f6c344',
};

const BODY = [
  '......RRRR......',
  '.....RRRRRR.....',
  '....RRWWWRRR....',
  '...ORWWbWRRR....',
  '..OOORWWWRRR....',
  '..OOO.RRRRRR....',
  '....RRRRRRRRR...',
  '...RRRRRRRRRRR..',
  '...RRRYYYRRRRR..',
  '.....RRRRRRBB...',
  '......RRRRBBB...',
  '.........BBBB...',
  '.........YYY....',
];

const WING_UP = [
  { y: 0, x: 10, rows: ['.BB.', 'BBB.'] },
  { y: 2, x: 10, rows: ['.BBB', 'BBBY', 'BBY.', 'BY..'] },
];
const WING_DOWN = [{ y: 8, x: 8, rows: ['.BBBBBBB', '..BBBBYY', '...BBBYY', '....BBY.'] }];

function withWing(wings: typeof WING_UP) {
  const rows = BODY.map((r) => r.padEnd(16, '.'));
  for (const { y, x, rows: patch } of wings) {
    patch.forEach((line, i) => {
      const target = rows[y + i] ?? '';
      let next = target;
      [...line].forEach((ch, j) => {
        if (ch !== '.') next = next.slice(0, x + j) + ch + next.slice(x + j + 1);
      });
      rows[y + i] = next;
    });
  }
  return rows;
}

const FRAMES = [withWing(WING_UP), withWing(WING_DOWN)];

function currentSection() {
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8)
    return 'footer';
  const sections = [...document.querySelectorAll<HTMLElement>('#main > *')];
  let index = 0;
  sections.forEach((el, i) => {
    if (el.getBoundingClientRect().top <= window.innerHeight * 0.4) index = i;
  });
  return sections[index]?.id || 'hero';
}

function pick(pool: string[], last: string) {
  const options = pool.filter((line) => line !== last);
  return options[Math.floor(Math.random() * options.length)] ?? pool[0];
}

export function Parrot() {
  const [enabled, setEnabled] = useState(false);
  const [flying, setFlying] = useState(false);
  const [frame, setFrame] = useState(0);
  const [slot, setSlot] = useState(0);
  const [facingRight, setFacingRight] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const last = useRef({ line: '', time: 0, section: '' });

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || localStorage.getItem(STORAGE_KEY)) return;
    const raf = requestAnimationFrame(() => setEnabled(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let stopTimer: number | undefined;
    let idleTimer: number | undefined;
    let hideTimer: number | undefined;
    let settleTimer: number | undefined;
    let section = currentSection();
    let slotValue = 0;

    const speak = () => {
      const now = Date.now();
      if (now - last.current.time < COOLDOWN_MS) return;
      const rare = Math.random() < 0.2;
      const text = pick(rare ? RARE : (LINES[section] ?? LINES.hero), last.current.line);
      last.current = { line: text, time: now, section };
      setLine(text);
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setLine(null), SPEAK_MS);
    };

    const moveToNextSpot = () => {
      slotValue = (slotValue + 1) % 4;
      setFacingRight(slotValue % 2 === 0);
      setSlot(slotValue);
    };

    const onScroll = () => {
      setFlying(true);
      window.clearTimeout(stopTimer);
      window.clearTimeout(idleTimer);
      window.clearTimeout(settleTimer);
      // Move only once scrolling settles, so fast scrolling gives one smooth glide instead of jumps.
      settleTimer = window.setTimeout(() => {
        const next = currentSection();
        if (next === section) return;
        section = next;
        moveToNextSpot();
        window.clearTimeout(stopTimer);
        stopTimer = window.setTimeout(() => setFlying(false), GLIDE_MS);
      }, SETTLE_MS);
      stopTimer = window.setTimeout(() => setFlying(false), SETTLE_MS + 100);
      idleTimer = window.setTimeout(speak, IDLE_MS + GLIDE_MS / 2);
    };

    const chatTimer = window.setInterval(speak, CHAT_MS);
    const firstTimer = window.setTimeout(speak, 1500);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(settleTimer);
      window.clearInterval(chatTimer);
      window.clearTimeout(firstTimer);
      window.clearTimeout(stopTimer);
      window.clearTimeout(idleTimer);
      window.clearTimeout(hideTimer);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => setFrame((f) => 1 - f), flying ? 120 : 420);
    return () => window.clearInterval(id);
  }, [enabled, flying]);

  if (!enabled) return null;

  const onRight = slot % 2 === 0;
  const style: React.CSSProperties = {
    left: onRight ? 'calc(100% - 96px)' : '12px',
    bottom: `${HEIGHTS[slot]}%`,
    transition: 'left 1.6s cubic-bezier(0.4, 0, 0.2, 1), bottom 1.6s cubic-bezier(0.4, 0, 0.2, 1)',
  };

  return (
    <div className="pointer-events-none fixed z-40 max-[600px]:scale-75" style={style}>
      {line && (
        <div
          aria-hidden="true"
          className={`absolute bottom-full mb-1 w-max max-w-[190px] rounded-xl bg-white px-3 py-2 text-[13px] leading-snug font-semibold text-black shadow-lg ${
            onRight ? 'right-0' : 'left-0'
          }`}
        >
          {line}
        </div>
      )}
      <div className="animate-hover">
        <button
          type="button"
          aria-label="Dismiss parrot"
          className="pointer-events-auto block cursor-pointer"
          style={{ transform: facingRight ? 'scaleX(-1)' : undefined }}
          onClick={() => {
            localStorage.setItem(STORAGE_KEY, '1');
            setEnabled(false);
          }}
        >
          <PixelArt rows={FRAMES[frame]} palette={PALETTE} px={PX} />
        </button>
      </div>
    </div>
  );
}
