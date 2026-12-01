import { afterEach, describe, expect, it, vi } from 'vitest';

import { GET } from '../src/app/api/version/route';

afterEach(() => vi.unstubAllEnvs());

describe('GET /api/version', () => {
  it('returns the build info as JSON', async () => {
    vi.stubEnv('APP_COMMIT', 'abc1234');
    vi.stubEnv('APP_BUILT_AT', '2026-12-01T00:00:00Z');
    const response = GET();
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(await response.json()).toMatchObject({
      commit: 'abc1234',
      builtAt: '2026-12-01T00:00:00Z',
    });
  });

  it('falls back when the build info is missing', async () => {
    vi.stubEnv('APP_COMMIT', '');
    vi.stubEnv('APP_BUILT_AT', '');
    expect(await GET().json()).toMatchObject({ commit: 'unknown', builtAt: null });
  });
});
