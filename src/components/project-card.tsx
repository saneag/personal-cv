import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Project, Locale } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { SiteThumbnail } from './site-thumbnail';
export function ProjectCard({
  project,
  locale,
  preview = false,
}: {
  project: Project;
  locale: Locale;
  preview?: boolean;
}) {
  const t = labels[locale];
  const href = (preview ? '/admin/preview/' : '/') + locale + '/projects/' + project.slug;
  return (
    <article className="project-card reveal">
      <Link href={href} className="project-thumb" aria-label={project.name + ' — ' + t.caseStudy}>
        <SiteThumbnail project={project} locale={locale} preview={preview} />
      </Link>
      <div className="project-info">
        <div className="eyebrow">{text(project.kind, locale)}</div>
        <h3>
          <Link href={href}>{project.name}</Link>
        </h3>
        <p>{text(project.summary, locale)}</p>
        <ul className="chip-list">
          {project.stack.slice(0, 4).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="project-actions">
          {project.demo ? (
            <a className="pill-link" href={project.demo} target="_blank" rel="noopener noreferrer">
              {t.visitSite}
              <ArrowUpRight size={15} />
            </a>
          ) : (
            <span className="pill-link is-disabled" aria-disabled="true">
              {t.siteSoon}
            </span>
          )}
          <Link className="text-link" href={href}>
            {t.caseStudy}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
