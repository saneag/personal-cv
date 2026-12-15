'use client';
import type { Locale } from '@/lib/schema';
import { languageLevels, matchLevel } from '@/lib/language-levels';
import { human, type Path } from '@/lib/admin-helpers';
import { admin } from '@/lib/styles';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { useEditor } from './context';

type Translations = Record<Locale, string>;

export function isTranslation(value: unknown): value is Translations {
  return Boolean(
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    'en' in value &&
    'ro' in value &&
    'ru' in value,
  );
}

function LevelSelect({ value, path, id }: { value: Translations; path: Path; id: string }) {
  const { update } = useEditor();
  const match = matchLevel(value);
  return (
    <div className={admin.field}>
      <Label htmlFor={id}>Level</Label>
      <Select
        value={value.en}
        onValueChange={(en) => {
          const next = languageLevels.find((level) => level.en === en);
          if (next) update(path, { ...next });
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Select a level" />
        </SelectTrigger>
        <SelectContent>
          {!match && value.en && <SelectItem value={value.en}>{value.en}</SelectItem>}
          {languageLevels.map((level) => (
            <SelectItem key={level.en} value={level.en}>
              {level.en}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function TranslationField({
  value,
  path,
  id,
}: {
  value: Translations;
  path: Path;
  id: string;
}) {
  const { locale, update } = useEditor();
  const key = String(path.at(-1) || '');
  if (path[0] === 'languages' && key === 'level')
    return <LevelSelect value={value} path={path} id={id} />;
  return (
    <div className={admin.field}>
      <Label htmlFor={id}>{path[0] === 'parrot' ? 'Phrase' : human(key)}</Label>
      <Textarea
        id={id}
        rows={value[locale].length > 180 ? 5 : 2}
        value={value[locale]}
        onChange={(e) => update([...path, locale], e.target.value)}
      />
    </div>
  );
}
