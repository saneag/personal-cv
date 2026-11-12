import { afterEach, describe, expect, it, vi } from 'vitest';
vi.mock('next-auth', () => ({ getServerSession: vi.fn() }));
import { getServerSession } from 'next-auth';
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
