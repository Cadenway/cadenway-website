import { expect, test } from '@playwright/test';

test('the landing page links to the public help page and updates the metadata', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Cadenway — gestion de projet pour les équipes');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Vos projets avancent. Votre équipe aussi.',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/',
  );

  await page
    .getByRole('navigation', { name: 'Navigation principale' })
    .getByRole('link', { name: 'Aide' })
    .click();

  await expect(page).toHaveURL(/\/help$/);
  await expect(page).toHaveTitle('Aide — Cadenway');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aide');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/help',
  );
});

for (const { path, link, title, heading } of [
  { path: '/privacy', link: 'Confidentialité', title: 'Privacy policy', heading: 'Privacy policy' },
  { path: '/terms', link: 'Conditions', title: 'Terms of use', heading: 'Terms of use' },
]) {
  test(`the footer reaches the provisional ${path} page`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('contentinfo').getByRole('link', { name: link }).click();

    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page).toHaveTitle(`${title} — Cadenway`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.getByText('This document is being written')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://cadenway.com${path}`,
    );

    await page.getByRole('main').getByRole('link', { name: 'Help' }).click();
    await expect(page).toHaveURL(/\/help$/);
  });
}
