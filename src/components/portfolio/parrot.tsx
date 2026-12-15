'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ParrotGroup } from '@/lib/parrot-lines';
import { PixelArt } from './pixel-art';

export type ParrotLines = Record<ParrotGroup, string[]>;

const STORAGE_KEY = 'parrot-dismissed';
const PERCH_EVENT = 'parrot-perch-change';
const LEAVE_TALK_MS = 1800;
const LEAVE_FLY_MS = 1600;
const RETURN_EVENT = 'parrot-return';
const PERCH_INSET = 40;
const PERCH_LIFT = 12;

function subscribe(onChange: () => void) {
  window.addEventListener(PERCH_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(PERCH_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

const getPerched = () => localStorage.getItem(STORAGE_KEY) === '1';

function setPerched(value: boolean) {
  if (value) localStorage.setItem(STORAGE_KEY, '1');
  else localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(PERCH_EVENT));
}

const usePerched = () => useSyncExternalStore(subscribe, getPerched, () => false);
const PX = 4;
const COOLDOWN_MS = 6000;
const IDLE_MS = 800;
const SPEAK_MS = 4200;
const CHAT_MS = 7000;
const SETTLE_MS = 350;
const GLIDE_MS = 1600;
const HEIGHTS = [8, 52, 24, 68];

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
  return options[Math.floor(Math.random() * options.length)] ?? pool[0] ?? '';
}

export function Parrot({ lines }: { lines: ParrotLines }) {
  const [enabled, setEnabled] = useState(false);
  const [flying, setFlying] = useState(false);
  const [frame, setFrame] = useState(0);
  const [slot, setSlot] = useState(0);
  const [facingRight, setFacingRight] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const [exiting, setExiting] = useState(false);
  const [perchTarget, setPerchTarget] = useState<{ left: number; bottom: number } | null>(null);
  const [returnFrom, setReturnFrom] = useState<{ left: number; bottom: number } | null>(null);
  const leaving = useRef(false);
  const perched = usePerched();
  const last = useRef({ line: '', time: 0, section: '' });
  const linesRef = useRef(lines);

  useEffect(() => {
    linesRef.current = lines;
  }, [lines]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const raf = requestAnimationFrame(() => setEnabled(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const active = enabled && !perched;

  useEffect(() => {
    if (!active) return;
    let stopTimer: number | undefined;
    let idleTimer: number | undefined;
    let hideTimer: number | undefined;
    let settleTimer: number | undefined;
    let section = currentSection();
    let slotValue = 0;

    const speak = () => {
      if (leaving.current) return;
      const now = Date.now();
      if (now - last.current.time < COOLDOWN_MS) return;
      const pool = linesRef.current;
      const rare = Math.random() < 0.2;
      const text = pick(
        rare ? pool.rare : (pool[section as ParrotGroup] ?? pool.hero),
        last.current.line,
      );
      if (!text) return;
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
      if (leaving.current) return;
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
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setFrame((f) => 1 - f), flying || exiting ? 120 : 420);
    return () => window.clearInterval(id);
  }, [active, flying, exiting]);

  useEffect(() => {
    const onReturn = (event: Event) => {
      const from = (event as CustomEvent<{ left: number; bottom: number }>).detail;
      setReturnFrom(from);
      setFacingRight(from.left < (slot % 2 === 0 ? window.innerWidth - 96 : 12));
      setFlying(true);
      window.setTimeout(() => setFlying(false), LEAVE_FLY_MS);
    };
    window.addEventListener(RETURN_EVENT, onReturn);
    return () => window.removeEventListener(RETURN_EVENT, onReturn);
  }, [slot]);

  useEffect(() => {
    if (!returnFrom || !active) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setReturnFrom(null));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [returnFrom, active]);

  if (!active) return null;

  const leave = () => {
    if (leaving.current) return;
    leaving.current = true;
    setLine(pick(linesRef.current.leave, ''));
    window.setTimeout(() => {
      // Near the footer, fly straight to the perch instead of leaving the screen.
      const anchor = document.getElementById('parrot-perch')?.getBoundingClientRect();
      const visible = anchor && anchor.bottom > 0 && anchor.top < window.innerHeight;
      const target = visible
        ? {
            left: anchor.right - PERCH_INSET - 16 * PX,
            bottom: window.innerHeight - anchor.bottom + PERCH_LIFT,
          }
        : null;
      setFacingRight(target ? target.left > (onRight ? window.innerWidth - 96 : 12) : true);
      setPerchTarget(target);
      setExiting(true);
    }, LEAVE_TALK_MS);
    window.setTimeout(() => {
      setPerched(true);
      leaving.current = false;
      setExiting(false);
      setPerchTarget(null);
      setLine(null);
    }, LEAVE_TALK_MS + LEAVE_FLY_MS);
  };

  const onRight = slot % 2 === 0;
  const style: React.CSSProperties = {
    left: returnFrom
      ? `${returnFrom.left}px`
      : exiting && perchTarget
        ? `${perchTarget.left}px`
        : onRight
          ? 'calc(100% - 96px)'
          : '12px',
    bottom: returnFrom
      ? `${returnFrom.bottom}px`
      : exiting
        ? perchTarget
          ? `${perchTarget.bottom}px`
          : '-15%'
        : `${HEIGHTS[slot]}%`,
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
          onClick={leave}
        >
          <PixelArt rows={FRAMES[frame]} palette={PALETTE} px={PX} />
        </button>
      </div>
    </div>
  );
}

const BRANCH_COLS = 34;

const BRANCH_PALETTE: Record<string, string> = {
  S: '#8a6238',
  s: '#5a3d1f',
  G: '#3f8f46',
  H: '#6cc24a',
};

const BRANCH = (() => {
  const grid = Array.from({ length: 4 }, () => Array<string>(BRANCH_COLS).fill('.'));
  for (let x = 0; x < BRANCH_COLS; x++) {
    if (x >= 1 && x <= BRANCH_COLS - 2) grid[1][x] = 'S';
    grid[2][x] = 'S';
    if (x >= 2 && x <= BRANCH_COLS - 3) grid[3][x] = 's';
  }
  [2, 3, 7, 24, 25, 29].forEach((x) => (grid[0][x] = x % 2 ? 'G' : 'H'));
  return grid.map((row) => row.join(''));
})();

const SEEDS = ['..Y.Y..', '.YkYkY.', 'kYkYkYk'];
const SEED_PALETTE: Record<string, string> = { Y: '#e8c25a', k: '#8a5a24' };
const EAT_QUIET_MS = 10000;

// A perch in the footer where the parrot waits after being dismissed; clicking it brings the parrot back.
export function ParrotPerch({ lines }: { lines: string[] }) {
  const perched = usePerched();
  const ref = useRef<HTMLButtonElement>(null);
  const [line, setLine] = useState<string | null>(null);
  const [eating, setEating] = useState(false);
  const lastEat = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!perched || !el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let hideTimer: number | undefined;
    let speakTimer: number | undefined;
    let eatTimer: number | undefined;
    let endEatTimer: number | undefined;
    let isEating = false;

    const stopEating = () => {
      window.clearTimeout(eatTimer);
      window.clearTimeout(endEatTimer);
      if (isEating) lastEat.current = Date.now();
      isEating = false;
      setEating(false);
    };
    const scheduleEat = (minDelay: number) => {
      if (reduced) return;
      eatTimer = window.setTimeout(
        () => {
          isEating = true;
          setEating(true);
          endEatTimer = window.setTimeout(
            () => {
              stopEating();
              scheduleEat(EAT_QUIET_MS);
            },
            2500 + Math.random() * 2500,
          );
        },
        minDelay + Math.random() * 10000,
      );
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(hideTimer);
        window.clearTimeout(speakTimer);
        stopEating();
        if (!entry.isIntersecting) return setLine(null);
        // Keep a quiet gap around the phrase: no eating shortly before or after it.
        const wait = Math.max(0, lastEat.current + EAT_QUIET_MS - Date.now());
        speakTimer = window.setTimeout(() => {
          setLine(pick(lines, '') || null);
          hideTimer = window.setTimeout(() => setLine(null), SPEAK_MS);
          scheduleEat(SPEAK_MS + EAT_QUIET_MS);
        }, wait);
      },
      { threshold: 0.9 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(hideTimer);
      window.clearTimeout(speakTimer);
      stopEating();
    };
  }, [perched, lines]);

  return (
    <div id="parrot-perch" className="absolute right-[10%] bottom-full max-[600px]:right-4">
      {perched && (
        <>
          {line && (
            <div
              aria-hidden="true"
              className="absolute right-0 bottom-full mb-1 w-max max-w-[190px] rounded-xl bg-white px-3 py-2 text-[13px] leading-snug font-semibold text-black shadow-lg"
            >
              {line}
            </div>
          )}
          <button
            ref={ref}
            type="button"
            aria-label="Bring the parrot back"
            className="relative block cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              window.dispatchEvent(
                new CustomEvent(RETURN_EVENT, {
                  detail: {
                    left: rect.right - PERCH_INSET - 16 * PX,
                    bottom: window.innerHeight - rect.bottom + PERCH_LIFT,
                  },
                }),
              );
              setPerched(false);
            }}
          >
            <PixelArt
              rows={FRAMES[1]}
              palette={PALETTE}
              px={PX}
              className={`relative z-10 mr-10 -mb-1 ml-auto block origin-bottom ${eating ? 'animate-peck' : ''}`}
            />
            <PixelArt
              rows={SEEDS}
              palette={SEED_PALETTE}
              px={3}
              className="absolute bottom-3 left-6 z-20 block"
            />
            <PixelArt rows={BRANCH} palette={BRANCH_PALETTE} px={PX} className="block" />
          </button>
        </>
      )}
    </div>
  );
}
