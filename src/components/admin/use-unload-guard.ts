'use client';
import { useEffect, type RefObject } from 'react';

// Warns before the tab closes and intercepts reload shortcuts while there are unsaved changes.
export function useUnloadGuard(
  dirty: boolean,
  skipPrompt: RefObject<boolean>,
  leave: (go: () => void) => void,
) {
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty && !skipPrompt.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty, skipPrompt]);
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: KeyboardEvent) => {
      const reload = e.key === 'F5' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'r');
      if (!reload) return;
      e.preventDefault();
      leave(() => window.location.reload());
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [dirty, leave]);
}
