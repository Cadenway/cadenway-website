import { expect, test } from '@playwright/test';

import { expectPagesToHydrate } from './hydration';

// The static server answers an unknown address with the 404 status; the dev servers render the
// page for any address but answer 200, so the status is checked only against a site that serves
// the image's nginx configuration (E2E_BASE_URL).
const servesStatus = process.env['E2E_BASE_URL'] !== undefined;

test('an unknown address shows the not-found page, marked noindex', async ({ page }) => {
  const response = await page.goto('./no-such-page/anywhere');

  if (servesStatus) expect(response?.status()).toBe(404);
  await expect(page).toHaveURL(/\/no-such-page\/anywhere$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Page not found — Cadenway');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await expect(page.getByText('This address does not exist or has moved.')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test('the not-found page leads back to the home page, which is indexable again', async ({
  page,
}) => {
  await page.goto('./no-such-page');
  await page.getByRole('main').getByRole('link', { name: 'Back to home' }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Know where every task stands, without having to ask.',
  );
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('the not-found page leads to the help page', async ({ page }) => {
  await page.goto('./no-such-page');
  await page.getByRole('main').getByRole('link', { name: 'Help' }).click();

  await expect(page).toHaveURL(/\/help$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Help');
});

test('the not-found page hydrates its prerendered HTML without a mismatch', async ({ page }) => {
  await expectPagesToHydrate(page, ['./no-such-page'], { notFound: true });
});

test.describe('against a site serving both locales', () => {
  test.skip(!servesStatus, 'needs E2E_BASE_URL');

  test('real pages still answer 200 and the not-found page itself answers 404', async ({
    page,
  }) => {
    for (const path of ['./', './help', './privacy', './terms']) {
      expect((await page.goto(path))?.status(), path).toBe(200);
    }
    expect((await page.goto('./404'))?.status()).toBe(404);
  });
});
