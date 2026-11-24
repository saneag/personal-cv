import { createHash, randomBytes } from 'node:crypto';
import { getDb } from './db';
const hash = (s: string) => createHash('sha256').update(s).digest('hex');
export async function verifyHuman(request: Request, token: string, action: 'phone' | 'cv') {
  if (!process.env.TURNSTILE_SECRET_KEY || !process.env.TURNSTILE_HOSTNAMES)
    throw new Error('Verification is not configured');
  const db = await getDb();
  // Vercel sets this trusted header; local requests share one conservative bucket.
  const ip = process.env.VERCEL
    ? request.headers.get('x-vercel-forwarded-for') || 'unknown'
    : 'local';
  await db.query(
    'DELETE FROM verification_limits WHERE expires_at<=now(); DELETE FROM used_tokens WHERE expires_at<=now(); DELETE FROM download_grants WHERE expires_at<=now()',
  );
  const key = hash(ip + ':' + Math.floor(Date.now() / 60000));
  const {
    rows: [rate],
  } = await db.query(
    'INSERT INTO verification_limits(id,count,expires_at) VALUES($1,1,$2) ON CONFLICT(id) DO UPDATE SET count=verification_limits.count+1 RETURNING count',
    [key, new Date(Date.now() + 120000)],
  );
  if (!rate || rate.count > 6) throw new Error('Too many attempts. Try again in a minute.');
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('Verification unavailable');
  const result = (await response.json()) as {
    success?: boolean;
    hostname?: string;
    action?: string;
  };
  const hosts = process.env.TURNSTILE_HOSTNAMES.split(',').map((x) => x.trim());
  if (
    !result.success ||
    !result.hostname ||
    !hosts.includes(result.hostname) ||
    result.action !== action
  )
    throw new Error('Verification failed');
  await db.query('INSERT INTO used_tokens(id,expires_at) VALUES($1,$2)', [
    hash(token),
    new Date(Date.now() + 600000),
  ]);
}
export async function issueDownloadGrant() {
  const value = randomBytes(32).toString('hex');
  await (
    await getDb()
  ).query('INSERT INTO download_grants(id,expires_at) VALUES($1,$2)', [
    hash(value),
    new Date(Date.now() + 60000),
  ]);
  return value;
}
export async function consumeDownloadGrant(value: string) {
  const result = await (
    await getDb()
  ).query('DELETE FROM download_grants WHERE id=$1 AND expires_at>now() RETURNING id', [
    hash(value),
  ]);
  return Boolean(result.rowCount);
}
