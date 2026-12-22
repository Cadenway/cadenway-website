import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';

test.beforeEach(async ({ page }) => {
  await answerNoDesktopUpdate(page);
});

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French import section is prerendered with its copy, mapping and steps', async ({
    page,
  }) => {
    await page.goto('./');
    const section = page.locator('section#import');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(fr('home.import.heading'));
    await expect(section).toContainText(fr('home.import.lede'));
    await expect(section).toContainText(fr('home.import.description'));
    await expect(section.getByText(fr('home.import.file'))).toBeVisible();
    await expect(section.getByRole('heading', { level: 3 })).toHaveText([
      fr('home.import.step.import.title'),
      fr('home.import.step.pilot.title'),
      fr('home.import.step.invite.title'),
    ]);
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Jira' })).toHaveAttribute(
      'href',
      '/fr/#import',
    );
  });
});

// The French status names are longer than the English ones: the narrowest phone must hold them.
test('the French mapping shows every status name whole on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('./');
  const names = page.locator('section#import [data-drawing] li > span.truncate');

  await expect(names).toHaveCount(9);
  for (const name of await names.all()) {
    expect(
      await name.evaluate((element: Element) => element.scrollWidth <= element.clientWidth),
      (await name.textContent()) ?? '',
    ).toBe(true);
  }
});
