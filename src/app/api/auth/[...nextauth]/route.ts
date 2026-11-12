import NextAuth from 'next-auth';
import { authConfigured, authOptions } from '@/lib/auth';
import { privateHeaders } from '@/lib/http';
const handler = NextAuth(authOptions);
export async function GET(...args: Parameters<typeof handler>) {
  if (!authConfigured())
    return Response.json(
      { error: 'Authentication is not configured' },
      { status: 503, headers: privateHeaders },
    );
  return handler(...args);
}
export async function POST(...args: Parameters<typeof handler>) {
  if (!authConfigured())
    return Response.json(
      { error: 'Authentication is not configured' },
      { status: 503, headers: privateHeaders },
    );
  return handler(...args);
}
