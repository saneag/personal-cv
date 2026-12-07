import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Project, Locale } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { eyebrow, textLink } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { SiteThumbnail } from './site-thumbnail';

const pill =
  'inline-flex h-[38px] items-center gap-1 rounded-[980px] px-[18px] text-[14px] text-white transition-colors duration-200';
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
    <article className="group reveal flex flex-col overflow-hidden rounded-[32px] bg-night-card transition-[translate,box-shadow] duration-500 ease-apple will-change-transform hover:-translate-y-1 hover:shadow-[0_0_40px_4px_rgba(41,151,255,0.22)]">
      <Link
        href={href}
        className="block h-80 overflow-hidden bg-[radial-gradient(70%_90%_at_50%_100%,#2c2c2e,#1c1c1e)] px-9 pt-9 max-[900px]:aspect-[16/9.5] max-[900px]:h-auto max-[600px]:px-5 max-[600px]:pt-5"
        aria-label={project.name + ' — ' + t.caseStudy}
      >
        <SiteThumbnail project={project} locale={locale} preview={preview} />
      </Link>
      <div className="flex flex-1 flex-col px-9 pt-7 pb-9 max-[600px]:px-[22px] max-[600px]:pt-[22px] max-[600px]:pb-7">
        <div className={cn(eyebrow, 'font-medium text-night-soft')}>
          {text(project.kind, locale)}
        </div>
        <h3 className="mt-2 mb-3 text-[34px] leading-[1.1] font-[650] tracking-[-0.045em] max-[600px]:text-[28px]">
          <Link href={href}>{project.name}</Link>
        </h3>
        <p className="text-[17px] leading-[1.45] tracking-[-0.015em] text-night-soft">
          {text(project.summary, locale)}
        </p>
        <ul className="mt-[18px] flex list-none flex-wrap gap-1.5 p-0">
          {project.stack.slice(0, 4).map((item) => (
            <li
              key={item}
              className="rounded-full bg-white/8 px-[11px] py-[5px] text-[12px] text-[#d2d2d7]"
            >
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-7 max-[600px]:flex-col max-[600px]:items-stretch max-[600px]:gap-y-3 max-[600px]:[&>*]:justify-center">
          {project.demo ? (
            <a
              className={cn(pill, 'bg-brand hover:bg-[#0077ed]')}
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.visitSite}
              <ArrowUpRight size={15} />
            </a>
          ) : (
            <span className={cn(pill, 'bg-white/8 text-night-soft')} aria-disabled="true">
              {t.siteSoon}
            </span>
          )}
          <Link className={cn(textLink, 'text-[15px] text-link-night')} href={href}>
            {t.caseStudy}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
