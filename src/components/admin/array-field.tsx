'use client';
import {
  accordionKeys,
  entrySubtitle,
  entryTitle,
  isGallery,
  type Path,
} from '@/lib/admin-helpers';
import { admin } from '@/lib/styles';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Badge } from '../ui/badge';
import { ArrayHeader } from './array-header';
import { useEditor } from './context';
import { EntryControls } from './entry-controls';
import { Fields } from './fields';

interface Props {
  value: unknown[];
  path: Path;
  id: string;
}

function AccordionEntries({ value, path, id, name }: Props & { name: string }) {
  const { openItems, changeOpen } = useEditor();
  return (
    <Accordion
      type="multiple"
      value={(openItems[name] ?? []).flatMap((isOpen, n) => (isOpen ? [String(n)] : []))}
      onValueChange={(ids) =>
        changeOpen(name, value.length, (state) => {
          state.fill(false);
          for (const n of ids) state[Number(n)] = true;
        })
      }
    >
      {value.map((item, i) => (
        <AccordionItem value={String(i)} className={admin.item} key={id + i}>
          <div className={admin.itemControls}>
            <AccordionTrigger className="flex-row-reverse items-center justify-end gap-3 py-1 hover:no-underline">
              <span className="flex min-w-0 items-center gap-2">
                <strong>{entryTitle(item, i)}</strong>
                {entrySubtitle(item) && (
                  <span className="truncate text-sm font-normal text-muted-foreground">
                    {entrySubtitle(item)}
                  </span>
                )}
                {(item as { visible?: boolean }).visible === false && (
                  <Badge variant="secondary" className="bg-foreground/15">
                    Hidden
                  </Badge>
                )}
              </span>
            </AccordionTrigger>
            <EntryControls list={value} item={item} index={i} path={path} accordionKey={name} />
          </div>
          <AccordionContent>
            <Fields value={item} path={[...path, i]} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function PlainEntries({ value, path, id, name }: Props & { name: string }) {
  return (
    <div className={isGallery(name) ? admin.galleryRow : undefined}>
      {value.map((item, i) => (
        <div
          className={
            typeof item === 'object'
              ? admin.item
              : isGallery(name)
                ? admin.galleryItem
                : admin.listItem
          }
          key={id + i}
        >
          <div className={admin.itemControls}>
            {typeof item === 'object' && <strong>{entryTitle(item, i)}</strong>}
            <EntryControls
              list={value}
              item={item}
              index={i}
              path={path}
              accordionKey={undefined}
            />
          </div>
          <Fields value={item} path={[...path, i]} />
        </div>
      ))}
    </div>
  );
}

export function ArrayField({ value, path, id }: Props) {
  const name = String(path.at(-1) || '');
  return (
    <div>
      <ArrayHeader value={value} path={path} name={name} />
      {accordionKeys.includes(name) ? (
        <AccordionEntries value={value} path={path} id={id} name={name} />
      ) : (
        <PlainEntries value={value} path={path} id={id} name={name} />
      )}
    </div>
  );
}
