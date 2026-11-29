'use client';

import { useEffect, useState } from 'react';
import { preconnect } from 'react-dom';
import { ArrowUpRight } from 'lucide-react';
import { labels } from '@/lib/i18n';
import type { Locale } from '@/lib/schema';

const dots = ['bg-[#ff5f57]', 'bg-[#febc2e]', 'bg-[#28c840]'];

export function LivePreview({ url, name, locale }: { url: string; name: string; locale: Locale }) {
  const t = labels[locale];
  const [loaded, setLoaded] = useState(false);
  preconnect(url);

  const [mounted, setMounted] = useState(false);

  // The app picks its layout from window width on first render, so wait for layout.
  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setMounted(true)));
    return () => cancelAnimationFrame(frame);
  }, []);

  let host = '';
  try {
    host = new URL(url).host;
  } catch {
    return null;
  }
  return (
    <div className="mx-auto max-w-[960px] overflow-hidden rounded-[20px] bg-[light-dark(#fff,#1c1c1e)] shadow-[0_0_0_1px_var(--line),0_24px_48px_-16px_rgba(0,0,0,0.35)]">
      <div className="flex items-center gap-3 border-b border-[var(--line)] bg-[light-dark(#f1f1f4,#2c2c2e)] px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden>
          {dots.map((d) => (
            <span key={d} className={`size-3 rounded-full ${d}`} />
          ))}
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto flex items-center gap-1.5 rounded-full bg-[light-dark(#fff,#1c1c1e)] px-4 py-1 text-[12px] text-ink-detail hover:text-foreground"
        >
          {host}
          <ArrowUpRight size={12} />
        </a>
        <span className="w-[54px] max-[600px]:hidden" aria-hidden />
      </div>
      <div className="relative h-[min(640px,78svh)]">
        {!loaded && <div aria-hidden className="absolute inset-0 bg-[#0a0a0a]" />}
        <iframe
          src={mounted ? url : undefined}
          title={`${name} — ${t.visitSite}`}
          loading="eager"
          onLoad={() => mounted && setLoaded(true)}
          className="relative block h-[min(640px,78svh)] w-full border-0"
        />
      </div>
    </div>
  );
}
