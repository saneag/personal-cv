'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

function format(value?: string) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'medium' }).format(date)
    : 'unknown';
}

export function LocalTime({ value }: { value?: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () => format(value),
    () => null,
  );

  return <span suppressHydrationWarning>{text ?? ' '}</span>;
}
