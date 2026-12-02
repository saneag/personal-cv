'use client';
import { Check, CircleX, ExternalLink, Redo2, RotateCcw, Save, Undo2 } from 'lucide-react';
import type { Locale } from '@/lib/schema';
import { Hint } from '../admin-fields';
import { Button } from '../ui/button';

export interface ActionState {
  busy: boolean;
  dirty: boolean;
  unpublished: boolean;
  canUndo: boolean;
  canRedo: boolean;
  locale: Locale;
}

export interface ActionHandlers {
  onReset: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onPreviewBlocked: () => void;
  onDiscard: () => void;
  onSave: () => void;
  onPublish: () => void;
}

const noChanges = 'There are no unsaved changes';

function publishHint(dirty: boolean, unpublished: boolean) {
  if (dirty) return 'Save your draft before publishing';
  return unpublished ? undefined : 'The published version is already up to date';
}

export function ActionButtons({
  busy,
  dirty,
  unpublished,
  canUndo,
  canRedo,
  locale,
  onReset,
  onUndo,
  onRedo,
  onPreviewBlocked,
  onDiscard,
  onSave,
  onPublish,
}: ActionState & ActionHandlers) {
  return (
    <>
      <Button variant="ghost" data-action="reset" disabled={busy} onClick={onReset}>
        <RotateCcw size={14} /> Reset to published
      </Button>
      <Hint text="Undo">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Undo"
          disabled={busy || !canUndo}
          onClick={onUndo}
        >
          <Undo2 size={14} />
          <span className="sr-only">Undo</span>
        </Button>
      </Hint>
      <Hint text="Redo">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Redo"
          disabled={busy || !canRedo}
          onClick={onRedo}
        >
          <Redo2 size={14} />
          <span className="sr-only">Redo</span>
        </Button>
      </Hint>
      <Hint text={dirty ? 'Save your draft to preview it' : undefined}>
        <Button variant="secondary" asChild>
          <a
            href={'/admin/preview/' + locale}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={dirty || undefined}
            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-background"
            onClick={(e) => {
              if (!dirty) return;
              e.preventDefault();
              onPreviewBlocked();
            }}
          >
            <ExternalLink size={14} /> Preview
          </a>
        </Button>
      </Hint>
      <Hint text={dirty ? undefined : noChanges}>
        <Button variant="secondary" disabled={busy || !dirty} onClick={onDiscard}>
          <CircleX size={14} /> Discard changes
        </Button>
      </Hint>
      <Hint text={dirty ? undefined : noChanges}>
        <Button variant="secondary" disabled={busy || !dirty} onClick={onSave}>
          <Save size={14} /> Save draft
        </Button>
      </Hint>
      <Hint text={publishHint(dirty, unpublished)}>
        <Button disabled={busy || dirty || !unpublished} onClick={onPublish}>
          <Check size={14} /> Publish
        </Button>
      </Hint>
    </>
  );
}
