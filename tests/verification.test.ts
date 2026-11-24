import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('../src/lib/db', () => ({ getDb: vi.fn() }));
import { getDb } from '../src/lib/db';
import { consumeDownloadGrant, issueDownloadGrant, verifyHuman } from '../src/lib/verification';
const stored = new Set<string>();
const insertOne = vi.fn(async (doc: { _id: string }) => {
  if (stored.has(doc._id)) throw new Error('Duplicate token');
  stored.add(doc._id);
  return {};
});
const findOneAndDelete = vi.fn();
beforeEach(() => {
  stored.clear();
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-secret');
  vi.stubEnv('TURNSTILE_HOSTNAMES', 'localhost');
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ success: true, hostname: 'localhost', action: 'phone' })),
  );
  vi.mocked(getDb).mockResolvedValue({
    query: vi.fn(async (sql: string, params?: unknown[]) => {
      if (sql.startsWith('INSERT INTO verification_limits')) return { rows: [{ count: 1 }] };
      if (
        sql.startsWith('INSERT INTO used_tokens') ||
        sql.startsWith('INSERT INTO download_grants')
      ) {
        await insertOne({ _id: params![0] as string, expiresAt: params![1] } as never);
      }
      if (sql.startsWith('DELETE FROM download_grants WHERE id=')) {
        const result = await findOneAndDelete({ id: params![0], expiresAt: { $gt: new Date() } });
        return { rowCount: result ? 1 : 0 };
      }
      return { rows: [], rowCount: 0 };
    }),
  } as never);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
const request = () => new Request('http://localhost:3000');
describe('verification and private download grants', () => {
  it('accepts valid verification only once', async () => {
    await expect(verifyHuman(request(), 'one-token', 'phone')).resolves.toBeUndefined();
    await expect(verifyHuman(request(), 'one-token', 'phone')).rejects.toThrow();
  });
  it('rejects a token for another hostname', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json({ success: true, hostname: 'attacker.example', action: 'phone' }),
      ),
    );
    await expect(verifyHuman(request(), 'token', 'phone')).rejects.toThrow('Verification failed');
    expect(insertOne).not.toHaveBeenCalled();
  });
  it('rejects a token for the wrong action', async () => {
    await expect(verifyHuman(request(), 'token', 'cv')).rejects.toThrow('Verification failed');
  });
  it('rejects invalid and expired verification', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ success: false, 'error-codes': ['timeout-or-duplicate'] })),
    );
    await expect(verifyHuman(request(), 'expired', 'phone')).rejects.toThrow('Verification failed');
  });
  it('fails closed when the provider is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('Offline');
      }),
    );
    await expect(verifyHuman(request(), 'token', 'phone')).rejects.toThrow();
    expect(insertOne).not.toHaveBeenCalled();
  });
  it('stores only a hash of a random short-lived grant', async () => {
    const grant = await issueDownloadGrant();
    expect(grant).toMatch(/^[a-f0-9]{64}$/);
    const saved = insertOne.mock.calls[0][0] as unknown as { _id: string; expiresAt: Date };
    expect(saved._id).not.toBe(grant);
    expect(saved.expiresAt.getTime() - Date.now()).toBeLessThanOrEqual(60000);
  });
  it('atomically consumes only unexpired grants', async () => {
    findOneAndDelete.mockResolvedValueOnce({ _id: 'hash' }).mockResolvedValueOnce(null);
    expect(await consumeDownloadGrant('grant')).toBe(true);
    expect(await consumeDownloadGrant('grant')).toBe(false);
    expect(findOneAndDelete.mock.calls[0][0].expiresAt.$gt).toBeInstanceOf(Date);
  });
});
