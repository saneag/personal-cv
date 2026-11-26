'use client';
import { useEffect, useState } from 'react';
import { signOut } from 'next-auth/react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Portfolio, Locale } from '@/lib/schema';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
type Path = (string | number)[];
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
const human = (s: string) => s.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
function blank(value: unknown): unknown {
  if (typeof value === 'string') return '';
  if (typeof value === 'boolean') return true;
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, blank(v)]));
  return value;
}
async function uploadFile(file: File, kind: 'image' | 'cv') {
  const max = kind === 'image' ? 2 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size > max)
    throw new Error('File is too large. Maximum ' + (kind === 'image' ? '2' : '5') + ' MB.');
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
  initialRevision,
  initialPhone,
  hasCv,
}: {
  initial: Portfolio;
  initialRevision: number;
  initialPhone: string;
  hasCv: boolean;
}) {
  const [data, setData] = useState(initial);
  const [revision, setRevision] = useState(initialRevision);
  const [section, setSection] = useState('profile');
  const [locale, setLocale] = useState<Locale>('en');
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [phone, setPhone] = useState(initialPhone);
  const [cv, setCv] = useState(hasCv);
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  function update(path: Path, value: unknown) {
    setData((previous) => {
      const next = structuredClone(previous);
      let target: unknown = next;
      for (const key of path.slice(0, -1)) target = (target as Record<string, unknown>)[key];
      (target as Record<string, unknown>)[path.at(-1)!] = value;
      return next;
    });
    setDirty(true);
    setMessage('');
  }
  async function task(fn: () => Promise<void>) {
    setBusy(true);
    setError(false);
    setMessage('');
    try {
      await fn();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Something went wrong');
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  async function save(action: 'save' | 'publish') {
    await task(async () => {
      const response = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, revision, ...(action === 'save' ? { data } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setRevision(result.revision);
      setDirty(false);
      setMessage(
        action === 'save'
          ? 'Draft saved. The live portfolio is unchanged.'
          : 'Published. The live portfolio will load this version on its next request.',
      );
    });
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
      return (
        <div className="admin-field" key={id}>
          <Label htmlFor={id}>
            {human(key)} <span>{locale.toUpperCase()}</span>
          </Label>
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
        <div className="admin-array" key={id}>
          <div className="admin-array-head">
            <h3>{human(key)}</h3>
            <Button
              variant="outline"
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
              }}
            >
              <Plus size={13} /> Add
            </Button>
          </div>
          {value.map((item, i) => (
            <div
              className={typeof item === 'object' ? 'admin-item' : 'admin-list-item'}
              key={id + i}
            >
              <div className="admin-item-controls">
                {typeof item === 'object' && (
                  <strong>
                    {(item as { name?: string; company?: string }).name ||
                      (item as { company?: string }).company ||
                      'Entry ' + (i + 1)}
                  </strong>
                )}
                <Button
                  aria-label="Move up"
                  variant="ghost"
                  size="icon"
                  disabled={i === 0}
                  onClick={() => {
                    const a = [...value];
                    [a[i - 1], a[i]] = [a[i], a[i - 1]];
                    update(path, a);
                  }}
                >
                  <ArrowUp size={14} />
                </Button>
                <Button
                  aria-label="Move down"
                  variant="ghost"
                  size="icon"
                  disabled={i === value.length - 1}
                  onClick={() => {
                    const a = [...value];
                    [a[i + 1], a[i]] = [a[i], a[i + 1]];
                    update(path, a);
                  }}
                >
                  <ArrowDown size={14} />
                </Button>
                <Button
                  aria-label="Remove entry"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    if (
                      typeof item === 'string' ||
                      window.confirm('Remove this entry from the draft?')
                    )
                      update(
                        path,
                        value.filter((_, n) => n !== i),
                      );
                  }}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
              {fields(item, [...path, i])}
            </div>
          ))}
        </div>
      );
    if (typeof value === 'boolean')
      return (
        <label key={id} className="admin-checkbox">
          <input type="checkbox" checked={value} onChange={(e) => update(path, e.target.checked)} />
          {human(key)}
        </label>
      );
    if (typeof value === 'string') {
      if (key === 'image')
        return (
          <div className="admin-field" key={id}>
            <Label htmlFor={id}>Screenshot · JPEG, PNG, WebP, up to 2 MB</Label>
            {value && (
              <img
                className="admin-thumbnail"
                src={'/api/assets/' + value + '?preview=1'}
                alt="Draft screenshot"
              />
            )}
            <Input
              id={id}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file)
                  task(async () => {
                    update(path, await uploadFile(file, 'image'));
                    setMessage('Image uploaded. Save the draft to preview it.');
                  });
                e.target.value = '';
              }}
            />
            {value && (
              <Button variant="ghost" size="sm" onClick={() => update(path, '')}>
                Remove screenshot
              </Button>
            )}
          </div>
        );
      return (
        <div className="admin-field" key={id}>
          <Label htmlFor={id}>{Number.isInteger(Number(key)) ? 'Value' : human(key)}</Label>
          <Input id={id} value={value} onChange={(e) => update(path, e.target.value)} />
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
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a href="/en" className="wordmark">
          ag<span>.</span>
        </a>
        <small>CONTENT WORKSPACE</small>
        <nav>
          {Object.entries(titles).map(([key, label]) => (
            <button
              key={key}
              aria-current={section === key ? 'page' : undefined}
              onClick={() => setSection(key)}
            >
              {label}
            </button>
          ))}
        </nav>
        <Button
          variant="ghost"
          onClick={() => {
            if (!dirty || window.confirm('Discard unsaved changes and sign out?'))
              signOut({ callbackUrl: '/admin' });
          }}
        >
          <LogOut size={14} /> Sign out
        </Button>
      </aside>
      <main className="admin-main">
        <header className="admin-toolbar">
          <div>
            <h1>{titles[section]}</h1>
            <span>
              {dirty ? 'Unsaved changes' : 'Draft saved'} · Revision {revision}
            </span>
          </div>
          <div className="admin-toolbar-actions">
            <Button variant="outline" asChild disabled={dirty}>
              <a
                href={'/admin/preview/' + locale}
                target="_blank"
                rel="noopener noreferrer"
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
            <Button variant="outline" disabled={busy || !dirty} onClick={() => save('save')}>
              <Save size={14} /> Save draft
            </Button>
            <Button
              disabled={busy || dirty}
              onClick={() => {
                if (window.confirm('Publish the saved draft in all three languages?'))
                  save('publish');
              }}
            >
              <Check size={14} /> Publish
            </Button>
          </div>
        </header>
        <div className="admin-body">
          {message && (
            <div
              role={error ? 'alert' : 'status'}
              className={error ? 'admin-error' : 'admin-success'}
            >
              {message}
            </div>
          )}
          {section !== 'private' && (
            <div className="admin-language">
              <span>Editing language</span>
              {(['en', 'ro', 'ru'] as const).map((l) => (
                <button aria-pressed={locale === l} key={l} onClick={() => setLocale(l)}>
                  {l.toUpperCase()}
                </button>
              ))}
              <small>All three translations are required to publish.</small>
            </div>
          )}
          <fieldset disabled={busy} className="admin-fields">
            {section === 'private' ? (
              <>
                <div className="setup-note">
                  <strong>Private settings</strong>
                  <p>
                    These settings take effect immediately and are never included in public content.
                    Phone reveal and downloads still require CAPTCHA verification.
                  </p>
                </div>
                <div className="admin-field">
                  <Label htmlFor="private-phone">Phone number</Label>
                  <Input
                    id="private-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <Button
                    variant="outline"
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
                    Save phone number
                  </Button>
                </div>
                <div className="admin-field">
                  <Label htmlFor="cv-upload">Private CV · PDF up to 5 MB</Label>
                  <p>
                    {cv
                      ? 'A private CV is stored. Upload a file to replace it.'
                      : 'No CV uploaded yet.'}
                  </p>
                  <Input
                    id="cv-upload"
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file)
                        task(async () => {
                          await uploadFile(file, 'cv');
                          setCv(true);
                          setMessage('Private CV updated.');
                        });
                      e.target.value = '';
                    }}
                  />
                </div>
              </>
            ) : (
              fields(data[section as keyof Portfolio], [section])
            )}
          </fieldset>
        </div>
      </main>
    </div>
  );
}
