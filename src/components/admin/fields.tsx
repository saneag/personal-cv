'use client';
import { human, type Path } from '@/lib/admin-helpers';
import { admin } from '@/lib/styles';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { ArrayField } from './array-field';
import { useEditor } from './context';
import { ParrotFields } from './parrot-fields';
import { StringField } from './string-field';
import { isTranslation, TranslationField } from './translation-field';

function BooleanField({ value, path, id }: { value: boolean; path: Path; id: string }) {
  const { update } = useEditor();
  const key = String(path.at(-1) || '');
  if (path[0] === 'projects' && (key === 'featured' || key === 'visible')) return null;
  return (
    <div className={admin.switch}>
      <Switch id={id} checked={value} onCheckedChange={(checked) => update(path, checked)} />
      <Label htmlFor={id}>
        {key === 'available' ? 'Available for new opportunities' : human(key)}
      </Label>
    </div>
  );
}

export function Fields({ value, path }: { value: unknown; path: Path }) {
  const id = 'field-' + path.join('-');
  if (isTranslation(value)) return <TranslationField value={value} path={path} id={id} />;
  if (Array.isArray(value)) return <ArrayField value={value} path={path} id={id} />;
  if (typeof value === 'boolean') return <BooleanField value={value} path={path} id={id} />;
  if (typeof value === 'string') return <StringField value={value} path={path} id={id} />;
  if (path.length === 1 && path[0] === 'parrot' && value && typeof value === 'object')
    return (
      <ParrotFields value={value as Parameters<typeof ParrotFields>[0]['value']} path={path} />
    );
  if (value && typeof value === 'object')
    return (
      <>
        {Object.entries(value).map(([key, child]) => (
          <Fields key={key} value={child} path={[...path, key]} />
        ))}
      </>
    );
  return null;
}
