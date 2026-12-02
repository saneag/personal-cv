'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale, Portfolio } from '@/lib/schema';
import { canMerge, emptyHistory, record, redo, undo, type History } from '@/lib/history';
import { postContent } from '@/lib/admin-api';
import { useUnloadGuard } from './use-unload-guard';
import { titles, type Confirmation, type Path } from '@/lib/admin-helpers';

interface Options {
  initial: Portfolio;
  initialPublished: Portfolio;
  initialRevision: number;
  initialSection: string;
}

export function useAdminEditor({
  initial,
  initialPublished,
  initialRevision,
  initialSection,
}: Options) {
  const [data, setData] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [published, setPublished] = useState(initialPublished);
  const [history, setHistory] = useState<History<Portfolio>>(emptyHistory);
  const [revision, setRevision] = useState(initialRevision);
  const [section, setSection] = useState(
    Object.hasOwn(titles, initialSection) ? initialSection : 'profile',
  );
  const [locale, setLocale] = useState<Locale>('en');
  const [busy, setBusy] = useState(false);
  const [openItems, setOpenItems] = useState<Record<string, boolean[]>>({});
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const lastEdit = useRef({ key: '', time: 0 });
  const skipUnloadPrompt = useRef(false);
  const dirty = useMemo(() => JSON.stringify(data) !== JSON.stringify(saved), [data, saved]);
  const unpublished = useMemo(
    () => JSON.stringify(saved) !== JSON.stringify(published),
    [saved, published],
  );
  function openSection(key: string) {
    setSection(key);
    const url = new URL(window.location.href);
    url.searchParams.set('section', key);
    url.hash = '';
    window.history.replaceState(null, '', url);
  }
  function update(path: Path, value: unknown) {
    const next = structuredClone(data);
    let target: unknown = next;
    for (const key of path.slice(0, -1)) target = (target as Record<string, unknown>)[key];
    (target as Record<string, unknown>)[path.at(-1)!] = value;
    const now = Date.now();
    const key = typeof value === 'string' ? path.join('.') : undefined;
    const merge = canMerge(lastEdit.current, key, now);
    lastEdit.current = { key: key ?? '', time: now };
    setHistory((previous) => record(previous, data, merge));
    setData(next);
    setMessage('');
  }
  function changeOpen(key: string, length: number, change: (open: boolean[]) => void) {
    setOpenItems((previous) => {
      const next = Array.from({ length }, (_, n) => Boolean(previous[key]?.[n]));
      change(next);
      return { ...previous, [key]: next };
    });
  }
  function step(direction: typeof undo | typeof redo) {
    const result = direction(history, data);
    if (!result) return;
    lastEdit.current = { key: '', time: 0 };
    setHistory(result.history);
    setData(result.value);
    setError(false);
    setMessage('');
  }
  async function task(fn: () => Promise<void>) {
    setBusy(true);
    setError(false);
    setMessage('');
    try {
      await fn();
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Something went wrong');
      setError(true);
      return false;
    } finally {
      setBusy(false);
    }
  }
  function save(action: 'save' | 'publish') {
    return task(async () => {
      const result = await postContent({
        action,
        revision,
        ...(action === 'save' ? { data } : {}),
      });
      setRevision(result.revision);
      if (action === 'save') setSaved(data);
      else setPublished(saved);
      setMessage(
        action === 'save'
          ? 'Draft saved. The live portfolio is unchanged.'
          : 'Published. The live portfolio will load this version on its next request.',
      );
    });
  }
  function ask(next: Confirmation) {
    setConfirmation(next);
    setConfirmOpen(true);
  }
  function leaveWith(go: () => void) {
    const proceed = () => {
      skipUnloadPrompt.current = true;
      go();
    };
    ask({
      title: 'You have unsaved changes',
      description: 'Save them as a draft first, or discard them.',
      action: 'Save draft',
      run: async () => {
        if (await save('save')) proceed();
      },
      alternative: { label: 'Discard changes', run: proceed },
    });
  }
  const leaveRef = useRef(leaveWith);
  useEffect(() => {
    leaveRef.current = leaveWith;
  });
  useUnloadGuard(dirty, skipUnloadPrompt, (go) => leaveRef.current(go));
  function discardChanges() {
    ask({
      title: 'Discard unsaved changes?',
      description: 'The editor goes back to the last saved draft. Undo can bring the changes back.',
      action: 'Discard changes',
      run: () => {
        setHistory((previous) => record(previous, data, false));
        lastEdit.current = { key: '', time: 0 };
        setData(saved);
        setError(false);
        setMessage('Unsaved changes discarded. Use Undo to bring them back.');
      },
    });
  }
  function resetToPublished() {
    ask({
      title: 'Reset the draft to the published version?',
      description: 'All draft edits, saved or not, are lost. The live portfolio does not change.',
      action: 'Reset draft',
      run: () =>
        task(async () => {
          const result = await postContent({ action: 'reset', revision });
          setData(result.data);
          setSaved(result.data);
          setPublished(result.data);
          setRevision(result.revision);
          setHistory(emptyHistory());
          setMessage('Draft reset to the published version.');
        }),
    });
  }
  return {
    data,
    history,
    revision,
    section,
    locale,
    setLocale,
    busy,
    openItems,
    message,
    error,
    confirmation,
    confirmOpen,
    setConfirmOpen,
    dirty,
    unpublished,
    setMessage,
    setError,
    update,
    changeOpen,
    step,
    task,
    save,
    ask,
    leaveWith,
    discardChanges,
    resetToPublished,
    openSection,
  };
}
