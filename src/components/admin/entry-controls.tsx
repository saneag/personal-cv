'use client';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ImageUp, Trash2 } from 'lucide-react';
import { human, isGallery, type Path } from '@/lib/admin-helpers';
import { uploadFile } from '@/lib/admin-uploads';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { useEditor } from './context';

interface Props {
  list: unknown[];
  item: unknown;
  index: number;
  path: Path;
  accordionKey: string | undefined;
}

function ReplaceScreenshot({ index, path }: Pick<Props, 'index' | 'path'>) {
  const { busy, task, update, setMessage } = useEditor();
  return (
    <>
      <Button
        aria-label="Replace screenshot"
        variant="ghost"
        size="icon"
        disabled={busy}
        onClick={(e) => (e.currentTarget.nextElementSibling as HTMLInputElement).click()}
      >
        <ImageUp size={14} />
      </Button>
      <input
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file)
            task(async () => {
              update([...path, index], await uploadFile(file, 'image'));
              setMessage('Screenshot replaced. Save the draft to keep it.');
            });
        }}
      />
    </>
  );
}

export function EntryControls({ list, item, index: i, path, accordionKey }: Props) {
  const { update, changeOpen, ask } = useEditor();
  const horizontal = isGallery(path[path.length - 1]);
  const project = accordionKey === 'projects' ? (item as Record<string, unknown>) : undefined;

  function swap(other: number) {
    const next = [...list];
    [next[other], next[i]] = [next[i], next[other]];
    update(path, next);
    if (accordionKey)
      changeOpen(accordionKey, list.length, (state) => {
        [state[other], state[i]] = [state[i], state[other]];
      });
  }
  function remove() {
    update(
      path,
      list.filter((_, n) => n !== i),
    );
    if (accordionKey) changeOpen(accordionKey, list.length, (state) => state.splice(i, 1));
  }

  return (
    <>
      {project &&
        (['featured', 'visible'] as const).map((flag) => (
          <label
            key={flag}
            className="mr-2 flex items-center gap-1.5 text-[12px] whitespace-nowrap"
          >
            <Switch
              checked={project[flag] === true}
              onCheckedChange={(checked) => update([...path, i, flag], checked)}
            />
            {human(flag)}
          </label>
        ))}
      <Button
        aria-label={horizontal ? 'Move left' : 'Move up'}
        variant="ghost"
        size="icon"
        disabled={i === 0}
        onClick={() => swap(i - 1)}
      >
        {horizontal ? <ArrowLeft size={14} /> : <ArrowUp size={14} />}
      </Button>
      <Button
        aria-label={horizontal ? 'Move right' : 'Move down'}
        variant="ghost"
        size="icon"
        disabled={i === list.length - 1}
        onClick={() => swap(i + 1)}
      >
        {horizontal ? <ArrowRight size={14} /> : <ArrowDown size={14} />}
      </Button>
      {horizontal && <ReplaceScreenshot index={i} path={path} />}
      <Button
        aria-label="Remove entry"
        variant="ghost"
        size="icon"
        onClick={() =>
          typeof item === 'string' || path[0] === 'parrot'
            ? remove()
            : ask({
                title: 'Remove this entry?',
                description: 'It is removed from the draft. Undo can bring it back.',
                action: 'Remove entry',
                run: remove,
              })
        }
      >
        <Trash2 size={14} />
      </Button>
    </>
  );
}
