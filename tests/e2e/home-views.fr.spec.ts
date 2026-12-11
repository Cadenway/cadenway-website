import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, type Route, test } from '@playwright/test';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

const tabIds = ['list', 'board', 'calendar', 'gantt', 'workload', 'sheet'];

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French views section is prerendered with its copy, its tabs and the list', async ({
    page,
  }) => {
    await page.goto('./');
    const section = page.locator('section#views');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(fr('home.views.heading'));
    await expect(section).toContainText(fr('home.views.lede'));
    await expect(section.getByRole('tablist', { name: fr('home.views.tabs-label') })).toBeVisible();
    await expect(section.getByRole('tab')).toHaveText(
      tabIds.map((id: string) => fr(`home.views.tab.${id}`)),
    );
    await expect(section.getByRole('tabpanel')).toContainText(fr('home.views.task.cad-482'));
    await expect(section.getByRole('tabpanel')).toContainText(fr('home.views.due.today'));
    await expect(section).toContainText(fr('home.views.note'));
    await expect(
      page
        .getByRole('banner')
        .getByRole('link', { name: fr('site.nav.product') })
        .first(),
    ).toHaveAttribute('href', '/fr/#views');
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: fr('site.footer.views') }),
    ).toHaveAttribute('href', '/fr/#views');
  });
});

test('a French click before the views demo hydrates is replayed once on the prerendered tab', async ({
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
    (window as unknown as { prerenderedTablist?: Element | null }).prerenderedTablist =
      document.querySelector('#views [role="tablist"]');
  });
  let release: () => void = () => undefined;
  let held = 0;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const hold = async (route: Route): Promise<void> => {
    if (route.request().resourceType() === 'script') {
      held += 1;
      await gate;
    }
    await route.continue();
  };
  await page.route('**/*', hold);
  const board = page.getByRole('tab', { name: fr('home.views.tab.board') });

  await board.click();
  await expect.poll(() => held, 'the click requests the deferred chunk').toBeGreaterThan(0);
  await expect(board).toHaveAttribute('aria-selected', 'false');
  release();

  await expect(board).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: fr('home.views.tab.board') })).toContainText(
    fr('home.views.status.done'),
  );
  expect(
    await page.evaluate(
      () =>
        document.querySelector('#views [role="tablist"]') ===
        (window as unknown as { prerenderedTablist?: Element | null }).prerenderedTablist,
    ),
    'the hydrated demo keeps the prerendered tab list',
  ).toBe(true);
  expect(errors).toEqual([]);
});

test('the French sheet names its table and its columns in French', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await page.getByRole('tab', { name: fr('home.views.tab.sheet') }).click();

  await expect(
    page.getByRole('table', { name: fr('home.views.sheet.label') }).getByRole('columnheader'),
  ).toHaveText(
    ['task', 'status', 'priority', 'estimate', 'due', 'assignee'].map((id: string) =>
      fr(`home.views.sheet.${id}`),
    ),
  );
});

test('the French views give the bricks their French texts and dates', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const tab = (id: string) => page.getByRole('tab', { name: fr(`home.views.tab.${id}`) });

  await tab('board').click();
  await expect(
    page.getByRole('tabpanel', { name: fr('home.views.tab.board') }).getByRole('group', {
      name: fr('home.views.board.column').replace('{$column}', fr('home.views.status.done')),
    }),
  ).toBeVisible();

  await tab('calendar').click();
  const calendar = page.getByRole('tabpanel', { name: fr('home.views.tab.calendar') });
  await expect(calendar.getByText('Novembre 2026', { exact: true })).toBeVisible();
  await expect(calendar).toContainText(
    fr('home.views.calendar.count-one').replace('{$count}', '1'),
  );
  await expect(
    calendar.getByRole('button', { name: fr('home.views.calendar.today') }),
  ).toBeVisible();

  await tab('gantt').click();
  await expect(
    page
      .getByRole('tabpanel', { name: fr('home.views.tab.gantt') })
      .getByRole('treegrid', { name: fr('home.views.gantt.label') }),
  ).toContainText(fr('home.views.gantt.task'));

  await tab('workload').click();
  await expect(
    page
      .getByRole('tabpanel', { name: fr('home.views.tab.workload') })
      .getByRole('grid', { name: fr('home.views.workload.label') }),
  ).toContainText(fr('home.views.workload.person'));
});
