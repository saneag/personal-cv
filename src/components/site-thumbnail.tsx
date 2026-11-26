import Image from 'next/image';
import type { Project, Locale } from '@/lib/schema';
import { labels } from '@/lib/i18n';

const tones = ['sky', 'violet', 'sand', 'mint', 'rose', 'slate'] as const;

function toneFor(slug: string) {
  let hash = 0;
  for (const char of slug) hash = (hash * 17 + char.charCodeAt(0)) >>> 0;
  return tones[hash % tones.length];
}

function hostOf(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
}

// Shows the uploaded screenshot when there is one, otherwise a neutral placeholder.
export function SiteThumbnail({
  project,
  locale,
  preview = false,
  priority = false,
}: {
  project: Project;
  locale: Locale;
  preview?: boolean;
  priority?: boolean;
}) {
  const t = labels[locale];
  const host = hostOf(project.demo);
  return (
    <div className="site-frame" data-tone={toneFor(project.slug)}>
      <div className="site-frame-bar" aria-hidden="true">
        <span />
        <span />
        <span />
        <em>{host || t.comingSoon}</em>
      </div>
      <div className="site-frame-screen">
        {project.image ? (
          <Image
            src={'/api/assets/' + project.image + (preview ? '?preview=1' : '')}
            alt={project.name + ' — ' + t.screenshot}
            fill
            sizes="(max-width: 800px) 100vw, 640px"
            priority={priority}
            unoptimized={preview}
          />
        ) : (
          <div className="site-frame-placeholder" role="img" aria-label={project.name}>
            <strong>{project.name}</strong>
            <span>{t.previewSoon}</span>
          </div>
        )}
      </div>
    </div>
  );
}
