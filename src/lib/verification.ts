import { createHash, randomBytes } from 'node:crypto';
import { getDb } from './db';
interface Limit {
  _id: string;
  count: number;
  expiresAt: Date;
}
interface Grant {
  _id: string;
  expiresAt: Date;
}
const hash = (s: string) => createHash('sha256').update(s).digest('hex');
export async function verifyHuman(request: Request, token: string, action: 'phone' | 'cv') {
  if (!process.env.TURNSTILE_SECRET_KEY || !process.env.TURNSTILE_HOSTNAMES)
    throw new Error('Verification is not configured');
  const db = await getDb();
  // Vercel sets this trusted header; local requests share one conservative bucket.
  const ip = process.env.VERCEL
    ? request.headers.get('x-vercel-forwarded-for') || 'unknown'
    : 'local';
  const limits = db.collection<Limit>('verificationLimits');
  await limits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  const key = hash(ip + ':' + Math.floor(Date.now() / 60000));
  const rate = await limits.findOneAndUpdate(
    { _id: key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + 120000) } },
    { upsert: true, returnDocument: 'after' },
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
  const consumed = db.collection<Grant>('usedTokens');
  await consumed.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await consumed.insertOne({ _id: hash(token), expiresAt: new Date(Date.now() + 600000) });
}
export async function issueDownloadGrant() {
  const value = randomBytes(32).toString('hex');
  const grants = (await getDb()).collection<Grant>('downloadGrants');
  await grants.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await grants.insertOne({ _id: hash(value), expiresAt: new Date(Date.now() + 60000) });
  return value;
}
export async function consumeDownloadGrant(value: string) {
  const result = await (
    await getDb()
  )
    .collection<Grant>('downloadGrants')
    .findOneAndDelete({ _id: hash(value), expiresAt: { $gt: new Date() } });
  return Boolean(result);
}
