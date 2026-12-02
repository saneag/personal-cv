import { NextResponse, type NextRequest } from 'next/server';
import { buildCsp } from '@/lib/csp';
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  const locale = request.nextUrl.pathname.split('/')[1];
  headers.set('x-portfolio-locale', ['en', 'ro', 'ru'].includes(locale) ? locale : 'en');
  const nonce = btoa(crypto.randomUUID());
  const csp = buildCsp(nonce, process.env.NODE_ENV === 'development');
  headers.set('x-nonce', nonce);
  headers.set('Content-Security-Policy', csp);
  const response = NextResponse.next({ request: { headers } });
  if (!request.nextUrl.pathname.startsWith('/api/'))
    response.headers.set('Content-Security-Policy', csp);
  if (/^\/(admin|api)(\/|$)/.test(request.nextUrl.pathname)) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    // Asset responses set their own Cache-Control (private for previews, long-lived for public media).
    if (!request.nextUrl.pathname.startsWith('/api/assets/'))
      response.headers.set('Cache-Control', 'no-store, private');
  }
  return response;
}
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|api/admin/videos$).*)'],
};
