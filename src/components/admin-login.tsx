'use client';
import { signIn } from 'next-auth/react';
import { Github, LockKeyhole } from 'lucide-react';
import { Button } from './ui/button';
import { adminError, setupNote, textLink, wordmark } from '@/lib/styles';
export function AdminLogin({ configured, denied }: { configured: boolean; denied: boolean }) {
  return (
    <main className="mx-auto my-[12vh] flex max-w-[460px] flex-col items-start gap-6 p-[35px] max-[600px]:my-[6vh] max-[600px]:p-[26px] [&_h1]:text-[32px] [&_h1]:tracking-[-0.04em] [&_p]:text-[14px] [&_p]:leading-[1.8] [&_p]:text-ink-soft">
      <div className={wordmark}>
        ag<span>.</span>
      </div>
      <LockKeyhole size={26} />
      <h1>Private workspace</h1>
      <p>
        Owner access only. Sign in with the authorized GitHub account to manage portfolio content.
      </p>
      {denied && (
        <p role="alert" className={adminError}>
          Access denied or sign-in failed. Only the configured owner account is allowed.
        </p>
      )}
      {configured ? (
        <Button onClick={() => signIn('github', { callbackUrl: '/admin' })}>
          <Github size={16} /> Continue with GitHub
        </Button>
      ) : (
        <div className={setupNote}>
          <strong>GitHub sign-in needs configuration.</strong>
          <p>
            Add the OAuth client ID and secret to your local environment. See the README for the
            callback URL and setup steps.
          </p>
        </div>
      )}
      <a href="/en" className={textLink}>
        ← Back to portfolio
      </a>
    </main>
  );
}
