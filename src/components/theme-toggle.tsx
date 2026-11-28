'use client';
import { Moon, Sun } from 'lucide-react';
import type { Locale } from '@/lib/schema';
import { labels } from '@/lib/i18n';

export function ThemeToggle({
  locale,
  className = 'theme-toggle',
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
      <span className="theme-to-dark">
        <Moon size={16} aria-hidden="true" />
        <span className="sr-only">{t.darkTheme}</span>
      </span>
      <span className="theme-to-light">
        <Sun size={16} aria-hidden="true" />
        <span className="sr-only">{t.lightTheme}</span>
      </span>
    </button>
  );
}
