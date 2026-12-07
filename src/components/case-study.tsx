import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react';
import { Badge } from './ui/badge';
import { LivePreview } from './live-preview';
import { ScreenshotCarousel } from './screenshot-carousel';
import { SiteThumbnail } from './site-thumbnail';
import { SiteHeader } from './site-header';
import { DocumentLanguage } from './document-language';
import { isProjectShown, type Portfolio, type Project, type Locale } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { eyebrow, previewBanner, textLink } from '@/lib/styles';
import { cn } from '@/lib/utils';
export function CaseStudy({
  data,
  project,
  locale,
  preview = false,
}: {
  data: Portfolio;
  project: Project;
  locale: Locale;
  preview?: boolean;
}) {
  const t = labels[locale];
  const prefix = preview ? '/admin/preview' : '';
  const visible = data.projects.filter(isProjectShown);
  const index = visible.findIndex((p) => p.slug === project.slug);
  const next = visible[(index + 1) % visible.length];
  return (
    <>
      <DocumentLanguage locale={locale} />
      {preview && (
        <div className={previewBanner}>
          {t.preview} · <Link href="/admin">Back to editor</Link>
        </div>
      )}
      <SiteHeader locale={locale} />
      <main id="main" className="wrap pb-24">
        <Link
          href={prefix + '/' + locale + '#projects'}
          className="mt-8 mb-2 inline-flex items-center gap-1.5 text-[14px] text-link"
        >
          <ArrowLeft size={13} />
          {t.back}
        </Link>
        <div className="pt-10 pb-12 text-center">
          <div>
            <div className={eyebrow}>
              {[text(project.kind, locale), project.year].filter(Boolean).join(' / ')}
            </div>
            <h1 className="mt-3 mb-5 text-[length:clamp(48px,8vw,88px)] leading-[1.03] font-bold tracking-[-0.06em]">
              {project.name}
            </h1>
          </div>
          <div>
            <p className="mx-auto max-w-[720px] text-[length:clamp(19px,2.2vw,26px)] leading-[1.4] tracking-[-0.025em] text-ink-soft">
              {text(project.summary, locale)}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-2.5">
              {project.repositories.map((url, i) => (
                <a
                  key={url}
                  className={textLink}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={13} />
                  {t.source}
                  {project.repositories.length > 1 ? ' ' + (i === 0 ? 'frontend' : 'backend') : ''}
                  <ArrowUpRight size={12} />
                </a>
              ))}
              {project.demo && (
                <a
                  className={textLink}
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.live}
                  <ArrowUpRight size={13} />
                </a>
              )}
              {project.video && (
                <a
                  className={textLink}
                  href={project.video}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.walkthrough}
                  <ArrowUpRight size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
        {project.demo && !project.image && (
          <LivePreview url={project.demo} name={project.name} locale={locale} />
        )}
        {project.image && (
          <div className="mx-auto h-[min(560px,62vw)] max-w-[960px] overflow-hidden rounded-[32px] bg-[radial-gradient(80%_90%_at_50%_100%,light-dark(#ececf1,#2c2c2e),var(--paper-alt))] px-14 pt-14 max-[600px]:rounded-3xl max-[600px]:px-5 max-[600px]:pt-6">
            <SiteThumbnail
              project={project}
              locale={locale}
              preview={preview}
              priority
              variant="case"
            />
          </div>
        )}
        {(project.gallery.some(Boolean) || project.galleryLight.some(Boolean)) && (
          <>
            <div className={project.galleryLight.some(Boolean) ? 'is-light:hidden' : undefined}>
              <ScreenshotCarousel
                images={(project.gallery.some(Boolean)
                  ? project.gallery
                  : project.galleryLight
                ).filter(Boolean)}
                name={project.name}
                locale={locale}
                preview={preview}
                lazy={project.galleryLight.some(Boolean)}
              />
            </div>
            {project.galleryLight.some(Boolean) && (
              <div className="hidden is-light:block">
                <ScreenshotCarousel
                  images={project.galleryLight.filter(Boolean)}
                  name={project.name}
                  locale={locale}
                  preview={preview}
                  lazy
                />
              </div>
            )}
          </>
        )}
        <div className="mt-20 grid grid-cols-[240px_1fr] gap-16 max-[900px]:grid-cols-1 max-[900px]:gap-8">
          <aside>
            <div className={cn(eyebrow, 'mb-3.5')}>{t.stack}</div>
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <Badge
                  variant="outline"
                  key={s}
                  className="rounded-full border-0 bg-paper-alt px-3 py-[5px] text-[12px] font-normal text-ink-detail"
                >
                  {s}
                </Badge>
              ))}
            </div>
          </aside>
          <div>
            {(
              [
                ['problem', t.overview],
                ['contribution', t.contribution],
                ['decisions', t.decisions],
                ['lessons', t.lessons],
              ] as const
            ).map(([key, label]) => (
              <section
                key={key}
                className="border-t border-divider py-7 first:border-t-0 first:pt-0"
              >
                <h2 className="mb-2.5 text-[24px] font-[650] tracking-[-0.035em]">{label}</h2>
                <p className="text-[18px] leading-[1.6] tracking-[-0.01em] text-ink-detail">
                  {text(project[key], locale)}
                </p>
              </section>
            ))}
          </div>
        </div>
        <div className="mt-[72px] flex justify-between gap-4 border-t border-divider pt-7">
          <Link
            className={textLink + ' shrink-0 whitespace-nowrap'}
            href={prefix + '/' + locale + '#projects'}
          >
            <ArrowLeft size={15} className="shrink-0" />
            {t.back}
          </Link>
          {next && next.slug !== project.slug && (
            <Link
              className={textLink + ' min-w-0'}
              href={prefix + '/' + locale + '/projects/' + next.slug}
              title={next.name}
            >
              <span className="shrink-0">{t.next}:</span>
              <span className="truncate">{next.name}</span>
              <ArrowUpRight size={15} className="shrink-0" />
            </Link>
          )}
        </div>
      </main>
    </>
  );
}
