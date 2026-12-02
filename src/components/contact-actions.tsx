'use client';
import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Phone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { labels } from '@/lib/i18n';
import type { Locale } from '@/lib/schema';
interface Turnstile {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}
let scriptPromise: Promise<void> | undefined;
const contactButton =
  'h-10 rounded-full border-0 bg-white/10 px-[18px] text-[14px] font-normal text-night-text shadow-none hover:bg-white/18 hover:text-white dark:bg-white/10 dark:hover:bg-white/18';
function loadTurnstile() {
  return (scriptPromise ||= new Promise((resolve, reject) => {
    if (window.turnstile) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = undefined;
      s.remove();
      reject(new Error('Unavailable'));
    };
    document.head.appendChild(s);
  }));
}
export function ContactActions({
  locale,
  email,
  hasCv,
}: {
  locale: Locale;
  email: string;
  hasCv: boolean;
}) {
  const t = labels[locale];
  const [copied, setCopied] = useState(false);
  const [action, setAction] = useState<'phone' | 'cv' | null>(null);
  const [errorMessage, setMessage] = useState('');
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const message = errorMessage || (action && !siteKey ? t.unavailable : '');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const widget = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!action) return;
    dialog.current?.showModal();
    let id: string | undefined;
    let cancelled = false;
    const key = siteKey;
    if (!key) return;
    loadTurnstile()
      .then(() => {
        if (cancelled || !widget.current || !window.turnstile) return;
        id = window.turnstile.render(widget.current, {
          sitekey: key,
          action,
          callback: async (token: string) => {
            setBusy(true);
            setMessage('');
            try {
              const response = await fetch('/api/contact/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, action }),
              });
              if (!response.ok) throw new Error();
              const result = await response.json();
              if (cancelled) return;
              if (action === 'phone') {
                setPhone(result.phone);
                dialog.current?.close();
                setAction(null);
              } else {
                const file = await fetch('/api/contact/download', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ grant: result.grant }),
                });
                if (!file.ok) throw new Error();
                const url = URL.createObjectURL(await file.blob());
                const anchor = document.createElement('a');
                anchor.href = url;
                anchor.download = 'Alexandr-Garstea-CV.pdf';
                anchor.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                dialog.current?.close();
                setAction(null);
              }
            } catch {
              if (!cancelled) setMessage(t.failed);
            } finally {
              if (!cancelled) setBusy(false);
            }
          },
          'error-callback': () => setMessage(t.failed),
          'expired-callback': () => setMessage(t.failed),
        });
      })
      .catch(() => setMessage(t.failed));
    return () => {
      cancelled = true;
      if (id) window.turnstile?.remove(id);
    };
  }, [action, t, siteKey]);
  function open(kind: 'phone' | 'cv') {
    opener.current = document.activeElement as HTMLElement;
    setBusy(false);
    setMessage('');
    setAction(kind);
  }
  function close() {
    dialog.current?.close();
    setAction(null);
    opener.current?.focus();
  }
  return (
    <>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        <Button
          variant="outline"
          className={contactButton}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(email);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              setMessage(email);
            }
          }}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? t.copied : t.copy}
        </Button>
        {phone ? (
          <a
            className="flex items-center px-3.5 text-link-night"
            href={'tel:' + phone.replace(/[^+0-9]/g, '')}
          >
            {phone}
          </a>
        ) : (
          <Button variant="ghost" className={contactButton} onClick={() => open('phone')}>
            <Phone size={15} />
            {t.phone}
          </Button>
        )}
        {hasCv && (
          <Button variant="ghost" className={contactButton} onClick={() => open('cv')}>
            <Download size={15} />
            {t.cv}
          </Button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {copied ? t.copied : !action ? message : ''}
      </p>
      <dialog
        ref={dialog}
        onCancel={close}
        onClose={() => {
          setAction(null);
          opener.current?.focus();
        }}
        aria-labelledby="verification-title"
        className="m-auto w-[calc(100%-32px)] max-w-[420px] rounded-2xl border border-[color:var(--line)] bg-[color:var(--background)] p-8 text-center text-[color:var(--foreground)] backdrop:bg-[#1c251d80] backdrop:backdrop-blur-sm max-[700px]:p-7"
      >
        <button
          className="absolute top-5 right-5 flex size-8 items-center justify-center rounded-full border-0 bg-transparent text-[color:var(--muted)] hover:bg-paper-alt hover:text-[color:var(--foreground)]"
          onClick={close}
          aria-label={t.close}
        >
          <X size={20} />
        </button>
        <h2
          id="verification-title"
          className="m-0 max-w-none px-9 text-[22px] leading-[1.2] font-[650] tracking-[-0.02em] text-balance text-[color:var(--foreground)]"
        >
          {action === 'cv' ? t.cv : t.phone}
        </h2>
        <p className="mt-2 max-w-none text-[15px] leading-normal text-[color:var(--muted)]">
          {t.verify}
        </p>
        <div ref={widget} className="mt-5 flex min-h-[65px] justify-center" />
        <p
          role="status"
          className="mt-3 min-h-[18px] max-w-none text-[13px] leading-[1.4] text-[color:var(--muted)]"
        >
          {busy ? t.loading : message}
        </p>
        <small className="mt-4 block text-[12px] text-[color:var(--muted)]">{t.privateNote}</small>
      </dialog>
    </>
  );
}
