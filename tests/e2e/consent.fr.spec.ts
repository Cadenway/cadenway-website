import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

test('the French Cookies link opens the French preferences', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: fr('site.footer.cookies') })
    .click();
  const dialog = page.getByRole('dialog', { name: fr('site.consent.preferences.title') });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(fr('site.consent.preferences.necessary'))).toBeVisible();
  await expect(dialog.getByText(fr('site.consent.kind.local-storage')).first()).toBeVisible();
});

test('the French language link shows the British flag before English', async ({ page }) => {
  await page.goto('./');

  const link = page.getByRole('contentinfo').getByRole('link', { name: 'English' });
  await expect(link).toHaveAttribute('hreflang', 'en');
  await expect(link.locator('ng-icon[aria-hidden="true"] svg path[fill="#012169"]')).toHaveCount(1);
});
