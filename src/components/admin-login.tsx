'use client';
import { signIn } from 'next-auth/react';
import { Github, LockKeyhole } from 'lucide-react';
import { Button } from './ui/button';
export function AdminLogin({ configured, denied }: { configured: boolean; denied: boolean }) {
  return (
    <main className="admin-login">
      <div className="wordmark">
        ag<span>.</span>
      </div>
      <LockKeyhole size={26} />
      <h1>Private workspace</h1>
      <p>
        Owner access only. Sign in with the authorized GitHub account to manage portfolio content.
      </p>
      {denied && (
        <p role="alert" className="admin-error">
          Access denied or sign-in failed. Only the configured owner account is allowed.
        </p>
      )}
      {configured ? (
        <Button onClick={() => signIn('github', { callbackUrl: '/admin' })}>
          <Github size={16} /> Continue with GitHub
        </Button>
      ) : (
        <div className="setup-note">
          <strong>GitHub sign-in needs configuration.</strong>
          <p>
            Add the OAuth client ID and secret to your local environment. See the README for the
            callback URL and setup steps.
          </p>
        </div>
      )}
      <a href="/en" className="text-link">
        ← Back to portfolio
      </a>
    </main>
  );
}
