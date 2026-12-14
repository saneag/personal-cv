import { type Locale, type Portfolio } from '@/lib/schema';
import { labels, text } from '@/lib/i18n';
import { eyebrow } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { tile } from './tile';
import { HangingMonkey } from './hanging-monkey';

interface Props {
  data: Portfolio;
  locale: Locale;
}

export function SkillsTile({ data, locale }: Props) {
  const t = labels[locale];
  return (
    <div data-testid="tile-skills" className={cn(tile, 'relative col-span-12')}>
      <HangingMonkey className="right-5 max-[600px]:right-2" />
      <div className={cn(eyebrow, 'mb-5')}>{t.skills}</div>
      <div className="grid grid-cols-4 gap-8 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1 max-[600px]:gap-6">
        {data.skills.map((group, i) => (
          <div key={i}>
            <h3 className="mb-3.5 text-[15px] font-semibold tracking-[-0.01em]">
              {text(group.title, locale)}
            </h3>
            <ul className="flex list-none flex-wrap gap-1.5 p-0">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-full bg-paper-alt px-3 py-[5px] text-[13px] text-ink-detail"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
