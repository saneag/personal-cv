'use client';

import { useEffect, useState } from 'react';

export function LocalTime({ value }: { value?: string }) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const date = value ? new Date(value) : null;
    setText(
      date && !Number.isNaN(date.getTime())
        ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'medium' }).format(
            date,
          )
        : 'unknown',
    );
  }, [value]);

  return <span suppressHydrationWarning>{text ?? '\u00a0'}</span>;
}
