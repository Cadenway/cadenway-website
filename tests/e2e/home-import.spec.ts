import { expect, type Page, type Route, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';

test.beforeEach(async ({ page }) => {
  await answerNoDesktopUpdate(page);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered import section shows its copy and the Jira mapping', async ({ page }) => {
    await page.goto('./');
    const section = page.locator('section#import');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'Arrive with your history.',
    );
    await expect(section).toContainText('Cadenway matches the statuses and the people on its own');
    const group = section.getByRole('radiogroup', { name: 'Source tool' });
    await expect(group.getByRole('radio')).toHaveText(['Trello', 'Jira', 'CSV']);
    await expect(group.getByRole('radio', { name: 'Jira' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    const preview = section.locator('[data-import-preview]');
    await expect(preview).toHaveAttribute('aria-live', 'polite');
    await expect(preview).toContainText('jira-export-cad.csv');
    await expect(preview).toContainText('Analysis ready');
    await expect(preview).toContainText('Code Review');
    await expect(preview).toContainText('Import 912 tasks');
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Import' }).first(),
    ).toHaveAttribute('href', '/en/#import');
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: 'Import your projects' }),
    ).toHaveAttribute('href', '/en/#import');
  });
});

/**
 * Function holdScripts
 *
 * @description
 * Holds every script request from now on until the returned function is called, so a deferred
 * chunk cannot load before the test releases it. The route stays in place, letting later requests
 * through: removing it while a request is held would answer that request twice.
 *
 * @param {Page} page - The Playwright page.
 * @returns {Promise<{ release: () => void; held: () => number }>} Releases the held requests, and
 * counts the script requests held so far.
 */
async function holdScripts(page: Page): Promise<{ release: () => void; held: () => number }> {
  let release: () => void = () => undefined;
  let count = 0;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const hold = async (route: Route): Promise<void> => {
    if (route.request().resourceType() === 'script') {
      count += 1;
      await gate;
    }
    await route.fallback();
  };
  await page.route('**/*', hold);
  return { release, held: () => count };
}

test('a click before the import switcher hydrates is replayed on the prerendered buttons', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => {
    (window as unknown as { prerenderedGroup?: Element | null }).prerenderedGroup =
      document.querySelector('#import [role="radiogroup"]');
  });
  const { release, held } = await holdScripts(page);
  const group = page.getByRole('radiogroup', { name: 'Source tool' });

  await group.getByRole('radio', { name: 'Trello' }).click();
  await expect.poll(held, 'the click requests the deferred chunk').toBeGreaterThan(0);
  await expect(group.getByRole('radio', { name: 'Jira' })).toHaveAttribute('aria-checked', 'true');
  release();

  await expect(group.getByRole('radio', { name: 'Trello' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(group.getByRole('radio', { name: 'Jira' })).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('[data-import-preview]')).toContainText('atelier-nord-product.json');
  expect(
    await page.evaluate(
      () =>
        document.querySelector('#import [role="radiogroup"]') ===
        (window as unknown as { prerenderedGroup?: Element | null }).prerenderedGroup,
    ),
    'the hydrated switcher keeps the prerendered group',
  ).toBe(true);
  expect(errors).toEqual([]);
});

test('each source button shows its own mapping', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const section = page.locator('section#import');
  const preview = section.locator('[data-import-preview]');

  await section.getByRole('radio', { name: 'CSV' }).click();
  await expect(section.getByRole('radio', { name: 'CSV' })).toHaveAttribute('aria-checked', 'true');
  await expect(preview).toContainText('projects-2026.csv');
  await expect(preview).toContainText('Recognized columns: title, status, due date, assignee.');
  await expect(preview).toContainText('Camille Martin');

  await section.getByRole('radio', { name: 'Jira' }).click();
  await expect(preview).toContainText('Subtasks and comments kept.');
  await expect(section.getByRole('radio', { name: 'CSV' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 320, height: 844 } });

  test('the preview drops its ready badge and keeps the mapping', async ({ page }) => {
    await page.goto('./');
    const preview = page.locator('[data-import-preview]');

    await expect(preview.getByText('Analysis ready')).toBeHidden();
    await expect(preview).toContainText('In Progress');
    await expect(preview).toContainText('Import 912 tasks');
  });

  test('the CSV mapping shows every source value and person whole', async ({ page }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    const section = page.locator('section#import');
    await section.getByRole('radio', { name: 'CSV' }).click();
    const values = section
      .locator('[data-import-preview] code')
      .or(
        section
          .locator('[data-import-preview]')
          .getByText('Camille Martin', { exact: true })
          .last(),
      );

    await expect(values.filter({ hasText: 'camille@atelier-nord.fr' })).toBeVisible();
    for (const value of await values.all()) {
      expect(
        await value.evaluate((element: Element) => element.scrollWidth <= element.clientWidth),
        await value.innerText(),
      ).toBe(true);
    }
  });
});
