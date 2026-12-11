import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

test('the French accessibility settings speak French and apply at once', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: fr('site.header.accessibility') }).click();
  const dialog = page.getByRole('dialog', { name: fr('site.accessibility.title') });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(fr('site.accessibility.text-size'))).toBeVisible();
  const large: string = new Intl.NumberFormat('fr', { style: 'percent' }).format(1.15);
  await dialog.getByRole('radio', { name: large }).click();
  await dialog
    .getByRole('switch', { name: new RegExp(`^${fr('site.accessibility.underline')}`, 'u') })
    .click();

  await expect(page.locator('html')).toHaveAttribute('data-text-size', '115');
  await expect(page.locator('html')).toHaveAttribute('data-underline-links', '');
  await expect(dialog.getByRole('button', { name: fr('site.accessibility.reset') })).toBeEnabled();
});
