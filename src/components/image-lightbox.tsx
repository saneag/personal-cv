'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { X } from 'lucide-react';

const MAX_SCALE = 5;

type View = { scale: number; x: number; y: number };

function ZoomableImage({
  src,
  alt,
  onBackdropClick,
}: {
  src: string;
  alt: string;
  onBackdropClick: () => void;
}) {
  const stage = React.useRef<HTMLDivElement>(null);
  const img = React.useRef<HTMLImageElement>(null);
  const [view, setView] = React.useState<View>({ scale: 1, x: 0, y: 0 });
  const [gesturing, setGesturing] = React.useState(false);
  const pointers = React.useRef(new Map<number, { x: number; y: number }>());
  const start = React.useRef({ x: 0, y: 0, dist: 0, view });
  const moved = React.useRef(false);

  const clamp = React.useCallback((v: View): View => {
    const el = img.current;
    if (!el || v.scale <= 1) return { scale: Math.max(1, v.scale), x: 0, y: 0 };
    const mx = Math.max(0, (el.offsetWidth * v.scale - (stage.current?.clientWidth ?? 0)) / 2);
    const my = Math.max(0, (el.offsetHeight * v.scale - (stage.current?.clientHeight ?? 0)) / 2);
    return {
      scale: Math.min(MAX_SCALE, v.scale),
      x: Math.min(mx, Math.max(-mx, v.x)),
      y: Math.min(my, Math.max(-my, v.y)),
    };
  }, []);

  // Zooms to `scale`, keeping the point (px, py) relative to the stage centre fixed.
  const zoomAt = React.useCallback(
    (v: View, scale: number, px: number, py: number): View => {
      const ratio = Math.min(MAX_SCALE, Math.max(1, scale)) / v.scale;
      return clamp({
        scale: v.scale * ratio,
        x: px - (px - v.x) * ratio,
        y: py - (py - v.y) * ratio,
      });
    },
    [clamp],
  );

  const centre = (cx: number, cy: number) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: cx - r.left - r.width / 2, y: cy - r.top - r.height / 2 };
  };

  const distance = () => {
    const [a, b] = Array.from(pointers.current.values());
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  React.useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const c = centre(e.clientX, e.clientY);
      setView((v) => zoomAt(v, v.scale * Math.exp(-e.deltaY * 0.0015), c.x, c.y));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  return (
    <div
      ref={stage}
      className="absolute inset-0 flex touch-none items-center justify-center overflow-hidden p-4 select-none"
      onPointerDown={(e) => {
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        e.currentTarget.setPointerCapture(e.pointerId);
        moved.current = false;
        setGesturing(true);
        start.current = { x: e.clientX, y: e.clientY, dist: 0, view };
        if (pointers.current.size === 2) {
          start.current.dist = distance();
          start.current.view = view;
        }
      }}
      onPointerMove={(e) => {
        const p = pointers.current.get(e.pointerId);
        if (!p) return;
        p.x = e.clientX;
        p.y = e.clientY;
        if (pointers.current.size === 2) {
          moved.current = true;
          const [a, b] = Array.from(pointers.current.values());
          const c = centre((a.x + b.x) / 2, (a.y + b.y) / 2);
          setView(
            zoomAt(
              start.current.view,
              start.current.view.scale * (distance() / start.current.dist),
              c.x,
              c.y,
            ),
          );
          return;
        }
        const dx = e.clientX - start.current.x;
        const dy = e.clientY - start.current.y;
        if (Math.hypot(dx, dy) > 5) moved.current = true;
        if (moved.current && start.current.view.scale > 1) {
          setView(
            clamp({
              scale: start.current.view.scale,
              x: start.current.view.x + dx,
              y: start.current.view.y + dy,
            }),
          );
        }
      }}
      onPointerUp={(e) => {
        const wasSingle = pointers.current.size === 1;
        pointers.current.delete(e.pointerId);
        if (pointers.current.size === 1) {
          const [rest] = Array.from(pointers.current.values());
          start.current = { x: rest.x, y: rest.y, dist: 0, view };
          moved.current = true;
          return;
        }
        if (pointers.current.size > 0) return;
        setGesturing(false);
        if (!wasSingle || moved.current) return;
        onBackdropClick();
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size === 0) setGesturing(false);
      }}
    >
      <img
        ref={img}
        src={src}
        alt={alt}
        draggable={false}
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        className={cn(
          'max-h-full max-w-full rounded-lg object-contain shadow-2xl',
          view.scale > 1 && 'cursor-grab',
          !gesturing && 'transition-transform duration-200',
        )}
      />
    </div>
  );
}

/**
 * Wraps a thumbnail so clicking it opens the image full-size in a dialog.
 * Stops propagation so it also works inside clickable containers (e.g. the
 * admin screenshot dropzone, which opens a file picker on click).
 */
export function ImageLightbox({
  src,
  alt,
  className,
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={'View full size: ' + alt}
          className={cn('cursor-zoom-in', className)}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed inset-0 z-50 focus:outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogPrimitive.Title className="sr-only">{alt}</DialogPrimitive.Title>
          <ZoomableImage src={src} alt={alt} onBackdropClick={() => setOpen(false)} />
          <DialogPrimitive.Close
            aria-label="Close"
            className="absolute top-4 right-4 z-10 flex size-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
          >
            <X size={16} />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
