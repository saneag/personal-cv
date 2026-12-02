import Link from 'next/link';
import { ArrowUpRight, Github, Linkedin, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isProjectShown, type Locale, type Portfolio } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import {
  eyebrow,
  sectionHead,
  sectionLead,
  sectionTitle,
  previewBanner,
  textLink,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import { SiteHeader } from './site-header';
import { ProjectCard } from './project-card';
import { ContactActions } from './contact-actions';
import { HomeLink } from './home-link';
import { DocumentLanguage } from './document-language';

const tile =
  'reveal rounded-[28px] bg-paper p-10 max-[600px]:rounded-3xl max-[600px]:px-6 max-[600px]:py-7';
const eduDetail = 'mt-1 mb-7 block text-[14px] text-ink-soft';
export function PortfolioPage({
  data,
  locale,
  preview = false,
  hasCv = false,
}: {
  data: Portfolio;
  locale: Locale;
  preview?: boolean;
  hasCv?: boolean;
}) {
  const t = labels[locale];
  const featured = data.projects.filter((p) => isProjectShown(p) && p.featured);
  const earlier = data.projects.filter((p) => isProjectShown(p) && !p.featured);
  const date = (value: string) =>
    new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(
      new Date(value + '-01T12:00:00Z'),
    );
  return (
    <>
      <DocumentLanguage locale={locale} />
      {preview && (
        <div className={previewBanner}>
          {t.preview} · <Link href="/admin">Back to editor</Link>
        </div>
      )}
      <SiteHeader locale={locale} />
      <main id="main">
        <section className="relative flex min-h-[calc(100svh-48px)] items-center justify-center overflow-hidden bg-background px-6 pt-20 pb-24 text-center max-[600px]:pt-8 max-[600px]:pb-16">
          <div
            className="pointer-events-none absolute -top-[20%] -right-[10%] -left-[10%] h-[90%] animate-drift bg-[radial-gradient(40%_50%_at_25%_40%,rgba(41,151,255,0.28),transparent_70%),radial-gradient(35%_45%_at_72%_30%,rgba(191,90,242,0.22),transparent_70%),radial-gradient(30%_40%_at_55%_65%,rgba(255,159,10,0.16),transparent_70%)] blur-[40px]"
            aria-hidden="true"
          />
          <div className="relative max-w-[920px]">
            <div className="inline-flex items-center gap-2 rounded-full bg-[color:light-dark(rgba(255,255,255,0.7),rgba(255,255,255,0.08))] px-3.5 py-[7px] text-[13px] text-ink-soft shadow-[0_0_0_1px_light-dark(rgba(0,0,0,0.06),rgba(255,255,255,0.08))] backdrop-blur-[10px]">
              <span
                className="size-[7px] animate-status-pulse rounded-full bg-[#30d158] shadow-[0_0_0_4px_rgba(48,209,88,0.2)] motion-reduce:animate-none data-[available=false]:animate-none data-[available=false]:bg-[#8e8e93] data-[available=false]:shadow-[0_0_0_4px_rgba(142,142,147,0.2)]"
                data-available={data.profile.available}
              />
              {data.profile.available ? t.availableStatus : t.unavailableStatus}
            </div>
            <div className="mt-9 mb-3.5 text-[21px] font-semibold tracking-[-0.03em]">
              {data.profile.name}
              <span className="mx-1.5 font-normal text-[#c7c7cc]"> / </span>
              {text(data.profile.role, locale)}
            </div>
            <h1 className="bg-[linear-gradient(120deg,var(--ink)_30%,light-dark(#3a3a8c,#b4b4ff)_70%,light-dark(#7a3fb5,#d5a1ff))] bg-clip-text pb-[0.06em] text-[length:clamp(48px,8vw,96px)] leading-[1.03] font-bold tracking-[-0.06em] text-balance text-transparent selection:text-(--ink)">
              {text(data.profile.headline, locale)}
            </h1>
            <p className="mx-auto mt-7 max-w-[700px] text-[length:clamp(18px,2vw,23px)] leading-[1.45] tracking-[-0.02em] text-ink-soft">
              {text(data.profile.intro, locale)}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
              <Button
                asChild
                className="h-12 rounded-[980px] bg-brand px-[26px] text-[17px] font-normal text-white hover:bg-[#0077ed]"
              >
                <a href="#projects">{t.viewWork}</a>
              </Button>
              <a className={textLink} href={'mailto:' + data.contact.email}>
                {t.email}
                <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="mt-11 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-ink-faint">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} />
                {text(data.profile.location, locale)}
              </span>
              <span className="inline-flex items-center gap-1.5">React · TypeScript · Next.js</span>
            </div>
          </div>
        </section>
        <section id="experience" className="bg-paper-alt py-[120px] max-[600px]:py-[72px]">
          <div className="wrap">
            <header className={sectionHead}>
              <h2 className={sectionTitle}>{t.skillsExperience}</h2>
            </header>
            <div className="grid grid-cols-12 gap-5">
              <div data-testid="tile-skills" className={cn(tile, 'col-span-12')}>
                <div className={cn(eyebrow, 'mb-5')}>{t.skills}</div>
                <div className="grid grid-cols-4 gap-8 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1 max-[600px]:gap-6">
                  {data.skills.map((group, i) => (
                    <div key={i}>
                      <h3 className="mb-3.5 text-[15px] font-semibold tracking-[-0.01em]">
                        {text(group.title, locale)}
                      </h3>
                      <ul className="flex list-none flex-wrap gap-1.5 p-0">
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="rounded-full bg-paper-alt px-3 py-[5px] text-[13px] text-ink-detail"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
              <div className={cn(tile, 'col-span-7 max-[900px]:col-span-12')}>
                <div className={cn(eyebrow, 'mb-5')}>{t.experience}</div>
                <ol className="grid list-none gap-8 border-l-2 border-divider p-0 pl-6">
                  {data.experience.map((e) => (
                    <li
                      key={e.company + e.start}
                      className="relative before:absolute before:top-1.5 before:-left-[31px] before:size-3 before:rounded-full before:border-[3px] before:border-brand before:bg-paper before:content-['']"
                    >
                      <time className="text-[13px] text-ink-faint">
                        {date(e.start)} — {e.end ? date(e.end) : t.present}
                      </time>
                      <h3 className="mt-1 mb-2 text-[21px] font-semibold tracking-[-0.03em]">
                        {e.company}
                        <span className="mt-0.5 block text-[14px] font-normal tracking-normal text-ink-soft">
                          {text(e.role, locale)}
                        </span>
                      </h3>
                      <p className="text-[15px] leading-[1.55] text-ink-soft">
                        {text(e.description, locale)}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
              <div
                data-testid="tile-lang"
                className={cn(tile, 'col-span-5 max-[900px]:col-span-12')}
              >
                {data.languages.length > 0 && (
                  <>
                    <div className={cn(eyebrow, 'mb-5')}>{t.languages}</div>
                    <dl className="grid">
                      {data.languages.map((l) => (
                        <div
                          key={l.name.en}
                          className="flex items-baseline justify-between gap-4 border-t border-divider py-[18px] first:border-t-0 first:pt-0"
                        >
                          <dt className="text-[19px] font-semibold tracking-[-0.02em]">
                            {text(l.name, locale)}
                          </dt>
                          <dd className="text-right text-[14px] text-ink-soft">
                            {text(l.level, locale)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )}
                <div
                  className={cn(data.languages.length > 0 && 'mt-7 border-t border-divider pt-7')}
                >
                  <div className={cn(eyebrow, 'mb-5')}>{t.education}</div>
                  <strong className="block text-[19px] tracking-[-0.02em]">
                    {data.education.school}
                  </strong>
                  <span className={eduDetail}>
                    {text(data.education.degree, locale)} · {data.education.period}
                  </span>
                  {data.certifications.length > 0 && (
                    <>
                      <div className={cn(eyebrow, 'mt-2 mb-5')}>{t.certifications}</div>
                      {data.certifications.map((c) => (
                        <div key={c.name}>
                          {c.url ? (
                            <a
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[19px] font-bold tracking-[-0.02em] hover:underline"
                            >
                              {c.name}
                              <ArrowUpRight size={16} aria-hidden />
                            </a>
                          ) : (
                            <strong className="block text-[19px] tracking-[-0.02em]">
                              {c.name}
                            </strong>
                          )}
                          <span className={eduDetail}>{c.issuer}</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section
          id="projects"
          className="bg-night pt-[120px] pb-20 text-night-text max-[600px]:pt-[72px] max-[600px]:pb-12"
        >
          <div className="wrap">
            <header className={sectionHead}>
              <div className={cn(eyebrow, 'text-night-soft')}>{t.work}</div>
              <h2 className={sectionTitle}>{t.projectsIntro}</h2>
              <p className={cn(sectionLead, 'text-night-soft')}>{t.projectsDesc}</p>
            </header>
            <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
              {[...featured, ...earlier].map((p) => (
                <ProjectCard key={p.slug} project={p} locale={locale} preview={preview} />
              ))}
            </div>
          </div>
        </section>
        <section
          id="contact"
          className="bg-night pt-20 pb-[120px] text-center text-night-text max-[600px]:pt-12 max-[600px]:pb-[72px]"
        >
          <div className="wrap">
            <div className={cn(eyebrow, 'text-night-soft')}>{t.contact}</div>
            <h2 className="mx-auto mt-4 max-w-[820px] text-[length:clamp(44px,6.4vw,80px)] leading-[1.04] font-bold tracking-[-0.055em] text-balance">
              {t.contactTitle}
            </h2>
            <p className="mx-auto mt-6 max-w-[560px] text-[21px] leading-[1.45] text-night-soft max-[600px]:text-[17px]">
              {t.contactDesc}
            </p>
            <a
              className="mt-9 inline-flex items-center gap-2 text-[length:clamp(20px,2.6vw,28px)] tracking-[-0.03em] text-link-night hover:underline"
              href={'mailto:' + data.contact.email}
            >
              {data.contact.email}
              <ArrowUpRight size={22} />
            </a>
            <ContactActions locale={locale} email={data.contact.email} hasCv={hasCv} />
          </div>
        </section>
      </main>
      <footer className="border-t border-[#1d1d1f] bg-night text-night-soft">
        <div className="wrap flex min-h-[88px] items-center gap-6 text-[12px] max-[600px]:flex-col max-[600px]:justify-center max-[600px]:gap-3 max-[600px]:py-8 max-[600px]:text-center">
          <HomeLink
            className="text-[22px] leading-none font-bold tracking-[-2px] text-white hover:text-white"
            href={'/' + locale}
          >
            ag<span>.</span>
          </HomeLink>
          <span>
            © {new Date().getFullYear()} {data.profile.name}
          </span>
          <div className="ml-auto flex gap-6 max-[600px]:ml-0">
            <a
              className="flex items-center gap-1.5 hover:text-white"
              href={data.contact.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github size={15} />
              GitHub
            </a>
            <a
              className="flex items-center gap-1.5 hover:text-white"
              href={data.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Linkedin size={15} />
              LinkedIn
              <ArrowUpRight size={12} />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
