import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French shell links within /fr/ and to the French web application', async ({ page }) => {
    await page.goto('./help');

    const banner = page.getByRole('banner');
    await expect(banner.getByRole('link', { name: fr('site.header.home') })).toHaveAttribute(
      'href',
      '/fr/',
    );
    await expect(banner.getByRole('link', { name: fr('site.header.sign-in') })).toHaveAttribute(
      'href',
      `${webappOrigin}/fr/login`,
    );
    await expect(banner.getByRole('link', { name: fr('site.header.download') })).toHaveAttribute(
      'href',
      '/fr/#download',
    );
    await expect(
      page.getByRole('link', { name: fr('site.shell.skip-to-content') }),
    ).toHaveAttribute('href', '/fr/help#main');
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: fr('site.footer.help') }),
    ).toHaveAttribute('href', '/fr/help');
  });
});

test('the French skip link stays on the French page', async ({ page }) => {
  await page.goto('./terms');
  await page.waitForLoadState('networkidle');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/fr\/terms#main$/u);
  await expect(page.getByRole('main')).toBeFocused();
});

test('the French shell names its controls in French', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const banner = page.getByRole('banner');

  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('button', { name: fr('site.header.theme-to-dark') })).toBeVisible();
  await expect(footer.getByRole('button', { name: fr('site.header.accessibility') })).toBeVisible();
  const summary = banner.locator('summary');
  await expect(summary).toHaveAttribute('aria-label', fr('site.header.menu'));
  await summary.click();
  await expect(banner.locator('details')).toHaveAttribute('open', '');
});
