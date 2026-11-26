'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';

// Next.js skips scrolling when the target is already on screen, so the logo handles "already home" itself.
export function HomeLink({ href, onClick, ...props }: ComponentProps<typeof Link>) {
  const pathname = usePathname();
  return (
    <Link
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || pathname !== href) return;
        event.preventDefault();
        history.replaceState(null, '', href);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      {...props}
    />
  );
}
