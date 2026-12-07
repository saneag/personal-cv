'use client';
import { LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { titles } from '@/lib/admin-helpers';
import { admin, wordmark } from '@/lib/styles';
import { ThemeToggle } from '../theme-toggle';
import { Button } from '../ui/button';

interface Props {
  section: string;
  dirty: boolean;
  onSection: (key: string) => void;
  onLeave: (go: () => void) => void;
  onNavigate?: () => void;
}

export function SidebarContent({ section, dirty, onSection, onLeave, onNavigate }: Props) {
  const leave = (go: () => void) => (dirty ? onLeave(go) : go());
  return (
    <>
      <div className={admin.sidebarHead}>
        <a
          href="/en"
          className={wordmark}
          aria-label="Open the main page"
          onClick={(e) => {
            if (!dirty) return;
            e.preventDefault();
            onNavigate?.();
            onLeave(() => window.location.assign('/en'));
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
              onNavigate?.();
              onSection(key);
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="flex flex-col gap-1">
        <Button
          variant="ghost"
          onClick={() => {
            onNavigate?.();
            leave(() => signOut({ callbackUrl: '/admin' }));
          }}
        >
          <LogOut size={14} /> Sign out
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            onNavigate?.();
            leave(async () => {
              await fetch('/api/admin/logout-all', { method: 'POST' });
              await signOut({ callbackUrl: '/admin' });
            });
          }}
        >
          <LogOut size={14} /> Sign out of all devices
        </Button>
      </div>
    </>
  );
}
