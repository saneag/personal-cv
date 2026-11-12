import { getPortfolio } from '@/lib/content';
import { ImageResponse } from 'next/og';
export const alt = 'Alexandr Garstea — Frontend Developer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default async function Image() {
  const data = await getPortfolio();
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 70,
        background: '#f8f8f3',
        color: '#20241f',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', fontSize: 38, fontWeight: 700 }}>
        ag<span style={{ color: '#304ed7' }}>.</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: 23, color: '#697160', marginBottom: 25 }}>
          {data.profile.name + ' · ' + data.profile.role.en}
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: 75,
            letterSpacing: -4,
            lineHeight: 1.05,
          }}
        >
          <span>Clear interfaces.</span>
          <span>Thoughtful engineering.</span>
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 20, color: '#304ed7' }}>
        React & TypeScript · Chișinău, Moldova
      </div>
    </div>,
    size,
  );
}
