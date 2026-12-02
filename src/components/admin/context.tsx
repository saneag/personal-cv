'use client';
import { createContext, useContext } from 'react';
import type { Locale, Portfolio } from '@/lib/schema';
import type { Confirmation, Path } from '@/lib/admin-helpers';

export interface EditorApi {
  initial: Portfolio;
  locale: Locale;
  busy: boolean;
  openItems: Record<string, boolean[]>;
  update: (path: Path, value: unknown) => void;
  changeOpen: (key: string, length: number, change: (open: boolean[]) => void) => void;
  task: (fn: () => Promise<void>) => Promise<boolean>;
  ask: (next: Confirmation) => void;
  setMessage: (message: string) => void;
  setError: (error: boolean) => void;
}

const EditorContext = createContext<EditorApi | null>(null);

export const EditorProvider = EditorContext.Provider;

export function useEditor() {
  const api = useContext(EditorContext);
  if (!api) throw new Error('useEditor must be used inside EditorProvider');
  return api;
}
