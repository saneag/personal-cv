'use client';
import type { Locale } from '@/lib/schema';
import { admin } from '@/lib/styles';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';

const names = { en: 'English', ro: 'Română', ru: 'Русский' } as const;

export function LanguageTabs({
  locale,
  onChange,
}: {
  locale: Locale;
  onChange: (locale: Locale) => void;
}) {
  return (
    <div className={admin.language}>
      <span>Editing language</span>
      <Tabs value={locale} onValueChange={(next) => onChange(next as Locale)}>
        <TabsList>
          {(['en', 'ro', 'ru'] as const).map((l) => (
            <TabsTrigger
              key={l}
              value={l}
              title={names[l]}
              className="px-4 font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground"
            >
              {l.toUpperCase()}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <small>All three translations are required to publish.</small>
    </div>
  );
}
