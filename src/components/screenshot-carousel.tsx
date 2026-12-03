'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { labels } from '@/lib/i18n';
import type { Locale } from '@/lib/schema';
import { ImageLightbox } from './image-lightbox';

export function ScreenshotCarousel({
  images,
  name,
  locale,
  preview = false,
  lazy = false,
}: {
  images: string[];
  name: string;
  locale: Locale;
  preview?: boolean;
  lazy?: boolean;
}) {
  const t = labels[locale];
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true, index: 0 });
  const [dragging, setDragging] = useState(false);
  const [ready, setReady] = useState(false);

  function active() {
    const el = track.current;
    if (!el) return 0;
    if (el.scrollLeft <= 4) return 0;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) return el.children.length - 1;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const d = Math.abs((c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - mid);
      if (d < dist) [best, dist] = [i, d];
    });
    return best;
  }

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      index: active(),
    });
  }, []);

  useEffect(() => {
    const imgs = lazy ? [] : Array.from(track.current?.querySelectorAll('img') ?? []);
    Promise.all(
      imgs.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))),
    ).then(() => {
      setReady(true);
      measure();
    });
  }, [measure, images.length, lazy]);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const child of Array.from(el.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [measure, images.length]);

  const drag = useRef<{ x: number; left: number } | null>(null);
  const moved = useRef(false);

  const goTo = (i: number) => {
    const slide = track.current?.children[i] as HTMLElement | undefined;
    slide?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  };

  const step = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const slide = el.firstElementChild as HTMLElement | null;
    const width = (slide?.offsetWidth ?? 280) + 20;
    el.scrollBy({ left: direction * width, behavior: 'smooth' });
  };

  const arrow =
    'absolute top-[calc(50%+28px)] z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-paper text-foreground shadow-[0_0_0_1px_var(--line),0_8px_24px_-8px_rgba(0,0,0,0.4)] transition-opacity duration-300 hover:bg-paper-alt disabled:pointer-events-none disabled:opacity-0';

  return (
    <section aria-roledescription="carousel" aria-label={t.screenshots} className="relative mt-20">
      <h2 className="mb-6 text-[24px] font-[650] tracking-[-0.035em]">{t.screenshots}</h2>
      <button
        type="button"
        aria-label={t.prevShot}
        className={arrow + ' left-3'}
        disabled={edges.start}
        onClick={() => step(-1)}
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        aria-label={t.nextShot}
        className={arrow + ' right-3'}
        disabled={edges.end}
        onClick={() => step(1)}
      >
        <ChevronRight size={20} />
      </button>
      <div
        ref={track}
        tabIndex={0}
        onScroll={measure}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse') return;
          drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
          moved.current = false;
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          if (Math.abs(e.clientX - drag.current.x) > 5) moved.current = true;
          e.currentTarget.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
        }}
        onPointerUp={() => {
          drag.current = null;
          setDragging(false);
        }}
        onPointerLeave={() => {
          drag.current = null;
          setDragging(false);
        }}
        onClickCapture={(e) => {
          if (!moved.current) return;
          moved.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          else if (e.key === 'ArrowLeft') step(-1);
          else return;
          e.preventDefault();
        }}
        className={`flex gap-5 overflow-x-auto rounded-[24px] transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'} ${dragging ? 'cursor-grabbing select-none' : 'cursor-grab snap-x snap-mandatory scroll-smooth'} pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link [&::-webkit-scrollbar]:hidden`}
      >
        {images.map((id, i) => (
          <figure
            key={id + i}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${images.length}`}
            className="m-0 shrink-0 snap-center overflow-hidden rounded-[24px] first:ml-auto last:mr-auto"
          >
            <ImageLightbox
              src={'/api/assets/' + id + (preview ? '?preview=1' : '')}
              alt={`${name} — ${t.screenshot} ${i + 1}`}
              className="block"
            >
              <img
                src={'/api/assets/' + id + (preview ? '?preview=1' : '')}
                alt={`${name} — ${t.screenshot} ${i + 1}`}
                loading={lazy ? 'lazy' : 'eager'}
                draggable={false}
                className="block h-[min(70svh,520px)] w-auto max-w-[85vw] object-contain"
              />
            </ImageLightbox>
          </figure>
        ))}
      </div>
      <div
        className={`mt-3 flex justify-center transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
      >
        {images.map((id, i) => (
          <button
            key={id + i}
            type="button"
            aria-label={`${i + 1} / ${images.length}`}
            aria-current={edges.index === i}
            onClick={() => goTo(i)}
            className="group grid size-6 place-items-center"
          >
            <span
              className={`size-2 rounded-full transition-colors ${edges.index === i ? 'bg-foreground' : 'bg-foreground/25 group-hover:bg-foreground/50'}`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
