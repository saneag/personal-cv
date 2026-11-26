import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Locale } from '@/lib/schema';
import { labels } from '@/lib/i18n';
import { LanguageSwitcher } from './language-switcher';
export function SiteHeader({ locale }: { locale: Locale }) {
  const t = labels[locale];
  return (
    <>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href={'/' + locale} className="wordmark" aria-label="Alexandr Garstea home">
            ag<span>.</span>
          </Link>
          <nav className="main-nav" aria-label="Main navigation">
            <Link href={'/' + locale + '#experience'}>{t.experience}</Link>
            <Link href={'/' + locale + '#work'}>{t.work}</Link>
            <Link href={'/' + locale + '#about'}>{t.about}</Link>
            <Link href={'/' + locale + '#contact'}>
              {t.contact}
              <ArrowUpRight size={13} />
            </Link>
          </nav>
          <LanguageSwitcher locale={locale} />
        </div>
      </header>
    </>
  );
}
