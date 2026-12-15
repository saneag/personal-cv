import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { isProjectShown, type Locale, type Portfolio } from '@/lib/schema';
import { labels } from '@/lib/i18n';
import { eyebrow, sectionHead, sectionLead, sectionTitle, previewBanner } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { SiteHeader } from './site-header';
import { ProjectCard } from './project-card';
import { ContactActions } from './contact-actions';
import { Hero } from './portfolio/hero';
import { SkillsTile } from './portfolio/skills-tile';
import { ExperienceTile } from './portfolio/experience-tile';
import { LanguagesTile } from './portfolio/languages-tile';
import { Footer } from './portfolio/footer';
import { TypingSloth } from './portfolio/typing-sloth';
import { Parrot } from './portfolio/parrot';
import { localizeParrot } from '@/lib/parrot-lines';
import { DocumentLanguage } from './document-language';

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
        <Hero data={data} locale={locale} />
        <section id="experience" className="bg-paper-alt py-[120px] max-[600px]:py-[72px]">
          <div className="wrap">
            <header className={sectionHead}>
              <h2 className={sectionTitle}>{t.skillsExperience}</h2>
            </header>
            <div className="grid grid-cols-12 gap-5">
              <SkillsTile data={data} locale={locale} />
              <ExperienceTile data={data} locale={locale} />
              <LanguagesTile data={data} locale={locale} />
            </div>
          </div>
        </section>
        <section
          id="projects"
          className="bg-[light-dark(#fff,#000)] pt-[120px] pb-20 text-foreground max-[600px]:pt-[72px] max-[600px]:pb-12"
        >
          <div className="wrap">
            <header className={sectionHead}>
              <div className={cn(eyebrow, 'text-ink-soft')}>{t.work}</div>
              <h2 className={sectionTitle}>{t.projectsIntro}</h2>
              <p className={cn(sectionLead, 'text-ink-soft')}>{t.projectsDesc}</p>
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
          className="bg-[light-dark(#f5f5f7,#000)] pt-20 pb-[120px] text-center text-foreground min-[901px]:text-left max-[900px]:pb-[150px] max-[600px]:pt-12"
        >
          <div className="wrap flex items-center justify-between gap-12 max-[900px]:flex-col">
            <div>
              <div className={cn(eyebrow, 'text-ink-soft')}>{t.contact}</div>
              <h2 className="mt-4 max-w-[820px] max-[900px]:mx-auto text-[length:clamp(44px,6.4vw,80px)] leading-[1.04] font-bold tracking-[-0.055em] text-balance">
                {t.contactTitle}
              </h2>
              <p className="mt-6 max-w-[560px] max-[900px]:mx-auto text-[21px] leading-[1.45] text-ink-soft max-[600px]:text-[17px]">
                {t.contactDesc}
              </p>
              <a
                className="mt-9 inline-flex items-center gap-2 text-[length:clamp(20px,2.6vw,28px)] tracking-[-0.03em] text-link hover:underline"
                href={'mailto:' + data.contact.email}
              >
                {data.contact.email}
                <ArrowUpRight size={22} />
              </a>
              <ContactActions locale={locale} email={data.contact.email} hasCv={hasCv} />
            </div>
            <TypingSloth className="shrink-0 min-[901px]:mr-8" />
          </div>
        </section>
      </main>
      <Footer data={data} locale={locale} />
      <Parrot lines={localizeParrot(data.parrot, locale)} />
    </>
  );
}
