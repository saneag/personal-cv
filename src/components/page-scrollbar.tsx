'use client';

import { useEffect, useRef, useState } from 'react';

const MIN_THUMB = 36;

export function PageScrollbar() {
  const thumbRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);
  const hideTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const root = document.documentElement;
    const thumb = thumbRef.current!;

    const update = () => {
      const { scrollHeight, clientHeight, scrollTop } = root;
      const scrollable = scrollHeight > clientHeight + 1;
      setVisible(scrollable);
      if (!scrollable) return;
      const size = Math.max(MIN_THUMB, (clientHeight / scrollHeight) * clientHeight);
      const top = (scrollTop / (scrollHeight - clientHeight)) * (clientHeight - size);
      thumb.style.height = `${size}px`;
      thumb.style.transform = `translateY(${top}px)`;
    };
    const reveal = () => {
      update();
      setActive(true);
      window.clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(() => setActive(false), 1200);
    };

    update();
    window.addEventListener('scroll', reveal, { passive: true });
    window.addEventListener('resize', update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => {
      window.removeEventListener('scroll', reveal);
      window.removeEventListener('resize', update);
      observer.disconnect();
      window.clearTimeout(hideTimer.current);
    };
  }, []);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const root = document.documentElement;
    const thumb = event.currentTarget;
    const startY = event.clientY;
    const startScroll = root.scrollTop;
    const ratio =
      (root.scrollHeight - root.clientHeight) / (root.clientHeight - thumb.offsetHeight);
    thumb.setPointerCapture(event.pointerId);
    root.style.scrollBehavior = 'auto';
    setActive(true);
    const move = (e: PointerEvent) => {
      root.scrollTop = startScroll + (e.clientY - startY) * ratio;
    };
    const up = () => {
      thumb.removeEventListener('pointermove', move);
      thumb.removeEventListener('pointerup', up);
      thumb.removeEventListener('pointercancel', up);
      root.style.scrollBehavior = '';
      setActive(false);
    };
    thumb.addEventListener('pointermove', move);
    thumb.addEventListener('pointerup', up);
    thumb.addEventListener('pointercancel', up);
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 right-0 z-[100] w-3 mix-blend-difference"
      hidden={!visible}
    >
      <div
        ref={thumbRef}
        onPointerDown={onPointerDown}
        onPointerEnter={() => setActive(true)}
        onPointerLeave={() => setActive(false)}
        className={`pointer-events-auto absolute right-[2px] w-[6px] touch-none rounded-full bg-white/55 transition-[opacity,width,background-color] duration-300 hover:w-2 hover:bg-white/85 ${active ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
