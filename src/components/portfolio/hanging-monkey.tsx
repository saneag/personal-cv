import { PixelArt } from './pixel-art';

const MONKEY_PALETTE: Record<string, string> = {
  B: '#7a4a24',
  L: '#e8c79c',
  D: '#3b2314',
  E: '#111111',
  Y: '#f6c344',
  y: '#a87c1a',
};

// The raised arm ends in a wide fist (rows 0-1) that wraps around the liana.
const MONKEY_BODY = [
  '...........BBBBB....',
  '...........BBBBB....',
  '...........BB.......',
  '....BBBBBB.BB.......',
  '.BBBBBBBBBB.BB......',
  '.BLBBBBBBLB.BB......',
  '..BLLLLLLB.BB.......',
  '..BLELLELB.BB.......',
  '..BLLLLLLB.BB.......',
  '..BLLDDLLB.BB.......',
  '...BBBBBB..BB.......',
  '..BBBBBBBBBBB.......',
  '..BBBBLLLBBBB.......',
  '..BBBLLLLBB.........',
  'B.BBBLLLLBBB........',
  'B..BB....BB.........',
  'BB.BB....BB.........',
  '..BBB...BBB.........',
];

const BANANA_ARM = [
  { y: 7, x: 0, rows: ['....y'] },
  { y: 8, x: 0, rows: ['...yY'] },
  { y: 9, x: 0, rows: ['..yYY'] },
  { y: 10, x: 0, rows: ['.yYYB'] },
  { y: 11, x: 0, rows: ['DYYBB'] },
  { y: 12, x: 4, rows: ['BB'] },
];

// Widened on the left so the free arm can hold a banana; the old left arm stub is removed.
const MONKEY = (() => {
  const grid = MONKEY_BODY.map((row, y) =>
    [...('....' + row)].map((ch, x) => (x === 4 && y >= 14 ? '.' : ch)),
  );
  for (const { y, x, rows } of BANANA_ARM) {
    [...rows[0]].forEach((ch, i) => {
      if (ch !== '.') grid[y][x + i] = ch;
    });
  }
  return grid.map((row) => row.join(''));
})();

const LIANA_PALETTE: Record<string, string> = {
  S: '#5a6b2c',
  G: '#3f8f46',
  H: '#6cc24a',
};

const LIANA_COLS = 34;
const SAG = 6;

// Stem anchored at both ends on the tile edge, sagging in the middle, with alternating leaves.
const LIANA = (() => {
  const grid = Array.from({ length: SAG + 4 }, () => Array<string>(LIANA_COLS).fill('.'));
  for (let x = 0; x < LIANA_COLS; x++) {
    const r = Math.round(SAG * Math.sin((Math.PI * x) / (LIANA_COLS - 1)));
    grid[r + 1][x] = 'S';
    grid[r + 2][x] = 'S';
    if (x % 7 === 3) grid[r + 3][x] = 'G';
    if (x % 7 === 6) grid[r][x] = 'H';
  }
  return grid.map((row) => row.join(''));
})();

const PX = 4;
const MONKEY_LEFT = Math.round((LIANA_COLS / 2 - 17.5) * PX);
const MONKEY_TOP = (SAG + 1) * PX;

export function HangingMonkey({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 ${className ?? ''}`}
      style={{ width: LIANA_COLS * PX, height: MONKEY_TOP + MONKEY.length * PX }}
    >
      <PixelArt rows={LIANA} palette={LIANA_PALETTE} px={PX} className="absolute top-0 left-0" />
      <PixelArt
        rows={MONKEY}
        palette={MONKEY_PALETTE}
        px={PX}
        className="absolute animate-swing motion-reduce:animate-none"
        style={{ left: MONKEY_LEFT, top: MONKEY_TOP, transformOrigin: `${17.5 * PX}px ${PX}px` }}
      />
    </div>
  );
}
