import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

const rowIds = ['documents', 'goals', 'inbox', 'automations', 'dashboards', 'git'];

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French platform section is prerendered with its copy and its six rows', async ({
    page,
  }) => {
    await page.goto('./');
    const section = page.locator('section#platform');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      fr('home.platform.heading'),
    );
    await expect(section).toContainText(fr('home.platform.lede'));
    await expect(section.getByRole('heading', { level: 3 })).toHaveText(
      rowIds.map((id: string) => fr(`home.platform.${id}.title`)),
    );
    await expect(section.locator('[data-snippet="documents"]')).toContainText(
      fr('home.platform.documents.spec-text'),
    );
    await expect(section.locator('[data-snippet="goals"]')).toContainText(
      fr('home.platform.goals.at-risk'),
    );
    await expect(
      page
        .getByRole('banner')
        .getByRole('link', { name: fr('site.nav.platform') })
        .first(),
    ).toHaveAttribute('href', '/fr/#platform');
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: fr('site.footer.platform') }),
    ).toHaveAttribute('href', '/fr/#platform');
  });
});

test('the French platform section stays prerendered after hydration', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await expect(page.locator('section#platform').getByRole('heading', { level: 3 })).toHaveText(
    rowIds.map((id: string) => fr(`home.platform.${id}.title`)),
  );
  expect(errors).toEqual([]);
});
