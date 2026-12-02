import { type Locale, type Portfolio } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { eyebrow } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { tile } from './tile';

interface Props {
  data: Portfolio;
  locale: Locale;
}

export function ExperienceTile({ data, locale }: Props) {
  const t = labels[locale];
  const date = (value: string) =>
    new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(
      new Date(value + '-01T12:00:00Z'),
    );
  return (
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
  );
}
