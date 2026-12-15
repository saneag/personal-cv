'use client';
import { Plus } from 'lucide-react';
import { blank, type Path } from '@/lib/admin-helpers';
import { parrotGroups, parrotLabels } from '@/lib/parrot-lines';
import type { Locale } from '@/lib/schema';
import { admin } from '@/lib/styles';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useEditor } from './context';
import { EntryControls } from './entry-controls';

type Phrase = Record<Locale, string>;
type Parrot = Record<string, Phrase[]>;

function PhraseRow({ list, index, path }: { list: Phrase[]; index: number; path: Path }) {
  const { locale, update } = useEditor();
  return (
    <div className="mb-2 flex items-center gap-1 [&_button]:size-7">
      <Input
        aria-label={`Phrase ${index + 1}`}
        className="flex-1 text-[13px]"
        maxLength={120}
        value={list[index][locale]}
        onChange={(e) => update([...path, index, locale], e.target.value)}
      />
      <EntryControls
        list={list}
        item={list[index]}
        index={index}
        path={path}
        accordionKey={undefined}
      />
    </div>
  );
}

export function ParrotFields({ value, path }: { value: Parrot; path: Path }) {
  const { update } = useEditor();
  return (
    <Accordion type="multiple">
      {parrotGroups.map((group) => {
        const list = value[group] ?? [];
        const groupPath = [...path, group];
        return (
          <AccordionItem value={group} className={admin.item} key={group}>
            <AccordionTrigger className="items-center py-1 hover:no-underline">
              <span className="flex items-center gap-2">
                <strong>{parrotLabels[group]}</strong>
                <Badge variant="secondary" className="bg-foreground/15">
                  {list.length}
                </Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent className="pt-3">
              {list.map((_, i) => (
                <PhraseRow key={i} list={list} index={i} path={groupPath} />
              ))}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => update(groupPath, [...list, blank(list[0])])}
              >
                <Plus size={13} /> Add phrase
              </Button>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
