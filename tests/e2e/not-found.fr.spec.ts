import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { expectPagesToHydrate } from './hydration';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

// The static server answers an unknown address below /fr/ with the French page and the 404 status;
// the dev server answers 200, so the status is checked only against E2E_BASE_URL.
const servesStatus = process.env['E2E_BASE_URL'] !== undefined;

test('an unknown address below /fr/ shows the French not-found page', async ({ page }) => {
  const response = await page.goto('./no-such-page/anywhere');

  if (servesStatus) expect(response?.status()).toBe(404);
  await expect(page).toHaveURL(/\/fr\/no-such-page\/anywhere$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page).toHaveTitle(fr('not-found.page.meta-title'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(fr('not-found.page.title'));
  await expect(page.getByText(fr('not-found.page.lede'))).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(
    page.getByRole('main').getByRole('link', { name: fr('not-found.page.home-link') }),
  ).toHaveAttribute('href', '/fr/');
  await expect(
    page.getByRole('main').getByRole('link', { name: fr('not-found.page.help-link') }),
  ).toHaveAttribute('href', '/fr/help');
});

test('the French not-found page leads back to the French home page', async ({ page }) => {
  await page.goto('./no-such-page');
  await page
    .getByRole('main')
    .getByRole('link', { name: fr('not-found.page.home-link') })
    .click();

  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(fr('home.hero.title'));
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('the French not-found page leads to the French help page', async ({ page }) => {
  await page.goto('./no-such-page');
  await page
    .getByRole('main')
    .getByRole('link', { name: fr('not-found.page.help-link') })
    .click();

  await expect(page).toHaveURL(/\/fr\/help$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(fr('legal.help.title'));
});

test('the French not-found page hydrates its prerendered HTML without a mismatch', async ({
  page,
}) => {
  await expectPagesToHydrate(page, ['./no-such-page'], { notFound: true });
});
