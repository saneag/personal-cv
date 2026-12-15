import { afterEach, describe, expect, it, vi } from 'vitest';
import seed from '../src/content/portfolio.json';
import { portfolioSchema, validatePublish } from '../src/lib/schema';
import { detectUpload } from '../src/lib/uploads';
import { jsonBody, sameOrigin } from '../src/lib/http';
afterEach(() => vi.unstubAllEnvs());

describe('public content boundary', () => {
  it('has complete translations and four distinct projects', () => {
    const data = portfolioSchema.parse(seed);
    expect(() => validatePublish(data)).not.toThrow();
    expect(data.projects).toHaveLength(6);
  });
  it('rejects private contact fields in public documents', () => {
    expect(portfolioSchema.safeParse({ ...seed, phone: 'private' }).success).toBe(false);
    expect(
      portfolioSchema.safeParse({ ...seed, contact: { ...seed.contact, cvAssetId: 'private' } })
        .success,
    ).toBe(false);
  });
  it('rejects unsafe links and duplicate project URLs', () => {
    const data = structuredClone(seed);
    data.projects[0].demo = 'javascript:alert(1)';
    expect(portfolioSchema.safeParse(data).success).toBe(false);
    data.projects[0].demo = '';
    data.projects[1].slug = data.projects[0].slug;
    expect(portfolioSchema.safeParse(data).success).toBe(false);
  });
  it('fills parrot phrases for content saved before they existed', () => {
    const data = portfolioSchema.parse(seed);
    expect(data.parrot.hero.length).toBeGreaterThan(0);
    const legacy: Record<string, unknown> = { ...data };
    delete legacy.parrot;
    const reparsed = portfolioSchema.parse(legacy);
    expect(reparsed.parrot).toEqual(data.parrot);
    reparsed.parrot.hero = [];
    expect(portfolioSchema.safeParse(reparsed).success).toBe(false);
  });
  it('allows incomplete draft translations but blocks publication', () => {
    const data = portfolioSchema.parse(seed);
    data.profile.headline.ru = '';
    expect(() => portfolioSchema.parse(data)).not.toThrow();
    expect(() => validatePublish(data)).toThrow('Missing translation');
  });
});
describe('profile availability', () => {
  const withProfile = (extra: Record<string, unknown>) => ({
    ...seed,
    profile: { ...seed.profile, ...extra },
  });
  it('treats legacy availability text as available and drops it', () => {
    const result = portfolioSchema.safeParse(
      withProfile({ available: undefined, availability: { en: 'Open to work', ro: '', ru: '' } }),
    );
    expect(result.success).toBe(true);
    expect(result.data?.profile.available).toBe(true);
    expect(result.data && 'availability' in result.data.profile).toBe(false);
  });
  it('keeps an unavailable status and rejects non-boolean values', () => {
    expect(portfolioSchema.parse(withProfile({ available: false })).profile.available).toBe(false);
    expect(portfolioSchema.safeParse(withProfile({ available: 'yes' })).success).toBe(false);
  });
});
describe('request and asset boundaries', () => {
  it('rejects HTML disguised as an image', () => {
    expect(detectUpload(Buffer.from('<svg onload="alert(1)"></svg>'))).toBeNull();
    expect(detectUpload(Buffer.from('%PDF-1.7'))).toBe('application/pdf');
  });
  it('requires an exact trusted origin', () => {
    vi.stubEnv('NEXTAUTH_URL', 'http://localhost:3000');
    expect(
      sameOrigin(
        new Request('http://localhost:3000', { headers: { origin: 'https://attacker.example' } }),
      ),
    ).toBe(false);
    expect(
      sameOrigin(
        new Request('http://localhost:3000', { headers: { origin: 'http://localhost:3000' } }),
      ),
    ).toBe(true);
  });
  it('bounds request bodies even without content-length', async () => {
    const request = new Request('http://localhost:3000', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ data: 'a'.repeat(100) }),
    });
    await expect(jsonBody(request, 20)).rejects.toThrow('Request too large');
  });
});
