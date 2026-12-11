import { expect, test } from '@playwright/test';

test('no cookie banner shows while the site uses strictly necessary storage only', async ({
  page,
}) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await expect(page.getByRole('region', { name: 'Cookies on Cadenway' })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('cadenway-consent'))).toBeNull();
  const cookies = await page.context().cookies();
  expect(cookies.map((cookie) => cookie.name)).toEqual(['cw_locale']);
});

test('the footer Cookies link opens the preferences listing what the site stores', async ({
  page,
}) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' });

  await link.click();
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/en\/help$/u);
  await expect(dialog.getByText('Cadenway uses no optional cookie or tracker')).toBeVisible();
  await expect(dialog.getByRole('switch')).toHaveCount(0);
  for (const name of [
    'cw_locale',
    'cadenway-theme',
    'cadenway-accessibility',
    'cadenway-consent',
  ]) {
    await expect(dialog.locator('code', { hasText: name })).toBeVisible();
  }

  await dialog.getByRole('button', { name: 'Close' }).last().click();
  await expect(dialog).toBeHidden();
  await expect(link).toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem('cadenway-consent'))).toBeNull();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the Cookies link leads to the cookies section of the privacy policy', async ({ page }) => {
    await page.goto('./help');

    await page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' }).click();
    await expect(page).toHaveURL(/\/en\/privacy#privacy-cookies$/u);
    await expect(page.getByRole('heading', { name: '8. Cookies and local storage' })).toBeVisible();
  });
});
