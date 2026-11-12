import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Project, Locale } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { ProductPreview } from './product-preview';
export function ProjectCard({
  project,
  locale,
  index,
  preview = false,
}: {
  project: Project;
  locale: Locale;
  index: number;
  preview?: boolean;
}) {
  return (
    <article className="project-row">
      <Link
        href={
          preview
            ? '/admin/preview/' + locale + '/projects/' + project.slug
            : '/' + locale + '/projects/' + project.slug
        }
        className="project-visual"
        aria-label={project.name + ' — ' + labels[locale].caseStudy}
      >
        <ProductPreview project={project} locale={locale} preview={preview} />
        <span className="project-open">
          <ArrowUpRight size={20} />
        </span>
      </Link>
      <div className="project-copy">
        <div className="eyebrow">
          <span className="project-index">0{index + 1}</span>
          {text(project.kind, locale)}
        </div>
        <h3>
          <Link
            href={
              preview
                ? '/admin/preview/' + locale + '/projects/' + project.slug
                : '/' + locale + '/projects/' + project.slug
            }
          >
            {project.name}
          </Link>
        </h3>
        <p>{text(project.summary, locale)}</p>
        <div className="stack-tags">
          {project.stack.slice(0, 5).map((s) => (
            <Badge variant="outline" key={s}>
              {s}
            </Badge>
          ))}
        </div>
        <Link
          className="text-link"
          href={
            preview
              ? '/admin/preview/' + locale + '/projects/' + project.slug
              : '/' + locale + '/projects/' + project.slug
          }
        >
          {labels[locale].caseStudy}
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}
