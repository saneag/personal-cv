import { afterEach, describe, expect, it, vi } from 'vitest';
vi.mock('next-auth', () => ({ getServerSession: vi.fn() }));
import { getServerSession } from 'next-auth';
vi.mock('../src/lib/session-revocation', () => ({ isSessionRevoked: vi.fn(async () => false) }));
import { isSessionRevoked } from '../src/lib/session-revocation';
import { revokeGithubGrant } from '../src/lib/github-grant';
import { authOptions, isOwner } from '../src/lib/auth';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
function configure() {
  vi.stubEnv('NEXTAUTH_SECRET', 'test-only');
  vi.stubEnv('GITHUB_CLIENT_ID', 'client');
  vi.stubEnv('GITHUB_CLIENT_SECRET', 'secret');
  vi.stubEnv('ADMIN_GITHUB_ID', '69859268');
}
describe('owner-only access', () => {
  it('fails closed without configuration', async () => {
    vi.stubEnv('GITHUB_CLIENT_ID', '');
    expect(await isOwner()).toBe(false);
  });
  it('allows only the numeric GitHub identity', async () => {
    configure();
    const signIn = authOptions.callbacks!.signIn!;
    const check = (providerAccountId: string, provider = 'github') =>
      signIn({
        account: { provider, providerAccountId, type: 'oauth' },
        user: { id: 'test' },
        profile: {},
      } as never);
    expect(await check('69859268')).toBe(true);
    expect(await check('someone-else')).toBe(false);
    expect(await check('69859268', 'google')).toBe(false);
  });
  it('rejects unauthenticated and other-account sessions', async () => {
    configure();
    vi.mocked(getServerSession).mockResolvedValue(null);
    expect(await isOwner()).toBe(false);
    vi.mocked(getServerSession).mockResolvedValue({ ownerId: 'other' });
    expect(await isOwner()).toBe(false);
    vi.mocked(getServerSession).mockResolvedValue({ ownerId: '69859268' });
    expect(await isOwner()).toBe(true);
  });
});
describe('logout from all devices', () => {
  it('rejects an owner session issued before the revocation cutoff', async () => {
    configure();
    vi.mocked(getServerSession).mockResolvedValue({ ownerId: '69859268', issuedAt: 1 });
    vi.mocked(isSessionRevoked).mockResolvedValueOnce(true);
    expect(await isOwner()).toBe(false);
  });
  it('revokes the GitHub grant with app credentials', async () => {
    configure();
    const fetchImpl = vi.fn(async () => new Response(null, { status: 204 }));
    expect(await revokeGithubGrant('gho_token', fetchImpl as never)).toBe(true);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.github.com/applications/client/grant');
    expect(init.method).toBe('DELETE');
    expect(init.body).toBe(JSON.stringify({ access_token: 'gho_token' }));
    expect(await revokeGithubGrant(undefined, fetchImpl as never)).toBe(false);
  });
});
