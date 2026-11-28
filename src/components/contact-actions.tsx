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
  const [message, setMessage] = useState('');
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
    const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    if (!key) {
      setMessage(t.unavailable);
      return;
    }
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
  }, [action, t]);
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
      <div className="contact-actions">
        <Button
          variant="outline"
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
          <a className="phone-revealed" href={'tel:' + phone.replace(/[^+0-9]/g, '')}>
            {phone}
          </a>
        ) : (
          <Button variant="ghost" onClick={() => open('phone')}>
            <Phone size={15} />
            {t.phone}
          </Button>
        )}
        {hasCv && (
          <Button variant="ghost" onClick={() => open('cv')}>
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
        className="verification-dialog"
      >
        <button className="dialog-close" onClick={close} aria-label={t.close}>
          <X size={20} />
        </button>
        <h2 id="verification-title" className="dialog-title">
          {action === 'cv' ? t.cv : t.phone}
        </h2>
        <p className="dialog-text">{t.verify}</p>
        <div ref={widget} className="dialog-widget" />
        <p role="status" className="dialog-status">
          {busy ? t.loading : message}
        </p>
        <small>{t.privateNote}</small>
      </dialog>
    </>
  );
}
