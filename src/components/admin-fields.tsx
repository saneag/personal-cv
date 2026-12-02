'use client';
import { useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { ImageLightbox } from './image-lightbox';
import { imageTypes } from '@/lib/admin-uploads';
import { cn } from '@/lib/utils';
export function Hint({ text, children }: { text?: string; children: React.ReactNode }) {
  if (!text) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex" tabIndex={0}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  );
}
export function ImageDropzone({
  id,
  value,
  busy,
  onFile,
  onRemove,
  accept = imageTypes,
  noun = 'screenshot',
  preview,
}: {
  id: string;
  value: string;
  busy: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
  accept?: string[];
  noun?: string;
  preview?: React.ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  function pick(file: File | undefined) {
    if (file && !busy && accept.includes(file.type)) onFile(file);
  }
  return (
    <div
      role="button"
      tabIndex={busy ? -1 : 0}
      aria-label={(value ? 'Replace ' : 'Upload ') + noun}
      aria-disabled={busy}
      className={cn(
        'relative flex min-h-[160px] cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-foreground/20 text-center text-[13px] text-muted-foreground transition-colors hover:border-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        dragging && 'border-solid border-primary bg-primary/10',
        busy && 'pointer-events-none opacity-60',
      )}
      onClick={() => input.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          input.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        pick(e.dataTransfer.files[0]);
      }}
    >
      <input
        ref={input}
        id={id}
        type="file"
        hidden
        accept={accept.join(',')}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          pick(file);
        }}
      />
      {value ? (
        <>
          {preview ?? (
            <ImageLightbox
              src={'/api/assets/' + value + '?preview=1'}
              alt="Draft screenshot"
              className="block w-full"
            >
              <img
                className="max-h-[260px] w-full object-contain"
                src={'/api/assets/' + value + '?preview=1'}
                alt="Draft screenshot"
              />
            </ImageLightbox>
          )}
          <Button
            aria-label={'Remove ' + noun}
            variant="secondary"
            size="icon"
            className="absolute top-2 right-2 size-8"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
          >
            <Trash2 size={14} />
          </Button>
        </>
      ) : (
        <span className="flex flex-col items-center gap-2 p-6">
          <Upload size={20} />
          <span>
            <strong className="font-medium text-foreground">Drag and drop</strong> {'a ' + noun}{' '}
            here, or click to choose
          </span>
        </span>
      )}
    </div>
  );
}
