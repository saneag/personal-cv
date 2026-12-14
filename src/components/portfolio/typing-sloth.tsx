import { PixelArt } from './pixel-art';

const PALETTE: Record<string, string> = {
  B: '#9a7650',
  b: '#4f3a26',
  C: '#ead9b5',
  M: '#5a4330',
  N: '#2a1c12',
  E: '#141414',
  w: '#ffffff',
  H: '#c9a57c',
  K: '#34343c',
  k: '#a8a8b6',
};

const head = (inner: string) => `....b${inner}b....`;
const keyRow = (keys: string) => `.K${keys}K.`;
const keyboardEdge = '.KKKKKKKKKKKKKKKKKKKKKKKKKK.';

const BASE = [
  '..........bbbbbbbb..........',
  '........bBBBBBBBBBBb........',
  '......bBBBBBBBBBBBBBBb......',
  head('BBBBBBBBBBBBBBBBBB'),
  head('BBCCCCCCCCCCCCCCBB'),
  head('BCMMMMCCCCCCMMMMCB'),
  head('BCMwEMCCCCCCMEwMCB'),
  head('BCMMMMCCCCCCMMMMCB'),
  head('BBCCCCCCNNCCCCCCBB'),
  head('BBCCCCbCCCCbCCCCBB'),
  head('BBCCCCCbbbbCCCCCBB'),
  '.....bBBBBBBBBBBBBBBBBb.....',
  '....bBBBBBBBBBBBBBBBBBBb....',
  '...bBBBBBBBBBBBBBBBBBBBBb...',
  '...bBBBBBBBBBBBBBBBBBBBBb...',
  '...bBBBBBBBBBBBBBBBBBBBBb...',
  keyboardEdge,
  keyRow('kkKkkKkkkkkkkkkkkkKkkKkk'),
  keyboardEdge,
  keyRow('KkkKkkKkkKkkKkkKkkKkkKkk'),
  keyboardEdge,
  keyRow('kkKkkKkkKkkKkkKkkKkkKkkK'),
  keyboardEdge,
];

function stamp(rows: string[], y: number, x: number, w: number, h: number) {
  for (let r = y; r < y + h; r++) {
    rows[r] = rows[r].slice(0, x) + 'H'.repeat(w) + rows[r].slice(x + w);
  }
}

function frame(leftDown: boolean) {
  const rows = [...BASE];
  stamp(rows, leftDown ? 16 : 15, 7, 5, 2);
  stamp(rows, leftDown ? 15 : 16, 16, 5, 2);
  return rows;
}

const FRAMES = [frame(true), frame(false)];
const PX = 8;
const COLS = 28;

export function TypingSloth({ className }: { className?: string }) {
  const style = { animationDuration: '0.32s' };
  return (
    <div
      aria-hidden="true"
      className={`relative ${className ?? ''}`}
      style={{ width: COLS * PX, height: BASE.length * PX }}
    >
      <div className="animate-frame-a" style={style}>
        <PixelArt rows={FRAMES[0]} palette={PALETTE} px={PX} />
      </div>
      <div className="absolute inset-0 animate-frame-b" style={style}>
        <PixelArt rows={FRAMES[1]} palette={PALETTE} px={PX} />
      </div>
    </div>
  );
}
