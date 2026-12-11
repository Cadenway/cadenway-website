import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { holdScripts } from './hydration';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French statuses section is prerendered with the task and the ten statuses', async ({
    page,
  }) => {
    await page.goto('./');

    const section = page.locator('section#statuses');
    await expect(
      section.getByRole('heading', { level: 2, name: fr('home.statuses.title') }),
    ).toBeVisible();
    await expect(section.getByText(fr('home.statuses.task.title'))).toBeVisible();
    await expect(section.getByText(fr('home.statuses.hint.progress'))).toBeVisible();
    await expect(
      section
        .getByRole('radiogroup', { name: fr('home.statuses.category.not-started') })
        .getByRole('radio'),
    ).toHaveText(['triage', 'backlog', 'todo'].map((key) => fr(`home.statuses.status.${key}`)));
    await expect(
      section
        .getByRole('radiogroup', { name: fr('home.statuses.category.closed') })
        .getByRole('radio'),
    ).toHaveText(['done', 'cancelled'].map((key) => fr(`home.statuses.status.${key}`)));
    await expect(
      section.getByRole('radio', { name: fr('home.statuses.priority.urgent') }),
    ).toHaveAttribute('aria-checked', 'true');
    await expect(section.getByText(fr('home.statuses.note'))).toBeVisible();
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: fr('site.footer.statuses') }),
    ).toHaveAttribute('href', '/fr/#statuses');
  });
});

test('a French status pressed before hydration is applied once the pickers hydrate', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  const section = page.locator('section#statuses');
  const blocked = section.getByRole('radio', {
    name: fr('home.statuses.status.blocked'),
    exact: true,
  });
  await blocked.evaluate((button: Element) => {
    (window as unknown as { prerenderedBlocked?: Element }).prerenderedBlocked = button;
  });

  const scripts = await holdScripts(page);
  await blocked.click();
  // The pickers may share their code with the sections above, so the click can hydrate them
  // without a new chunk.
  scripts.release();

  await expect(section.locator('[aria-live="polite"]')).toHaveText(
    fr('home.statuses.status.blocked'),
  );
  await expect(blocked).toHaveAttribute('aria-checked', 'true');
  await expect(section.getByText(fr('home.statuses.hint.blocked'))).toBeVisible();
  expect(
    await blocked.evaluate(
      (button: Element) =>
        button === (window as unknown as { prerenderedBlocked?: Element }).prerenderedBlocked,
    ),
    'the prerendered button is kept',
  ).toBe(true);
  expect(errors).toEqual([]);
});
