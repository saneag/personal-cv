import { ArrowUpRight } from 'lucide-react';
import { type Locale, type Portfolio } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { eyebrow } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { tile } from './tile';

const eduDetail = 'mt-1 mb-7 block text-[14px] text-ink-soft';

interface Props {
  data: Portfolio;
  locale: Locale;
}

export function LanguagesTile({ data, locale }: Props) {
  const t = labels[locale];
  return (
    <div data-testid="tile-lang" className={cn(tile, 'col-span-5 max-[900px]:col-span-12')}>
      {data.languages.length > 0 && (
        <>
          <div className={cn(eyebrow, 'mb-5')}>{t.languages}</div>
          <dl className="grid">
            {data.languages.map((l) => (
              <div
                key={l.name.en}
                className="flex items-baseline justify-between gap-4 border-t border-divider py-[18px] first:border-t-0 first:pt-0"
              >
                <dt className="text-[19px] font-semibold tracking-[-0.02em]">
                  {text(l.name, locale)}
                </dt>
                <dd className="text-right text-[14px] text-ink-soft">{text(l.level, locale)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <div className={cn(data.languages.length > 0 && 'mt-7 border-t border-divider pt-7')}>
        <div className={cn(eyebrow, 'mb-5')}>{t.education}</div>
        <strong className="block text-[19px] tracking-[-0.02em]">{data.education.school}</strong>
        <span className={eduDetail}>
          {text(data.education.degree, locale)} · {data.education.period}
        </span>
        {data.certifications.length > 0 && (
          <>
            <div className={cn(eyebrow, 'mt-2 mb-5')}>{t.certifications}</div>
            {data.certifications.map((c) => (
              <div key={c.name}>
                {c.url ? (
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[19px] font-bold tracking-[-0.02em] hover:underline"
                  >
                    {c.name}
                    <ArrowUpRight size={16} aria-hidden />
                  </a>
                ) : (
                  <strong className="block text-[19px] tracking-[-0.02em]">{c.name}</strong>
                )}
                <span className={eduDetail}>{c.issuer}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
