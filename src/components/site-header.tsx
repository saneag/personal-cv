import Link from 'next/link';
import { HomeLink } from './home-link';
import { ArrowUpRight } from 'lucide-react';
import type { Locale } from '@/lib/schema';
import { labels } from '@/lib/i18n';
import { LanguageSwitcher } from './language-switcher';
import { ThemeToggle } from './theme-toggle';
export function SiteHeader({ locale }: { locale: Locale }) {
  const t = labels[locale];
  return (
    <>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <header className="site-header">
        <div className="wrap header-inner">
          <HomeLink href={'/' + locale} className="wordmark" aria-label="Alexandr Garstea home">
            ag<span>.</span>
          </HomeLink>
          <nav className="main-nav" aria-label="Main navigation">
            <Link href={'/' + locale + '#experience'}>{t.experience}</Link>
            <Link href={'/' + locale + '#work'}>{t.work}</Link>
            <Link href={'/' + locale + '#contact'}>
              {t.contact}
              <ArrowUpRight size={13} />
            </Link>
          </nav>
          <div className="header-controls">
            <ThemeToggle locale={locale} />
            <LanguageSwitcher locale={locale} />
          </div>
        </div>
      </header>
    </>
  );
}
