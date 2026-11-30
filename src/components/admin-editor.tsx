'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { signOut } from 'next-auth/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  CircleAlert,
  CircleCheck,
  CircleX,
  ExternalLink,
  Eye,
  FileText,
  ImageUp,
  Ellipsis,
  LogOut,
  Menu,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import type { Portfolio, Locale } from '@/lib/schema';
import { canMerge, emptyHistory, record, redo, undo, type History } from '@/lib/history';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Alert, AlertDescription } from './ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from './ui/sheet';
import { Input } from './ui/input';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Switch } from './ui/switch';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { languageLevels, matchLevel } from '@/lib/language-levels';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { MonthPicker } from './month-picker';
import { ThemeToggle } from './theme-toggle';
import { ImageLightbox } from './image-lightbox';
import { admin, setupNote, wordmark } from '@/lib/styles';
import { cn } from '@/lib/utils';
type Path = (string | number)[];
interface Confirmation {
  title: string;
  description: string;
  action: string;
  run: () => unknown;
  alternative?: { label: string; run: () => void };
}
function Hint({ text, children }: { text?: string; children: React.ReactNode }) {
  if (!text) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex" tabIndex={0}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  );
}
const titles: Record<string, string> = {
  profile: 'Introduction',
  projects: 'Projects',
  experience: 'Experience',
  skills: 'Skills',
  education: 'Education',
  languages: 'Languages',
  certifications: 'Certifications',
  contact: 'Public contact',
  private: 'Private contact & CV',
};
const accordionKeys = ['projects', 'languages', 'skills', 'experience', 'certifications'];
const human = (s: string) => s.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
const isGallery = (key: unknown) => key === 'gallery' || key === 'galleryLight';
const themedLabels: Record<string, string> = {
  gallery: 'Gallery · dark theme (also the default)',
  galleryLight: 'Gallery · light theme (optional)',
  previewVideo: 'Home page preview video · dark theme (also the default)',
  previewVideoLight: 'Home page preview video · light theme (optional)',
};
function entrySubtitle(item: unknown) {
  const { role, issuer } = item as { role?: { en?: unknown }; issuer?: unknown };
  if (typeof role?.en === 'string') return role.en;
  return typeof issuer === 'string' ? issuer : '';
}
function entryTitle(item: unknown, index: number) {
  const entry = item as { name?: unknown; company?: unknown; title?: unknown };
  for (const value of [entry.name, entry.company, entry.title]) {
    if (typeof value === 'string' && value) return value;
    if (
      value &&
      typeof value === 'object' &&
      'en' in value &&
      typeof value.en === 'string' &&
      value.en
    )
      return value.en;
  }
  return 'Entry ' + (index + 1);
}
function blank(value: unknown): unknown {
  if (typeof value === 'string') return '';
  if (typeof value === 'boolean') return true;
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, blank(v)]));
  return value;
}
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
function ImageDropzone({
  id,
  value,
  busy,
  onFile,
  onRemove,
  accept = imageTypes,
  noun = 'screenshot',
  preview,
}: {
  id: string;
  value: string;
  busy: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
  accept?: string[];
  noun?: string;
  preview?: React.ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  function pick(file: File | undefined) {
    if (file && !busy && accept.includes(file.type)) onFile(file);
  }
  return (
    <div
      role="button"
      tabIndex={busy ? -1 : 0}
      aria-label={(value ? 'Replace ' : 'Upload ') + noun}
      aria-disabled={busy}
      className={cn(
        'relative flex min-h-[160px] cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-foreground/20 text-center text-[13px] text-muted-foreground transition-colors hover:border-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        dragging && 'border-solid border-primary bg-primary/10',
        busy && 'pointer-events-none opacity-60',
      )}
      onClick={() => input.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          input.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        pick(e.dataTransfer.files[0]);
      }}
    >
      <input
        ref={input}
        id={id}
        type="file"
        hidden
        accept={accept.join(',')}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          pick(file);
        }}
      />
      {value ? (
        <>
          {preview ?? (
            <ImageLightbox
              src={'/api/assets/' + value + '?preview=1'}
              alt="Draft screenshot"
              className="block w-full"
            >
              <img
                className="max-h-[260px] w-full object-contain"
                src={'/api/assets/' + value + '?preview=1'}
                alt="Draft screenshot"
              />
            </ImageLightbox>
          )}
          <Button
            aria-label={'Remove ' + noun}
            variant="secondary"
            size="icon"
            className="absolute top-2 right-2 size-8"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
          >
            <Trash2 size={14} />
          </Button>
        </>
      ) : (
        <span className="flex flex-col items-center gap-2 p-6">
          <Upload size={20} />
          <span>
            <strong className="font-medium text-foreground">Drag and drop</strong> {'a ' + noun}{' '}
            here, or click to choose
          </span>
        </span>
      )}
    </div>
  );
}
const videoTypes = ['video/mp4', 'video/webm'];
const maxVideoBytes = 100 * 1024 * 1024;
async function uploadVideo(file: File) {
  if (file.size > maxVideoBytes) throw new Error('Video is too large. Maximum 100 MB.');
  const response = await fetch('/api/admin/videos', {
    method: 'POST',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Upload failed');
  return result.id as string;
}
function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? Math.max(1, Math.round(bytes / 1024)) + ' KB'
    : (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
async function uploadFile(file: File, kind: 'image' | 'cv') {
  const max = 5 * 1024 * 1024;
  if (file.size > max) throw new Error('File is too large. Maximum 5 MB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const uploadId = crypto.randomUUID();
  const chunkSize = 512 * 1024;
  const parts = Math.ceil(bytes.length / chunkSize);
  for (let part = 0; part < parts; part++) {
    const chunk = bytes.subarray(part * chunkSize, (part + 1) * chunkSize);
    let binary = '';
    for (let i = 0; i < chunk.length; i += 32768)
      binary += String.fromCharCode(...chunk.subarray(i, i + 32768));
    const response = await fetch('/api/admin/upload-parts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uploadId, index: part, data: btoa(binary) }),
    });
    if (!response.ok) throw new Error('Upload interrupted. Please try again.');
  }
  const response = await fetch('/api/admin/assets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, uploadId, parts }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Upload failed');
  return result.id as string;
}
export function AdminEditor({
  initial,
  initialPublished,
  initialRevision,
  initialPhone,
  initialSection,
  hasCv,
}: {
  initial: Portfolio;
  initialPublished: Portfolio;
  initialRevision: number;
  initialPhone: string;
  initialSection: string;
  hasCv: boolean;
}) {
  const [data, setData] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [published, setPublished] = useState(initialPublished);
  const [history, setHistory] = useState<History<Portfolio>>(emptyHistory);
  const lastEdit = useRef({ key: '', time: 0 });
  const [revision, setRevision] = useState(initialRevision);
  const [menuOpen, setMenuOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [section, setSection] = useState(
    Object.hasOwn(titles, initialSection) ? initialSection : 'profile',
  );
  const [locale, setLocale] = useState<Locale>('en');
  const dirty = useMemo(() => JSON.stringify(data) !== JSON.stringify(saved), [data, saved]);
  const unpublished = useMemo(
    () => JSON.stringify(saved) !== JSON.stringify(published),
    [saved, published],
  );
  const [busy, setBusy] = useState(false);
  const [openItems, setOpenItems] = useState<Record<string, boolean[]>>({});
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [phone, setPhone] = useState(initialPhone);
  const [cv, setCv] = useState(hasCv);
  const [cvOpen, setCvOpen] = useState(false);
  const [cvVersion, setCvVersion] = useState(0);
  const [cvInfo, setCvInfo] = useState<{ name: string; size: number } | null>(null);
  const [cvDragging, setCvDragging] = useState(false);
  const cvInput = useRef<HTMLInputElement>(null);
  const skipUnloadPrompt = useRef(false);
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty && !skipUnloadPrompt.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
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
      const response = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, revision, ...(action === 'save' ? { data } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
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
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: KeyboardEvent) => {
      const reload = e.key === 'F5' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'r');
      if (!reload) return;
      e.preventDefault();
      leaveRef.current(() => window.location.reload());
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [dirty]);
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
          const response = await fetch('/api/admin/content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'reset', revision }),
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error);
          setData(result.data);
          setSaved(result.data);
          setPublished(result.data);
          setRevision(result.revision);
          setHistory(emptyHistory());
          setMessage('Draft reset to the published version.');
        }),
    });
  }
  function entryControls(
    list: unknown[],
    item: unknown,
    i: number,
    path: Path,
    accordionKey: string | undefined,
  ) {
    function remove() {
      update(
        path,
        list.filter((_, n) => n !== i),
      );
      if (accordionKey) changeOpen(accordionKey, list.length, (state) => state.splice(i, 1));
    }
    const horizontal = isGallery(path[path.length - 1]);
    const project = accordionKey === 'projects' ? (item as Record<string, unknown>) : undefined;
    return (
      <>
        {project &&
          (['featured', 'visible'] as const).map((flag) => (
            <label
              key={flag}
              className="mr-2 flex items-center gap-1.5 text-[12px] whitespace-nowrap"
            >
              <Switch
                checked={project[flag] === true}
                onCheckedChange={(checked) => update([...path, i, flag], checked)}
              />
              {human(flag)}
            </label>
          ))}
        <Button
          aria-label={horizontal ? 'Move left' : 'Move up'}
          variant="ghost"
          size="icon"
          disabled={i === 0}
          onClick={() => {
            const a = [...list];
            [a[i - 1], a[i]] = [a[i], a[i - 1]];
            update(path, a);
            if (accordionKey)
              changeOpen(accordionKey, list.length, (state) => {
                [state[i - 1], state[i]] = [state[i], state[i - 1]];
              });
          }}
        >
          {horizontal ? <ArrowLeft size={14} /> : <ArrowUp size={14} />}
        </Button>
        <Button
          aria-label={horizontal ? 'Move right' : 'Move down'}
          variant="ghost"
          size="icon"
          disabled={i === list.length - 1}
          onClick={() => {
            const a = [...list];
            [a[i + 1], a[i]] = [a[i], a[i + 1]];
            update(path, a);
            if (accordionKey)
              changeOpen(accordionKey, list.length, (state) => {
                [state[i + 1], state[i]] = [state[i], state[i + 1]];
              });
          }}
        >
          {horizontal ? <ArrowRight size={14} /> : <ArrowDown size={14} />}
        </Button>
        {horizontal && (
          <>
            <Button
              aria-label="Replace screenshot"
              variant="ghost"
              size="icon"
              disabled={busy}
              onClick={(e) => (e.currentTarget.nextElementSibling as HTMLInputElement).click()}
            >
              <ImageUp size={14} />
            </Button>
            <input
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file)
                  task(async () => {
                    update([...path, i], await uploadFile(file, 'image'));
                    setMessage('Screenshot replaced. Save the draft to keep it.');
                  });
              }}
            />
          </>
        )}
        <Button
          aria-label="Remove entry"
          variant="ghost"
          size="icon"
          onClick={() =>
            typeof item === 'string'
              ? remove()
              : ask({
                  title: 'Remove this entry?',
                  description: 'It is removed from the draft. Undo can bring it back.',
                  action: 'Remove entry',
                  run: remove,
                })
          }
        >
          <Trash2 size={14} />
        </Button>
      </>
    );
  }
  function fields(value: unknown, path: Path): React.ReactNode {
    const key = String(path.at(-1) || '');
    const id = 'field-' + path.join('-');
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      'en' in value &&
      'ro' in value &&
      'ru' in value
    ) {
      const translations = value as Record<Locale, string>;
      if (path[0] === 'languages' && key === 'level') {
        const match = matchLevel(translations);
        return (
          <div className={admin.field} key={id}>
            <Label htmlFor={id}>Level</Label>
            <Select
              value={translations.en}
              onValueChange={(en) => {
                const next = languageLevels.find((level) => level.en === en);
                if (next) update(path, { ...next });
              }}
            >
              <SelectTrigger id={id} className="w-full">
                <SelectValue placeholder="Select a level" />
              </SelectTrigger>
              <SelectContent>
                {!match && translations.en && (
                  <SelectItem value={translations.en}>{translations.en}</SelectItem>
                )}
                {languageLevels.map((level) => (
                  <SelectItem key={level.en} value={level.en}>
                    {level.en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      }
      return (
        <div className={admin.field} key={id}>
          <Label htmlFor={id}>{human(key)}</Label>
          <Textarea
            id={id}
            rows={translations[locale].length > 180 ? 5 : 2}
            value={translations[locale]}
            onChange={(e) => update([...path, locale], e.target.value)}
          />
        </div>
      );
    }
    if (Array.isArray(value))
      return (
        <div key={id}>
          <div className={admin.arrayHead}>
            <h3>{themedLabels[key] ?? human(key)}</h3>
            {isGallery(key) ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  onClick={(e) => (e.currentTarget.nextElementSibling as HTMLInputElement).click()}
                >
                  <Plus size={13} /> Add
                </Button>
                <input
                  type="file"
                  hidden
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    e.target.value = '';
                    if (!files.length) return;
                    task(async () => {
                      const ids: string[] = [];
                      try {
                        for (const file of files) ids.push(await uploadFile(file, 'image'));
                      } finally {
                        if (ids.length) update(path, [...value, ...ids]);
                      }
                      setMessage(
                        `${ids.length} screenshot${ids.length > 1 ? 's' : ''} uploaded. Save the draft to keep ${ids.length > 1 ? 'them' : 'it'}.`,
                      );
                    });
                  }}
                />
              </>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const template =
                    value[0] ??
                    (key === 'projects'
                      ? initial.projects[0]
                      : key === 'experience'
                        ? initial.experience[0]
                        : key === 'skills'
                          ? initial.skills[0]
                          : key === 'languages'
                            ? initial.languages[0]
                            : key === 'certifications'
                              ? initial.certifications[0]
                              : '');
                  update(path, [...value, blank(template)]);
                  if (accordionKeys.includes(key))
                    changeOpen(key, value.length, (open) => open.push(true));
                }}
              >
                <Plus size={13} /> Add
              </Button>
            )}
          </div>
          {accordionKeys.includes(key) ? (
            <Accordion
              type="multiple"
              value={(openItems[key] ?? []).flatMap((isOpen, n) => (isOpen ? [String(n)] : []))}
              onValueChange={(ids) =>
                changeOpen(key, value.length, (state) => {
                  state.fill(false);
                  for (const n of ids) state[Number(n)] = true;
                })
              }
            >
              {value.map((item, i) => {
                const entry = item as { visible?: boolean };
                return (
                  <AccordionItem value={String(i)} className={admin.item} key={id + i}>
                    <div className={admin.itemControls}>
                      <AccordionTrigger className="flex-row-reverse items-center justify-end gap-3 py-1 hover:no-underline">
                        <span className="flex min-w-0 items-center gap-2">
                          <strong>{entryTitle(item, i)}</strong>
                          {entrySubtitle(item) && (
                            <span className="truncate text-sm font-normal text-muted-foreground">
                              {entrySubtitle(item)}
                            </span>
                          )}
                          {entry.visible === false && (
                            <Badge variant="secondary" className="bg-foreground/15">
                              Hidden
                            </Badge>
                          )}
                        </span>
                      </AccordionTrigger>
                      {entryControls(value, item, i, path, key)}
                    </div>
                    <AccordionContent>{fields(item, [...path, i])}</AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          ) : (
            <div className={isGallery(key) ? admin.galleryRow : undefined}>
              {value.map((item, i) => (
                <div
                  className={
                    typeof item === 'object'
                      ? admin.item
                      : isGallery(key)
                        ? admin.galleryItem
                        : admin.listItem
                  }
                  key={id + i}
                >
                  <div className={admin.itemControls}>
                    {typeof item === 'object' && <strong>{entryTitle(item, i)}</strong>}
                    {entryControls(value, item, i, path, undefined)}
                  </div>
                  {fields(item, [...path, i])}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    if (typeof value === 'boolean') {
      if (path[0] === 'projects' && (key === 'featured' || key === 'visible')) return null;
      return (
        <div key={id} className={admin.switch}>
          <Switch id={id} checked={value} onCheckedChange={(checked) => update(path, checked)} />
          <Label htmlFor={id}>
            {key === 'available' ? 'Available for new opportunities' : human(key)}
          </Label>
        </div>
      );
    }
    if (typeof value === 'string') {
      if (isGallery(path[path.length - 2])) {
        const src = '/api/assets/' + value + '?preview=1';
        const alt = 'Screenshot ' + (Number(key) + 1);
        return (
          <div className={admin.field} key={id}>
            <ImageLightbox src={src} alt={alt} className="block">
              <img className={admin.thumbnail} src={src} alt={alt} />
            </ImageLightbox>
          </div>
        );
      }
      if (key === 'previewVideo' || key === 'previewVideoLight')
        return (
          <div className={admin.field} key={id}>
            <Label htmlFor={id}>{themedLabels[key]} · MP4 or WebM, up to 100 MB</Label>
            <ImageDropzone
              id={id}
              value={value}
              busy={busy}
              accept={videoTypes}
              noun="video"
              preview={
                <video
                  className="max-h-[260px] w-full"
                  src={'/api/assets/' + value + '?preview=1'}
                  controls
                  muted
                  preload="metadata"
                  onClick={(e) => e.stopPropagation()}
                />
              }
              onFile={(file) =>
                task(async () => {
                  update(path, await uploadVideo(file));
                  setMessage('Video uploaded. Save the draft to keep it.');
                })
              }
              onRemove={() => update(path, '')}
            />
            <small>
              Plays muted and looped on the home page card only. Keep it short (10–20 s) and a few
              MB so the page stays fast.
            </small>
          </div>
        );
      if (key === 'image')
        return (
          <div className={admin.field} key={id}>
            <Label htmlFor={id}>Screenshot · JPEG, PNG, WebP, up to 5 MB</Label>
            <ImageDropzone
              id={id}
              value={value}
              busy={busy}
              onFile={(file) =>
                task(async () => {
                  update(path, await uploadFile(file, 'image'));
                  setMessage('Image uploaded. Save the draft to keep it.');
                })
              }
              onRemove={() => update(path, '')}
            />
          </div>
        );
      const monthField = path[0] === 'experience' && (key === 'start' || key === 'end');
      return (
        <div className={admin.field} key={id}>
          <Label htmlFor={id}>
            {monthField
              ? key === 'start'
                ? 'Start date'
                : 'End date'
              : Number.isInteger(Number(key))
                ? 'Value'
                : human(key)}
          </Label>
          {monthField ? (
            <MonthPicker
              id={id}
              value={value}
              onChange={(next) => update(path, next)}
              emptyLabel={key === 'start' ? 'Select a month' : 'Present'}
              clearLabel={key === 'end' ? 'Present (current role)' : undefined}
            />
          ) : (
            <Input id={id} value={value} onChange={(e) => update(path, e.target.value)} />
          )}
          {monthField && key === 'end' && <small>Choose Present for a current role.</small>}
          {key === 'slug' && (
            <small>Changing this changes the project URL. Keep published slugs stable.</small>
          )}
        </div>
      );
    }
    if (value && typeof value === 'object')
      return Object.entries(value).map(([k, v]) => fields(v, [...path, k]));
    return null;
  }
  function pickCv(file: File | undefined) {
    if (!file || busy) return;
    if (file.type !== 'application/pdf') {
      setError(true);
      setMessage('The CV must be a PDF file.');
      return;
    }
    task(async () => {
      await uploadFile(file, 'cv');
      setCv(true);
      setCvInfo({ name: file.name, size: file.size });
      setCvVersion((v) => v + 1);
      setMessage('Private CV updated.');
    });
  }
  return (
    <TooltipProvider>
      <div className={admin.shell}>
        <aside className={cn(admin.sidebar, admin.aside)}>
          <div className={admin.sidebarHead}>
            <a
              href="/en"
              className={wordmark}
              aria-label="Open the main page"
              onClick={(e) => {
                if (!dirty) return;
                e.preventDefault();
                leaveWith(() => window.location.assign('/en'));
              }}
            >
              ag<span>.</span>
            </a>
            <ThemeToggle locale="en" className={admin.themeToggle} />
          </div>
          <small>CONTENT WORKSPACE</small>
          <nav>
            {Object.entries(titles).map(([key, label]) => (
              <button
                key={key}
                aria-current={section === key ? 'page' : undefined}
                onClick={() => {
                  openSection(key);
                }}
              >
                {label}
              </button>
            ))}
          </nav>
          <Button
            variant="ghost"
            onClick={() => {
              if (dirty) leaveWith(() => signOut({ callbackUrl: '/admin' }));
              else signOut({ callbackUrl: '/admin' });
            }}
          >
            <LogOut size={14} /> Sign out
          </Button>
        </aside>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent className={admin.sidebar}>
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Editor sections and site link</SheetDescription>
            <div className={admin.sidebarHead}>
              <a
                href="/en"
                className={wordmark}
                aria-label="Open the main page"
                onClick={(e) => {
                  if (!dirty) return;
                  e.preventDefault();
                  setMenuOpen(false);
                  leaveWith(() => window.location.assign('/en'));
                }}
              >
                ag<span>.</span>
              </a>
              <ThemeToggle locale="en" className={admin.themeToggle} />
            </div>
            <small>CONTENT WORKSPACE</small>
            <nav>
              {Object.entries(titles).map(([key, label]) => (
                <button
                  key={key}
                  aria-current={section === key ? 'page' : undefined}
                  onClick={() => {
                    setMenuOpen(false);
                    openSection(key);
                  }}
                >
                  {label}
                </button>
              ))}
            </nav>
            <Button
              variant="ghost"
              onClick={() => {
                setMenuOpen(false);
                if (dirty) leaveWith(() => signOut({ callbackUrl: '/admin' }));
                else signOut({ callbackUrl: '/admin' });
              }}
            >
              <LogOut size={14} /> Sign out
            </Button>
          </SheetContent>
        </Sheet>
        <main className={admin.main}>
          <header className={admin.toolbar}>
            <div className="flex items-center gap-3.5">
              <Button
                variant="secondary"
                size="icon"
                className={admin.menuButton}
                aria-label="Open menu"
                onClick={() => setMenuOpen(true)}
              >
                <Menu size={16} />
              </Button>
              <div>
                <h1>{titles[section]}</h1>
                <span>
                  {dirty ? 'Unsaved changes' : 'Draft saved'} · Revision {revision}
                </span>
              </div>
            </div>
            <div className={cn(admin.toolbarActions, 'max-[600px]:hidden')}>
              <Button
                variant="ghost"
                data-action="reset"
                disabled={busy}
                onClick={resetToPublished}
              >
                <RotateCcw size={14} /> Reset to published
              </Button>
              <Hint text="Undo">
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Undo"
                  disabled={busy || history.past.length === 0}
                  onClick={() => step(undo)}
                >
                  <Undo2 size={14} />
                  <span className="sr-only">Undo</span>
                </Button>
              </Hint>
              <Hint text="Redo">
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Redo"
                  disabled={busy || history.future.length === 0}
                  onClick={() => step(redo)}
                >
                  <Redo2 size={14} />
                  <span className="sr-only">Redo</span>
                </Button>
              </Hint>
              <Hint text={dirty ? 'Save your draft to preview it' : undefined}>
                <Button variant="secondary" asChild>
                  <a
                    href={'/admin/preview/' + locale}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={dirty || undefined}
                    className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-background"
                    onClick={(e) => {
                      if (dirty) {
                        e.preventDefault();
                        setError(true);
                        setMessage('Save your draft before previewing.');
                      }
                    }}
                  >
                    <ExternalLink size={14} /> Preview
                  </a>
                </Button>
              </Hint>
              <Hint text={!dirty ? 'There are no unsaved changes' : undefined}>
                <Button variant="secondary" disabled={busy || !dirty} onClick={discardChanges}>
                  <CircleX size={14} /> Discard changes
                </Button>
              </Hint>
              <Hint text={!dirty ? 'There are no unsaved changes' : undefined}>
                <Button variant="secondary" disabled={busy || !dirty} onClick={() => save('save')}>
                  <Save size={14} /> Save draft
                </Button>
              </Hint>
              <Hint
                text={
                  dirty
                    ? 'Save your draft before publishing'
                    : !unpublished
                      ? 'The published version is already up to date'
                      : undefined
                }
              >
                <Button
                  disabled={busy || dirty || !unpublished}
                  onClick={() =>
                    ask({
                      title: 'Publish the saved draft?',
                      description:
                        'The draft goes live in all three languages on the next page load.',
                      action: 'Publish',
                      run: () => save('publish'),
                    })
                  }
                >
                  <Check size={14} /> Publish
                </Button>
              </Hint>
            </div>
          </header>
          <div className={admin.body}>
            {message && (
              <Alert variant={error ? 'destructive' : 'default'} role={error ? 'alert' : 'status'}>
                {error ? <CircleAlert /> : <CircleCheck />}
                <AlertDescription className={error ? 'text-destructive' : 'text-foreground'}>
                  {message}
                </AlertDescription>
              </Alert>
            )}
            {section !== 'private' && (
              <div className={admin.language}>
                <span>Editing language</span>
                <Tabs value={locale} onValueChange={(next) => setLocale(next as Locale)}>
                  <TabsList>
                    {(['en', 'ro', 'ru'] as const).map((l) => (
                      <TabsTrigger
                        key={l}
                        value={l}
                        title={{ en: 'English', ro: 'Română', ru: 'Русский' }[l]}
                        className="px-4 font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground"
                      >
                        {l.toUpperCase()}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
                <small>All three translations are required to publish.</small>
              </div>
            )}
            <fieldset disabled={busy} className={admin.fields}>
              {section === 'private' ? (
                <>
                  <div className={cn(setupNote, 'mb-[25px]')}>
                    <strong>Private settings</strong>
                    <p>
                      These settings take effect immediately and are never included in public
                      content. Phone reveal and downloads still require CAPTCHA verification.
                    </p>
                  </div>
                  <div className={admin.field}>
                    <Label htmlFor="private-phone">Phone number</Label>
                    <div className={admin.fieldRow}>
                      <Input
                        id="private-phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                      <Button
                        variant="secondary"
                        onClick={() =>
                          task(async () => {
                            const response = await fetch('/api/admin/contact', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ phone }),
                            });
                            if (!response.ok) throw new Error('Could not save the phone number');
                            setMessage('Private phone number saved.');
                          })
                        }
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                  <div className={admin.field}>
                    <Label htmlFor="cv-upload">Private CV · PDF up to 5 MB</Label>
                    <div
                      className={cn(
                        'rounded-xl border border-dashed border-foreground/20 p-4 transition-colors',
                        cvDragging && 'border-solid border-primary bg-primary/10',
                        busy && 'pointer-events-none opacity-60',
                      )}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setCvDragging(true);
                      }}
                      onDragLeave={() => setCvDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setCvDragging(false);
                        pickCv(e.dataTransfer.files[0]);
                      }}
                    >
                      <input
                        ref={cvInput}
                        id="cv-upload"
                        type="file"
                        hidden
                        accept="application/pdf"
                        onChange={(e) => {
                          pickCv(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                      {cv ? (
                        <div className="flex flex-wrap items-center gap-3">
                          <FileText className="size-9 shrink-0 text-red-500" aria-hidden />
                          <div className="min-w-40 flex-1">
                            <span className="block truncate font-medium">
                              {cvInfo?.name ?? 'CV.pdf'}
                            </span>
                            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <CircleCheck
                                size={14}
                                className="shrink-0 text-[#2f9e44]"
                                aria-hidden
                              />
                              Uploaded{cvInfo ? ' · ' + formatSize(cvInfo.size) : ''}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="secondary"
                              aria-expanded={cvOpen}
                              onClick={() => setCvOpen((open) => !open)}
                            >
                              <Eye size={14} /> {cvOpen ? 'Hide' : 'Preview'}
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => cvInput.current?.click()}
                            >
                              <Upload size={14} /> Replace
                            </Button>
                            <Button
                              type="button"
                              variant="destructive"
                              onClick={() =>
                                ask({
                                  title: 'Remove the CV?',
                                  description:
                                    'The CV will no longer be available to download from the site.',
                                  action: 'Remove',
                                  run: () =>
                                    task(async () => {
                                      const response = await fetch('/api/admin/cv', {
                                        method: 'DELETE',
                                      });
                                      if (!response.ok) throw new Error('Could not remove the CV');
                                      setCv(false);
                                      setCvOpen(false);
                                      setCvInfo(null);
                                      setMessage('Private CV removed.');
                                    }),
                                })
                              }
                            >
                              <Trash2 size={14} /> Remove
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="flex w-full flex-col items-center gap-2 py-6 text-center text-[13px] text-muted-foreground"
                          onClick={() => cvInput.current?.click()}
                        >
                          <Upload size={22} aria-hidden />
                          <span>
                            <strong className="font-medium text-foreground">Choose a PDF</strong> or
                            drag it here
                          </span>
                        </button>
                      )}
                    </div>
                    {cv && cvOpen && (
                      <iframe
                        key={cvVersion}
                        title="CV preview"
                        src="/api/admin/cv"
                        className="h-[70vh] w-full rounded-lg border"
                      />
                    )}
                  </div>
                </>
              ) : (
                fields(data[section as keyof Portfolio], [section])
              )}
            </fieldset>
          </div>
        </main>
        <Popover open={actionsOpen} onOpenChange={setActionsOpen}>
          <PopoverTrigger asChild>
            <Button
              size="icon"
              aria-label="Open actions"
              className="fixed right-5 bottom-5 z-40 size-12 rounded-full shadow-lg min-[601px]:hidden"
            >
              <Ellipsis size={20} />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="end"
            sideOffset={10}
            className="flex w-48 flex-col gap-1.5 p-2 [&>div]:contents [&_span.sr-only]:not-sr-only [&_[data-slot=button]]:w-full [&_[data-slot=button]]:px-3 [&_[data-action=reset]]:bg-destructive [&_[data-action=reset]]:text-white [&_[data-action=reset]:hover]:bg-destructive/90 [&_[data-slot=button]]:justify-start [&_[data-slot=button]]:text-[12px] [&>span]:flex"
            onClick={() => setActionsOpen(false)}
          >
            <Button variant="ghost" data-action="reset" disabled={busy} onClick={resetToPublished}>
              <RotateCcw size={14} /> Reset to published
            </Button>
            <Hint text="Undo">
              <Button
                variant="secondary"
                size="icon"
                aria-label="Undo"
                disabled={busy || history.past.length === 0}
                onClick={() => step(undo)}
              >
                <Undo2 size={14} />
                <span className="sr-only">Undo</span>
              </Button>
            </Hint>
            <Hint text="Redo">
              <Button
                variant="secondary"
                size="icon"
                aria-label="Redo"
                disabled={busy || history.future.length === 0}
                onClick={() => step(redo)}
              >
                <Redo2 size={14} />
                <span className="sr-only">Redo</span>
              </Button>
            </Hint>
            <Hint text={dirty ? 'Save your draft to preview it' : undefined}>
              <Button variant="secondary" asChild>
                <a
                  href={'/admin/preview/' + locale}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={dirty || undefined}
                  className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-background"
                  onClick={(e) => {
                    if (dirty) {
                      e.preventDefault();
                      setError(true);
                      setMessage('Save your draft before previewing.');
                    }
                  }}
                >
                  <ExternalLink size={14} /> Preview
                </a>
              </Button>
            </Hint>
            <Hint text={!dirty ? 'There are no unsaved changes' : undefined}>
              <Button variant="secondary" disabled={busy || !dirty} onClick={discardChanges}>
                <CircleX size={14} /> Discard changes
              </Button>
            </Hint>
            <Hint text={!dirty ? 'There are no unsaved changes' : undefined}>
              <Button variant="secondary" disabled={busy || !dirty} onClick={() => save('save')}>
                <Save size={14} /> Save draft
              </Button>
            </Hint>
            <Hint
              text={
                dirty
                  ? 'Save your draft before publishing'
                  : !unpublished
                    ? 'The published version is already up to date'
                    : undefined
              }
            >
              <Button
                disabled={busy || dirty || !unpublished}
                onClick={() =>
                  ask({
                    title: 'Publish the saved draft?',
                    description:
                      'The draft goes live in all three languages on the next page load.',
                    action: 'Publish',
                    run: () => save('publish'),
                  })
                }
              >
                <Check size={14} /> Publish
              </Button>
            </Hint>
          </PopoverContent>
        </Popover>
      </div>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmation?.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmation?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {confirmation?.alternative && (
              <AlertDialogAction variant="secondary" onClick={confirmation.alternative.run}>
                {confirmation.alternative.label}
              </AlertDialogAction>
            )}
            <AlertDialogAction onClick={() => void confirmation?.run()}>
              {confirmation?.action}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  );
}
