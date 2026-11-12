'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales, type Locale } from '@/lib/schema';
export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const path = usePathname();
  return (
    <nav aria-label="Language" className="languages">
      {locales.map((l) => (
        <Link
          key={l}
          href={path.replace(new RegExp('/' + locale + '(?=/|$)'), '/' + l)}
          hrefLang={l}
          lang={l}
          aria-label={{ en: 'English', ro: 'Română', ru: 'Русский' }[l]}
          aria-current={l === locale ? 'page' : undefined}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
