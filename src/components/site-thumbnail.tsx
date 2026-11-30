import Image from 'next/image';
import type { Project, Locale } from '@/lib/schema';
import { labels } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { PreviewVideo } from './preview-video';
import { ImageLightbox } from './image-lightbox';

const tones = ['sky', 'violet', 'sand', 'mint', 'rose', 'slate'] as const;

const toneClasses: Record<(typeof tones)[number], string> = {
  sky: '[--tone-a:light-dark(#dbe9ff,#1b2a44)] [--tone-b:light-dark(#f3f8ff,#14203a)] [--tone-ink:light-dark(#1d3b6b,#bcd4ff)]',
  violet:
    '[--tone-a:light-dark(#e4dcff,#2a2347)] [--tone-b:light-dark(#f6f2ff,#1d1833)] [--tone-ink:light-dark(#3b2b78,#d4c8ff)]',
  sand: '[--tone-a:light-dark(#f3e6d0,#3a3022)] [--tone-b:light-dark(#fbf6ec,#2a2218)] [--tone-ink:light-dark(#5c4521,#ecd9b8)]',
  mint: '[--tone-a:light-dark(#d3efe0,#1c3a2c)] [--tone-b:light-dark(#f0faf4,#14291f)] [--tone-ink:light-dark(#1f5a3d,#b4e6cd)]',
  rose: '[--tone-a:light-dark(#fbd9e0,#40222a)] [--tone-b:light-dark(#fff2f5,#2e181e)] [--tone-ink:light-dark(#7a2b3c,#f6c0cb)]',
  slate:
    '[--tone-a:light-dark(#dfe3ea,#262b35)] [--tone-b:light-dark(#f4f5f8,#1b1f27)] [--tone-ink:light-dark(#2c3544,#cfd5e0)]',
};
const dots = ['bg-[#ff5f57]', 'bg-[#febc2e]', 'bg-[#28c840]'];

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
  variant = 'card',
}: {
  project: Project;
  locale: Locale;
  preview?: boolean;
  priority?: boolean;
  variant?: 'card' | 'case';
}) {
  const t = labels[locale];
  const host = hostOf(project.demo);
  const hasVideo = Boolean(project.previewVideo || project.previewVideoLight) && variant === 'card';
  const videoUrl = (id: string) => '/api/assets/' + id + (preview ? '?preview=1' : '');
  const themed = Boolean(project.previewVideo && project.previewVideoLight);
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-t-xl bg-[light-dark(#fff,#1c1c1e)]',
        toneClasses[toneFor(project.slug)],
        variant === 'card'
          ? 'shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_24px_48px_-16px_rgba(0,0,0,0.5)] transition-[translate,scale] duration-700 ease-apple group-hover:-translate-y-1.5 group-hover:scale-[1.015]'
          : 'shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_24px_48px_-16px_rgba(0,0,0,0.25)]',
      )}
    >
      {!hasVideo && (
        <div
          className="flex h-[34px] items-center gap-1.5 border-b border-[light-dark(rgba(0,0,0,0.06),rgba(255,255,255,0.08))] bg-[light-dark(#f5f5f7,#2c2c2e)] px-3.5"
          aria-hidden="true"
        >
          {dots.map((color) => (
            <span key={color} className={cn('size-[9px] rounded-full', color)} />
          ))}
          <em className="mx-auto max-w-[60%] -translate-x-6 truncate rounded-md bg-[light-dark(#fff,#1c1c1e)] px-7 py-[3px] text-[11px] text-ink-soft not-italic">
            {host || t.comingSoon}
          </em>
        </div>
      )}
      <div className="relative aspect-[16/10] bg-[linear-gradient(145deg,var(--tone-a),var(--tone-b))]">
        {hasVideo ? (
          <>
            <PreviewVideo
              src={videoUrl(project.previewVideo || project.previewVideoLight)}
              poster={project.image ? videoUrl(project.image) : undefined}
              label={project.name + ' — ' + t.screenshot}
              className={themed ? 'is-light:hidden' : undefined}
            />
            {themed && (
              <PreviewVideo
                src={videoUrl(project.previewVideoLight)}
                poster={project.image ? videoUrl(project.image) : undefined}
                label={project.name + ' — ' + t.screenshot}
                className="hidden is-light:block"
              />
            )}
          </>
        ) : project.image ? (
          variant === 'case' ? (
            <ImageLightbox
              src={'/api/assets/' + project.image + (preview ? '?preview=1' : '')}
              alt={project.name + ' — ' + t.screenshot}
              className="absolute inset-0"
            >
              <Image
                src={'/api/assets/' + project.image + (preview ? '?preview=1' : '')}
                alt={project.name + ' — ' + t.screenshot}
                fill
                sizes="(max-width: 800px) 100vw, 640px"
                priority={priority}
                unoptimized={preview}
                className="object-cover object-top"
              />
            </ImageLightbox>
          ) : (
            <Image
              src={'/api/assets/' + project.image + (preview ? '?preview=1' : '')}
              alt={project.name + ' — ' + t.screenshot}
              fill
              sizes="(max-width: 800px) 100vw, 640px"
              priority={priority}
              unoptimized={preview}
              className="object-cover object-top"
            />
          )
        ) : (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 p-6 text-center text-(--tone-ink)"
            role="img"
            aria-label={project.name}
          >
            <strong className="text-[length:clamp(26px,3.6vw,44px)] leading-[1.05] font-[650] tracking-[-0.05em]">
              {project.name}
            </strong>
            <span className="text-[13px] opacity-60">{t.previewSoon}</span>
          </div>
        )}
      </div>
    </div>
  );
}
