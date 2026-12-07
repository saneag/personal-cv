import { getToken } from 'next-auth/jwt';
import type { NextRequest } from 'next/server';
import { isOwner } from '@/lib/auth';
import { revokeGithubGrant } from '@/lib/github-grant';
import { privateHeaders, sameOrigin } from '@/lib/http';
import { revokeAllSessions } from '@/lib/session-revocation';
export async function POST(request: NextRequest) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid origin' }, { status: 403, headers: privateHeaders });
  if (!(await isOwner()))
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: privateHeaders });
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const githubRevoked = await revokeGithubGrant(token?.accessToken);
  try {
    await revokeAllSessions();
  } catch {
    return Response.json({ error: 'Failed' }, { status: 500, headers: privateHeaders });
  }
  return Response.json({ githubRevoked }, { headers: privateHeaders });
}
