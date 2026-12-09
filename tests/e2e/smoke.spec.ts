import { expect, test } from '@playwright/test';

test('the English landing page links to the help page and updates the metadata', async ({
  page,
}) => {
  await page.goto('./');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Cadenway — project management for teams');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Your projects move forward. So does your team.',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/fr/',
  );
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
    'href',
    'https://app.cadenway.com/en/login',
  );

  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Help' })
    .click();

  await expect(page).toHaveURL(/\/help$/);
  await expect(page).toHaveTitle('Help — Cadenway');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Help');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/help',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/fr/help',
  );
});

for (const { path, link, title } of [
  { path: 'privacy', link: 'Privacy', title: 'Privacy policy' },
  { path: 'terms', link: 'Terms', title: 'Terms of use' },
]) {
  test(`the footer reaches the provisional /${path} page`, async ({ page }) => {
    await page.goto('./');
    await page.getByRole('contentinfo').getByRole('link', { name: link }).click();

    await expect(page).toHaveURL(new RegExp(`/${path}$`));
    await expect(page).toHaveTitle(`${title} — Cadenway`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByText('This document is being written')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://cadenway.com/${path}`,
    );

    await page.getByRole('main').getByRole('link', { name: 'Help' }).click();
    await expect(page).toHaveURL(/\/help$/);
  });
}
