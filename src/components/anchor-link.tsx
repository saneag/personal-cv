'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';

// Next.js skips the scroll when the hash target is already in view or the hash is unchanged,
// so same-page anchors are scrolled here and cross-page ones fall back to normal navigation.
export function AnchorLink({
  href,
  onClick,
  ...props
}: ComponentProps<typeof Link> & { href: string }) {
  const pathname = usePathname();
  return (
    <Link
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const [path, hash] = href.split('#');
        const target = hash && path === pathname ? document.getElementById(hash) : null;
        if (!target) return;
        event.preventDefault();
        history.pushState(null, '', href);
        target.scrollIntoView({ behavior: 'auto' });
      }}
      {...props}
    />
  );
}
