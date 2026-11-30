import { HomeLink } from './home-link';
import { ArrowUpRight } from 'lucide-react';
import type { Locale } from '@/lib/schema';
import { labels } from '@/lib/i18n';
import { LanguageSwitcher } from './language-switcher';
import { ThemeToggle } from './theme-toggle';
import { AnchorLink } from './anchor-link';
import { skipLink } from '@/lib/styles';
const navLink =
  'flex items-center gap-[3px] whitespace-nowrap text-[#e8e8ed] opacity-80 transition-opacity duration-200 hover:opacity-100';
export function SiteHeader({ locale }: { locale: Locale }) {
  const t = labels[locale];
  return (
    <>
      <a className={skipLink} href="#main">
        {t.skip}
      </a>
      <header className="sticky top-0 z-30 bg-[rgba(22,22,23,0.92)] text-(--night-text) backdrop-blur-[20px] backdrop-saturate-[180%]">
        <div className="wrap grid h-12 grid-cols-[1fr_auto_1fr] items-center gap-6 max-[600px]:flex max-[600px]:gap-3 max-[380px]:h-auto max-[380px]:min-h-12 max-[380px]:py-1.5">
          <HomeLink
            href={'/' + locale}
            className="justify-self-start text-[24px] leading-none font-bold tracking-[-2px] text-white max-[600px]:hidden"
            aria-label="Alexandr Garstea home"
          >
            ag<span>.</span>
          </HomeLink>
          <nav
            className="flex gap-8 text-[12px] max-[900px]:gap-5 max-[600px]:mr-auto max-[600px]:gap-2.5 max-[600px]:text-[11px] max-[380px]:min-w-0 max-[380px]:flex-wrap max-[380px]:gap-x-2 max-[380px]:gap-y-1"
            aria-label="Main navigation"
          >
            <AnchorLink className={navLink} href={'/' + locale + '#experience'}>
              {t.experience}
            </AnchorLink>
            <AnchorLink className={navLink} href={'/' + locale + '#projects'}>
              {t.work}
            </AnchorLink>
            <AnchorLink
              className={navLink + ' max-[600px]:hidden'}
              href={'/' + locale + '#contact'}
            >
              {t.contact}
              <ArrowUpRight size={13} />
            </AnchorLink>
          </nav>
          <div className="flex items-center gap-2.5 justify-self-end max-[600px]:gap-1.5">
            <ThemeToggle locale={locale} />
            <LanguageSwitcher locale={locale} />
          </div>
        </div>
      </header>
    </>
  );
}
