import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { encode } from 'next-auth/jwt';
// A signed owner session exercises our own app without automating GitHub consent.
// The signing key stays in this Node test process, never application client code.
test('owner draft workflow, preview isolation, and publication validation', async ({
  context,
  page,
  request,
}, info) => {
  test.skip(
    info.project.name !== 'desktop' ||
      !process.env.NEXTAUTH_SECRET ||
      !process.env.GITHUB_CLIENT_SECRET,
    'Requires configured local owner authentication',
  );
  const cookie = await encode({
    secret: process.env.NEXTAUTH_SECRET!,
    token: { sub: process.env.ADMIN_GITHUB_ID, ownerId: process.env.ADMIN_GITHUB_ID },
    maxAge: 300,
  });
  await context.addCookies([
    {
      name: 'next-auth.session-token',
      value: cookie,
      url: 'http://localhost:3000',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
  const owner = context.request;
  const headers = { origin: 'http://localhost:3000' };
  const originalResponse = await owner.get('/api/admin/content');
  expect(originalResponse.ok()).toBe(true);
  const original = await originalResponse.json();
  let revision = original.revision;
  const draft = structuredClone(original.data);
  const marker = 'Private preview test';
  draft.profile.headline.en = marker;
  async function save(data: unknown) {
    const response = await owner.post('/api/admin/content', {
      headers,
      data: { action: 'save', data, revision },
    });
    expect(response.ok()).toBe(true);
    revision = (await response.json()).revision;
  }
  try {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Introduction' })).toBeVisible();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue(original.data.profile.name);
    await page.screenshot({ path: '.private/admin-editor.png', fullPage: true });
    await save(draft);
    await page.goto('/admin/preview/en');
    await expect(page.locator('h1')).toHaveText(marker);
    expect(await (await request.get('/en')).text()).not.toContain(marker);
    const incomplete = structuredClone(draft);
    incomplete.profile.headline.ro = '';
    await save(incomplete);
    const rejected = await owner.post('/api/admin/content', {
      headers,
      data: { action: 'publish', revision },
    });
    expect(rejected.status()).toBe(400);
    expect((await rejected.json()).error).toContain('Missing translation');
  } finally {
    await save(original.data);
  }
  const published = await owner.post('/api/admin/content', {
    headers,
    data: { action: 'publish', revision },
  });
  expect(published.ok()).toBe(true);
  await page.goto('/admin');
  await page.getByRole('button', { name: 'Projects', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Projects', exact: true, level: 1 }),
  ).toBeVisible();
  await page.locator('[data-slot=accordion-trigger]').first().click();
  await expect(page.getByText('Screenshot · JPEG, PNG, WebP, up to 5 MB').first()).toBeVisible();
  const uploadId = randomUUID();
  const bytes = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#f8f8f3' } })
    .png()
    .toBuffer();
  const part = await owner.post('/api/admin/upload-parts', {
    headers,
    data: { uploadId, index: 0, data: bytes.toString('base64') },
  });
  expect(part.ok()).toBe(true);
  const finalized = await owner.post('/api/admin/assets', {
    headers,
    data: { uploadId, kind: 'image', parts: 1 },
  });
  expect(finalized.ok()).toBe(true);
  const { id } = await finalized.json();
  expect((await request.get('/api/assets/' + id)).status()).toBe(404);
  const privateImage = await owner.get('/api/assets/' + id + '?preview=1');
  expect(privateImage.ok()).toBe(true);
  expect(privateImage.headers()['content-type']).toBe('image/webp');
  const invalidId = randomUUID();
  await owner.post('/api/admin/upload-parts', {
    headers,
    data: {
      uploadId: invalidId,
      index: 0,
      data: Buffer.from('<html>not an image</html>').toString('base64'),
    },
  });
  const rejectedImage = await owner.post('/api/admin/assets', {
    headers,
    data: { uploadId: invalidId, kind: 'image', parts: 1 },
  });
  expect(rejectedImage.status()).toBe(400);
});
