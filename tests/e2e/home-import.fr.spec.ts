import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, type Route, test } from '@playwright/test';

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

  test('the French import section is prerendered with its copy and the Jira mapping', async ({
    page,
  }) => {
    await page.goto('./');
    const section = page.locator('section#import');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(fr('home.import.heading'));
    await expect(section).toContainText(fr('home.import.lede'));
    const group = section.getByRole('radiogroup', { name: fr('home.import.sources-label') });
    await expect(group.getByRole('radio', { name: 'Jira' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    const preview = section.locator('[data-import-preview]');
    await expect(preview).toContainText(fr('home.import.ready'));
    await expect(preview).toContainText(fr('home.import.jira.note'));
    await expect(preview).toContainText(fr('home.import.jira.action'));
    await expect(
      page
        .getByRole('banner')
        .getByRole('link', { name: fr('site.nav.import') })
        .first(),
    ).toHaveAttribute('href', '/fr/#import');
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: fr('site.footer.import') }),
    ).toHaveAttribute('href', '/fr/#import');
  });
});

test('a French click before the import switcher hydrates is replayed on the prerendered button', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  let release: () => void = () => undefined;
  let held = 0;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/*', async (route: Route): Promise<void> => {
    if (route.request().resourceType() === 'script') {
      held += 1;
      await gate;
    }
    await route.fallback();
  });
  const group = page.getByRole('radiogroup', { name: fr('home.import.sources-label') });

  await group.getByRole('radio', { name: 'CSV' }).click();
  await expect.poll(() => held, 'the click requests the deferred chunk').toBeGreaterThan(0);
  release();

  await expect(group.getByRole('radio', { name: 'CSV' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('[data-import-preview]')).toContainText(fr('home.import.csv.note'));
  expect(errors).toEqual([]);
});
