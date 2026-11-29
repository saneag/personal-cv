import Image from 'next/image';
import type { Project, Locale } from '@/lib/schema';
import { labels } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const tones = ['sky', 'violet', 'sand', 'mint', 'rose', 'slate'] as const;

const toneClasses: Record<(typeof tones)[number], string> = {
  sky: '[--tone-a:#dbe9ff] [--tone-b:#f3f8ff] [--tone-ink:#1d3b6b]',
  violet: '[--tone-a:#e4dcff] [--tone-b:#f6f2ff] [--tone-ink:#3b2b78]',
  sand: '[--tone-a:#f3e6d0] [--tone-b:#fbf6ec] [--tone-ink:#5c4521]',
  mint: '[--tone-a:#d3efe0] [--tone-b:#f0faf4] [--tone-ink:#1f5a3d]',
  rose: '[--tone-a:#fbd9e0] [--tone-b:#fff2f5] [--tone-ink:#7a2b3c]',
  slate: '[--tone-a:#dfe3ea] [--tone-b:#f4f5f8] [--tone-ink:#2c3544]',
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
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-t-xl bg-white',
        toneClasses[toneFor(project.slug)],
        variant === 'card'
          ? 'shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_24px_48px_-16px_rgba(0,0,0,0.5)] transition-[translate,scale] duration-700 ease-apple group-hover:-translate-y-1.5 group-hover:scale-[1.015]'
          : 'shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_24px_48px_-16px_rgba(0,0,0,0.25)]',
      )}
    >
      <div
        className="flex h-[34px] items-center gap-1.5 border-b border-black/6 bg-[#f5f5f7] px-3.5"
        aria-hidden="true"
      >
        {dots.map((color) => (
          <span key={color} className={cn('size-[9px] rounded-full', color)} />
        ))}
        <em className="mx-auto max-w-[60%] -translate-x-6 truncate rounded-md bg-white px-7 py-[3px] text-[11px] text-ink-soft not-italic">
          {host || t.comingSoon}
        </em>
      </div>
      <div className="relative aspect-[16/10] bg-[linear-gradient(145deg,var(--tone-a),var(--tone-b))]">
        {project.image ? (
          <Image
            src={'/api/assets/' + project.image + (preview ? '?preview=1' : '')}
            alt={project.name + ' — ' + t.screenshot}
            fill
            sizes="(max-width: 800px) 100vw, 640px"
            priority={priority}
            unoptimized={preview}
            className="object-cover object-top"
          />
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
