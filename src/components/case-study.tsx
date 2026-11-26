import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react';
import { Badge } from './ui/badge';
import { SiteThumbnail } from './site-thumbnail';
import { SiteHeader } from './site-header';
import { DocumentLanguage } from './document-language';
import type { Portfolio, Project, Locale } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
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
  const visible = data.projects.filter((p) => p.visible);
  const index = visible.findIndex((p) => p.slug === project.slug);
  const next = visible[(index + 1) % visible.length];
  return (
    <>
      <DocumentLanguage locale={locale} />
      {preview && (
        <div className="preview-banner">
          {t.preview} · <Link href="/admin">Back to editor</Link>
        </div>
      )}
      <SiteHeader locale={locale} />
      <main id="main" className="case-page wrap">
        <Link href={prefix + '/' + locale + '#work'} className="case-back">
          <ArrowLeft size={13} />
          {t.back}
        </Link>
        <div className="case-heading">
          <div>
            <div className="eyebrow">
              {[text(project.kind, locale), project.year].filter(Boolean).join(' / ')}
            </div>
            <h1>{project.name}</h1>
          </div>
          <div>
            <p>{text(project.summary, locale)}</p>
            <div className="case-links">
              {project.repositories.map((url, i) => (
                <a
                  key={url}
                  className="text-link"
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
                  className="text-link"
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
                  className="text-link"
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
        <div className="case-visual">
          <SiteThumbnail project={project} locale={locale} preview={preview} priority />
        </div>
        <div className="case-body">
          <aside>
            <div className="eyebrow">{t.stack}</div>
            <div className="stack-tags">
              {project.stack.map((s) => (
                <Badge variant="outline" key={s}>
                  {s}
                </Badge>
              ))}
            </div>
          </aside>
          <div className="case-content">
            {(
              [
                ['problem', t.overview],
                ['contribution', t.contribution],
                ['decisions', t.decisions],
                ['lessons', t.lessons],
              ] as const
            ).map(([key, label]) => (
              <section key={key}>
                <h2>{label}</h2>
                <p>{text(project[key], locale)}</p>
              </section>
            ))}
          </div>
        </div>
        <div className="case-bottom">
          <Link className="text-link" href={prefix + '/' + locale + '#work'}>
            <ArrowLeft size={15} />
            {t.back}
          </Link>
          {next && next.slug !== project.slug && (
            <Link className="text-link" href={prefix + '/' + locale + '/projects/' + next.slug}>
              {t.next}: {next.name}
              <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </main>
    </>
  );
}
