import { expect, test, type Page } from '@playwright/test';
const mainNav = (page: Page) => page.getByRole('navigation', { name: 'Main navigation' });
async function switchLanguage(page: Page, name: string) {
  await page.getByRole('combobox', { name: 'Language' }).click();
  await page.getByRole('option', { name, exact: true }).click();
}
test('scroll reveals remain in progress halfway into the viewport', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/en');
  const card = page.getByTestId('tile-skills');
  const entry = await card.evaluate((element) => ({
    top: element.parentElement!.getBoundingClientRect().top + scrollY,
    height: Math.min(element.clientHeight, innerHeight),
  }));
  await page.evaluate(async ({ top, height }) => {
    window.scrollTo({ top: top - innerHeight + height * 0.5, behavior: 'instant' });
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  }, entry);
  const opacity = await card.evaluate((element) => Number(getComputedStyle(element).opacity));
  expect(opacity).toBeGreaterThan(0);
  expect(opacity).toBeLessThan(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(card).toHaveCSS('animation-name', 'none');
  await expect(card).toHaveCSS('opacity', '1');
});
test('homepage goes directly from projects to contact without an about section', async ({
  page,
}) => {
  for (const locale of ['en', 'ro', 'ru']) {
    await page.goto('/' + locale);
    await expect(page.locator('#about')).toHaveCount(0);
    await expect(mainNav(page).locator('a[href$="#about"]')).toHaveCount(0);
    await expect(page.locator('#projects + #contact')).toHaveCount(1);
  }
});
test('theme controls fit alongside navigation on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  for (const locale of ['en', 'ro', 'ru']) {
    await page.goto('/' + locale);
    const toggle = page.getByRole('banner').getByRole('button');
    await expect(toggle).toBeVisible();
    const nav = await mainNav(page).boundingBox();
    const controls = await toggle.locator('..').boundingBox();
    const layout = {
      right: controls!.x + controls!.width,
      overlap: nav!.x + nav!.width > controls!.x,
    };
    expect(layout.right).toBeLessThanOrEqual(320);
    expect(layout.overlap).toBe(false);
  }
});
test('theme follows system changes until the visitor chooses a theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/en');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
  const darkColors = await page
    .locator('main > section:first-of-type, [data-testid=tile-lang]')
    .evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).backgroundColor),
    );
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
  const lightColors = await page
    .locator('main > section:first-of-type, [data-testid=tile-lang]')
    .evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).backgroundColor),
    );
  for (let i = 0; i < darkColors.length; i++) expect(darkColors[i]).not.toBe(lightColors[i]);
});
test('theme choice persists across reloads, project pages, and languages', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en');
  const toggle = page.getByRole('button', { name: 'Switch to dark theme' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const response = await page.request.get('/en');
  expect(await response.text()).toMatch(/<html[^>]*data-theme="dark"/);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
  await page.goto('/en/projects/belot');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await switchLanguage(page, 'Română');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Activează tema deschisă' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.getByRole('button', { name: 'Activează tema întunecată' })).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
test('education and certifications sit below languages in the same card', async ({ page }) => {
  await page.goto('/en');
  const card = page.getByTestId('tile-lang');
  await card.scrollIntoViewIfNeeded();
  await expect(card.getByText('Technical University of Moldova', { exact: true })).toBeVisible();
  await expect(card.getByText('Advanced React', { exact: true })).toBeVisible();
  const headings = ['Languages', 'Education', 'Certifications'];
  const positions: number[] = [];
  for (const heading of headings) {
    const box = await card.getByText(heading, { exact: true }).boundingBox();
    expect(box, heading).not.toBeNull();
    positions.push(box!.y);
  }
  expect(positions[1]).toBeGreaterThan(positions[0]);
  expect(positions[2]).toBeGreaterThan(positions[1]);
});
test('selected hero headline remains readable', async ({ page }) => {
  for (const locale of ['en', 'ro', 'ru']) {
    await page.goto('/' + locale);
    const heading = page.locator('main h1');
    await expect(heading).toBeVisible();
    const colors = await heading.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const selection = window.getSelection();
      if (!selection) throw new Error('Text selection is unavailable');
      selection.removeAllRanges();
      selection.addRange(range);
      const style = getComputedStyle(element, '::selection');
      return { foreground: style.color, background: style.backgroundColor };
    });
    expect(colors.foreground).not.toMatch(/^(transparent|rgba\([^)]*,\s*0\))$/);
    expect(colors.foreground).not.toBe(colors.background);
  }
});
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
  await switchLanguage(page, 'Română');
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
