'use client';
import { usePathname, useRouter } from 'next/navigation';
import { locales, type Locale } from '@/lib/schema';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const names: Record<Locale, string> = { en: 'English', ro: 'Română', ru: 'Русский' };

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const path = usePathname();
  const router = useRouter();
  return (
    <Select
      value={locale}
      onValueChange={(l) =>
        router.push(path.replace(new RegExp('/' + locale + '(?=/|$)'), '/' + l))
      }
    >
      <SelectTrigger
        size="sm"
        aria-label="Language"
        className="h-7 gap-1 rounded-full border-0 bg-white/12 px-3 text-[11px] font-medium text-[#d2d2d7] shadow-none hover:bg-white/20 dark:bg-white/12 dark:hover:bg-white/20 [&_svg]:text-[#f5f5f7]! [&_svg]:opacity-100!"
      >
        <SelectValue>{locale.toUpperCase()}</SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        {locales.map((l) => (
          <SelectItem key={l} value={l} lang={l}>
            {names[l]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
