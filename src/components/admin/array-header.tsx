'use client';
import { Plus } from 'lucide-react';
import {
  accordionKeys,
  blank,
  human,
  isGallery,
  themedLabels,
  type Path,
} from '@/lib/admin-helpers';
import { parrotLabels, type ParrotGroup } from '@/lib/parrot-lines';
import { uploadFile } from '@/lib/admin-uploads';
import { admin } from '@/lib/styles';
import { Button } from '../ui/button';
import { useEditor } from './context';

interface Props {
  value: unknown[];
  path: Path;
  name: string;
}

function GalleryAdd({ value, path }: Pick<Props, 'value' | 'path'>) {
  const { busy, task, update, setMessage } = useEditor();
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        disabled={busy}
        onClick={(e) => (e.currentTarget.nextElementSibling as HTMLInputElement).click()}
      >
        <Plus size={13} /> Add
      </Button>
      <input
        type="file"
        hidden
        multiple
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (!files.length) return;
          task(async () => {
            const ids: string[] = [];
            try {
              for (const file of files) ids.push(await uploadFile(file, 'image'));
            } finally {
              if (ids.length) update(path, [...value, ...ids]);
            }
            setMessage(
              `${ids.length} screenshot${ids.length > 1 ? 's' : ''} uploaded. Save the draft to keep ${ids.length > 1 ? 'them' : 'it'}.`,
            );
          });
        }}
      />
    </>
  );
}

function EntryAdd({ value, path, name }: Props) {
  const { initial, update, changeOpen } = useEditor();
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => {
        const accordion = accordionKeys.includes(name);
        const template =
          value[0] ?? (accordion ? (initial as unknown as Record<string, unknown[]>)[name][0] : '');
        update(path, [...value, blank(template)]);
        if (accordion) changeOpen(name, value.length, (open) => open.push(true));
      }}
    >
      <Plus size={13} /> Add
    </Button>
  );
}

function label({ name, path }: Props) {
  if (path[0] === 'parrot') return parrotLabels[name as ParrotGroup] ?? human(name);
  return themedLabels[name] ?? human(name);
}

export function ArrayHeader(props: Props) {
  return (
    <div className={admin.arrayHead}>
      <h3>{label(props)}</h3>
      {isGallery(props.name) ? <GalleryAdd {...props} /> : <EntryAdd {...props} />}
    </div>
  );
}
