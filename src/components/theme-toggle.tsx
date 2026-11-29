'use client';
import { Moon, Sun } from 'lucide-react';
import type { Locale } from '@/lib/schema';
import { labels } from '@/lib/i18n';

export function ThemeToggle({
  locale,
  className = 'flex size-8 items-center justify-center rounded-full border-0 bg-transparent text-[#d2d2d7] hover:bg-white/12 hover:text-white',
}: {
  locale: Locale;
  className?: string;
}) {
  const t = labels[locale];
  function toggle() {
    const root = document.documentElement;
    const current =
      root.dataset.theme ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const theme = current === 'dark' ? 'light' : 'dark';
    document.cookie = `theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    root.dataset.theme = theme;
  }
  return (
    <button type="button" className={className} onClick={toggle}>
      <span className="flex is-dark:hidden">
        <Moon size={16} aria-hidden="true" />
        <span className="sr-only">{t.darkTheme}</span>
      </span>
      <span className="hidden is-dark:flex">
        <Sun size={16} aria-hidden="true" />
        <span className="sr-only">{t.lightTheme}</span>
      </span>
    </button>
  );
}
