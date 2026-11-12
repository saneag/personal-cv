import { expect, test } from '@playwright/test';
test('localized recruiter experience and project navigation', async ({ page }) => {
  for (const locale of ['en', 'ro', 'ru']) {
    await page.goto('/' + locale);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.goto('/en/projects/belot');
  await expect(page.locator('h1')).toHaveText('Belot');
  await page.getByRole('link', { name: 'Română', exact: true }).click();
  await expect(page).toHaveURL(/\/ro\/projects\/belot/);
  await expect(page.locator('h1')).toHaveText('Belot');
});
test('public HTML does not contain protected contact data', async ({ request }) => {
  for (const path of ['/en', '/ro/projects/toggle-ctrl', '/sitemap.xml']) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).not.toMatch(/60260075|cvAssetId|mongodb\+srv|MONGODB_URI/);
    expect(html).not.toContain('/admin');
  }
  const response = await request.get('/ru');
  const html = await response.text();
  expect(html).toContain('<html lang="ru"');
  expect(html).toContain('rel="canonical"');
  expect(html).toContain('application/ld+json');
});
test('private surfaces deny anonymous reads and writes', async ({ request, page }) => {
  const headers = { origin: 'http://localhost:3000' };
  expect((await request.get('/api/admin/content')).status()).toBe(401);
  for (const path of ['/api/admin/content', '/api/admin/contact', '/api/admin/assets'])
    expect((await request.post(path, { headers, data: {} })).status()).toBe(401);
  const preview = await request.get('/admin/preview/en');
  expect(preview.status()).toBe(404);
  expect(preview.headers()['x-robots-tag']).toContain('noindex');
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Private workspace' })).toBeVisible();
});
test('protected contact fails closed and remains keyboard accessible', async ({
  page,
  request,
}) => {
  await page.goto('/en');
  await page.getByRole('button', { name: 'Reveal phone number' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  const response = await request.post('/api/contact/verify', {
    headers: { origin: 'http://localhost:3000' },
    data: { token: 'invalid', action: 'phone' },
  });
  expect(response.status()).toBe(400);
  expect(response.headers()['cache-control']).toContain('no-store');
  expect(
    (
      await request.post('/api/contact/download', {
        headers: { origin: 'http://localhost:3000' },
        data: { grant: '0'.repeat(64) },
      })
    ).status(),
  ).toBe(403);
});
