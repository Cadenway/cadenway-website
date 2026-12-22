import { expect, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';

test.beforeEach(async ({ page }) => {
  await answerNoDesktopUpdate(page);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered import section carries its copy, the described mapping and three steps', async ({
    page,
  }) => {
    await page.goto('./');
    const section = page.locator('section#import');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'Leave your old tool in three weeks.',
    );
    await expect(section).toContainText('Statuses and people are matched on import');
    await expect(section).toContainText(
      'Open and To Do become To do, In Progress becomes In progress, Code Review becomes In review and Done stays Done.',
    );
    await expect(section.getByText('jira-export.csv')).toBeVisible();
    await expect(section.getByText('Code Review', { exact: true })).toBeVisible();
    await expect(section.getByRole('heading', { level: 3 })).toHaveText([
      'Import what you have',
      'Pilot one sprint',
      'Invite everyone',
    ]);
    await expect(section.getByRole('listitem').last()).toContainText(
      'The old tool stays read-only, for its history.',
    );
    for (const name of ['Jira', 'Trello']) {
      await expect(page.getByRole('contentinfo').getByRole('link', { name })).toHaveAttribute(
        'href',
        '/en/#import',
      );
    }
  });
});

test('the mapping waits below the screen, then ends with every status in view', async ({
  page,
}) => {
  await page.goto('./');
  const card = page.locator('section#import .group\\/drawing');
  const done = card.locator('li', { has: page.locator('cw-status-icon') }).last();

  await expect(card).toHaveAttribute('data-waiting', '');
  await card.evaluate((element: Element) => {
    element.scrollIntoView({ block: 'center', behavior: 'instant' });
  });

  await expect(card).toHaveAttribute('data-seen', '');
  await expect(card).not.toHaveAttribute('data-waiting');
  await expect(done).toHaveCSS('opacity', '1');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the mapping stands at rest from the start', async ({ page }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    const card = page.locator('section#import .group\\/drawing');

    await expect(card).not.toHaveAttribute('data-waiting');
    await expect(card.locator('li', { has: page.locator('cw-status-icon') }).last()).toHaveCSS(
      'opacity',
      '1',
    );
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 320, height: 844 } });

  test('the mapping shows every status of both tools whole', async ({ page }) => {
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
});
