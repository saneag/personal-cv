import { execSync } from 'node:child_process';
import type { NextConfig } from 'next';
const git = (args: string) => {
  try {
    return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return '';
  }
};
// Docker builds have no .git folder, so deploys pass GIT_COMMIT and BUILT_AT as build args.
const commit =
  process.env.GIT_COMMIT ||
  `${git('rev-parse --short HEAD') || 'unknown'}${git('status --porcelain') ? '-dirty' : ''}`;
const dev = process.env.NODE_ENV !== 'production';
// Inline scripts and styles are required by Next.js without nonces; live previews frame any HTTPS site.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://challenges.cloudflare.com",
  'frame-src https:',
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');
const hsts = { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' };
const config: NextConfig = {
  poweredByHeader: false,
  env: { APP_COMMIT: commit, APP_BUILT_AT: process.env.BUILT_AT || new Date().toISOString() },
  async headers() {
    return [
      {
        source: '/:path((?!api/admin/cv$).*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: csp },
          hsts,
        ],
      },
      {
        source: '/api/admin/cv',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          hsts,
        ],
      },
    ];
  },
};
export default config;
