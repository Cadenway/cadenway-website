import { expect, type Page, type Route, test } from '@playwright/test';

const tabNames = ['List', 'Board', 'Calendar', 'Gantt', 'Workload', 'Sheet'];

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered views section shows its copy, its tabs and the list view', async ({
    page,
  }) => {
    await page.goto('./');
    const section = page.locator('section#views');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'Everyone works in their own view, on the same tasks.',
    );
    await expect(section).toContainText('A task exists only once');
    await expect(section.getByRole('tablist', { name: 'Views of the list' })).toBeVisible();
    await expect(section.getByRole('tab')).toHaveText(tabNames);
    await expect(section.getByRole('tab', { name: 'List' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const panel = section.getByRole('tabpanel', { name: 'List' });
    await expect(panel).toContainText('Redesign the SSO sign-in screen');
    await expect(panel).toContainText('In progress');
    await expect(section.locator('cw-home-views-loading, cw-home-views-error')).toHaveCount(0);
    await expect(section).toContainText(
      'Also in every space: a public request form, the activity feed and the timesheet.',
    );
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Product' }).first(),
    ).toHaveAttribute('href', '/en/#views');
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: 'Views' }),
    ).toHaveAttribute('href', '/en/#views');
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
    await route.continue();
  };
  await page.route('**/*', hold);
  return { release, held: () => count };
}

test('key presses before the views demo hydrates are replayed once each on the prerendered tabs', async ({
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
  const { release, held } = await holdScripts(page);
  const list = page.getByRole('tab', { name: 'List' });

  await list.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(held, 'the key press requests the deferred chunk').toBeGreaterThan(0);
  await page.keyboard.press('ArrowRight');
  await expect(list).toHaveAttribute('aria-selected', 'true');
  release();

  const calendar = page.getByRole('tab', { name: 'Calendar' });
  await expect(calendar).toHaveAttribute('aria-selected', 'true');
  await expect(calendar).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Board' })).toHaveAttribute('aria-selected', 'false');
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

test('an arrow key pressed before the page boots is replayed on the prerendered tabs', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const { release, held } = await holdScripts(page);
  await page.goto('./', { waitUntil: 'commit' });
  const list = page.getByRole('tab', { name: 'List' });
  await expect(list).toBeVisible();

  await list.focus();
  await page.keyboard.press('ArrowRight');
  expect(held(), 'the application has not booted yet').toBeGreaterThan(0);
  release();

  const board = page.getByRole('tab', { name: 'Board' });
  await expect(board).toHaveAttribute('aria-selected', 'true');
  await expect(board).toBeFocused();
  expect(errors).toEqual([]);
});

test('an arrow key replayed after the visitor left the demo switches the view and leaves the focus where they went', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const { release, held } = await holdScripts(page);
  await page.goto('./', { waitUntil: 'commit' });
  const list = page.getByRole('tab', { name: 'List' });
  await expect(list).toBeVisible();
  const outside = page.getByRole('banner').getByRole('link', { name: 'Pricing' }).first();

  await list.focus();
  await page.keyboard.press('ArrowRight');
  expect(held(), 'the application has not booted yet').toBeGreaterThan(0);
  await outside.focus();
  release();

  await expect(page.getByRole('tab', { name: 'Board' })).toHaveAttribute('aria-selected', 'true');
  await expect(outside).toBeFocused();
  expect(errors).toEqual([]);
});

test('a key press replayed after the visitor tabbed into the view switches it once and keeps the focus in the view', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const { release, held } = await holdScripts(page);
  const list = page.getByRole('tab', { name: 'List' });

  await list.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(held, 'the key press requests the deferred chunk').toBeGreaterThan(0);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('tabpanel', { name: 'List' })).toBeFocused();
  release();

  await expect(page.getByRole('tab', { name: 'Board' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: 'Calendar' })).toHaveAttribute(
    'aria-selected',
    'false',
  );
  await expect(page.getByRole('tabpanel', { name: 'Board' })).toBeFocused();
  expect(errors).toEqual([]);
});

test('a click before the views demo hydrates is replayed once on the prerendered tab', async ({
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
  const { release, held } = await holdScripts(page);
  const board = page.getByRole('tab', { name: 'Board' });

  await board.click();
  await expect.poll(held, 'the click requests the deferred chunk').toBeGreaterThan(0);
  await expect(board).toHaveAttribute('aria-selected', 'false');
  release();

  await expect(board).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: 'Board' })).toContainText('Done');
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

test('Tab from the selected tab enters every view', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  for (const view of ['List', 'Board', 'Calendar', 'Gantt', 'Workload', 'Sheet']) {
    const tab = page.getByRole('tab', { name: view });
    await tab.click();
    const panel = page.getByRole('tabpanel', { name: view });
    await expect(panel).toBeVisible();
    await tab.focus();
    await page.keyboard.press('Tab');
    expect(
      await panel.evaluate((element: Element) => {
        const active: Element | null = document.activeElement;
        return element.contains(active)
          ? 'inside'
          : `${active?.tagName ?? ''} ${active?.textContent.slice(0, 40) ?? ''}`;
      }),
      `Tab enters the ${view} view`,
    ).toBe('inside');
  }
});

test('the Gantt gives each task and the milestone their dates in words', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  await page.getByRole('tab', { name: 'Gantt' }).click();
  const gantt = page.getByRole('tabpanel', { name: 'Gantt' });

  await expect(
    gantt.getByRole('button', {
      name: 'Redesign the SSO sign-in screen, In progress, from Wednesday, November 4 to Thursday, November 12',
    }),
  ).toBeVisible();
  await expect(
    gantt.getByRole('button', { name: 'Feature freeze, Friday, November 13' }),
  ).toBeVisible();
});

test('the tabs switch views by click and by arrow keys, wrapping at both ends', async ({
  page,
}) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const section = page.locator('section#views');

  await section.getByRole('tab', { name: 'Board' }).click();
  await expect(section.getByRole('tab', { name: 'Board' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(section.getByRole('tabpanel', { name: 'Board' })).toContainText('Done');

  await section.getByRole('tab', { name: 'List' }).click();
  await page.keyboard.press('ArrowLeft');
  const sheet = section.getByRole('tab', { name: 'Sheet' });
  await expect(sheet).toBeFocused();
  await expect(sheet).toHaveAttribute('aria-selected', 'true');
  await expect(sheet).toHaveAttribute('tabindex', '0');
  await expect(
    section.getByRole('table', { name: 'Sprint 14 as a sheet' }).getByRole('columnheader'),
  ).toHaveText(['Task', 'Status', 'Priority', 'Estimate', 'Due date', 'Assignee']);

  await page.keyboard.press('ArrowRight');
  await expect(section.getByRole('tab', { name: 'List' })).toBeFocused();
  await expect(section.getByRole('tabpanel', { name: 'List' })).toBeVisible();
});

test('the Product link of the header reaches the views section and becomes current', async ({
  page,
}) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const product = page.getByRole('banner').getByRole('link', { name: 'Product' }).first();

  await product.click();

  await expect(page).toHaveURL(/\/#views$/u);
  await expect(page.locator('section#views')).toBeInViewport();
  await expect(product).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('section#views')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('tab', { name: 'List' })).toBeFocused();
});

test('the list view names the priority of each task to assistive technology', async ({ page }) => {
  await page.goto('./');
  const row = page
    .getByRole('tabpanel', { name: 'List' })
    .getByText('Redesign the SSO sign-in screen')
    .locator('..');

  await expect(row.getByText('High', { exact: true })).toHaveClass(/sr-only/u);
});

test('a workload day opens on the tasks behind its hours', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  await page.getByRole('tab', { name: 'Workload' }).click();
  const grid = page
    .getByRole('tabpanel', { name: 'Workload' })
    .getByRole('grid', { name: 'Team workload, week of November 9' });

  await grid
    .getByRole('gridcell', {
      name: 'Hugo Dubois, Wednesday, November 11: 10 h of 8 h, overloaded, 1 task',
    })
    .click();
  const popover = page.getByRole('dialog');

  await expect(popover).toContainText('Regenerate MFA backup codes');
  await expect(popover).toContainText('10 h');
  await expect(popover).not.toContainText('No task that day.');
});

test('a view whose chunk fails to load says so and reloads the page on demand', async ({
  page,
}) => {
  const pending = new Set<string>();
  page.on('request', (request) => {
    if (request.resourceType() === 'script') pending.add(request.url());
  });
  page.on('requestfinished', (request) => pending.delete(request.url()));
  page.on('requestfailed', (request) => pending.delete(request.url()));
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const list = page.getByRole('tab', { name: 'List' });
  await page.getByRole('tab', { name: 'Sheet' }).click();
  await expect(page.getByRole('tabpanel', { name: 'Sheet' })).toBeVisible();
  await expect.poll(() => pending.size, 'the hydrated section has every script it needs').toBe(0);
  await page.route('**/*.js', (route) => route.abort('internetdisconnected'));

  await page.getByRole('tab', { name: 'Board' }).click();
  const board = page.getByRole('tabpanel', { name: 'Board' });
  const error = board.getByRole('alert');

  await expect(error).toContainText('This view could not load');
  await expect(error).toContainText('Reload the page to see the demo.');
  await expect(board.locator('cw-kanban')).toHaveCount(0);
  const reload = error.getByRole('button', { name: 'Reload the page' });
  await expect(reload).toBeVisible();

  await page.unroute('**/*.js');
  await Promise.all([page.waitForEvent('load'), reload.click()]);
  await expect(list).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('the bricks stylesheet waits for the first heavy view, which then draws styled', async ({
  page,
}) => {
  const sheets: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('views-bricks.css')) sheets.push(request.url());
  });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  await page.getByRole('tab', { name: 'Sheet' }).click();
  await page.waitForLoadState('networkidle');
  expect(sheets, 'the page and the light views never ask for it').toEqual([]);

  const rules = [
    { view: 'Board', selector: '.duration-150', property: 'transition-duration', value: '0.15s' },
    { view: 'Calendar', selector: '.h-24', property: 'height', value: '96px' },
    { view: 'Gantt', selector: '.overflow-clip', property: 'overflow-x', value: 'clip' },
    {
      view: 'Workload',
      selector: '.border-separate',
      property: 'border-collapse',
      value: 'separate',
    },
  ];
  for (const { view, selector, property, value } of rules) {
    await page.getByRole('tab', { name: view }).click();
    const styled = page.getByRole('tabpanel', { name: view }).locator(selector).first();
    await expect(styled, `${view} draws ${selector}`).toHaveCSS(property, value);
  }
  expect(sheets.map((url) => new URL(url).pathname)).toEqual(['/en/views-bricks.css']);
});

test('a stalled bricks stylesheet ends in the error state, and the settings panel retry draws the board without a reload', async ({
  page,
}) => {
  test.setTimeout(40_000);
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested: string[] = [];
  await page.route(/\/views-bricks\.css(?:\?.*)?$/u, async (route) => {
    requested.push(new URL(route.request().url()).search);
    if (requested.length > 1) return route.continue();
    await released;
    return route.continue();
  });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-visit', 'same');
  });

  await page.getByRole('tab', { name: 'Board' }).click();
  const board = page.getByRole('tabpanel', { name: 'Board' });
  await expect(board.getByRole('alert')).toContainText('This view could not load', {
    timeout: 12_000,
  });
  await expect(board.locator('cw-kanban')).toHaveCount(0);

  await page.getByRole('button', { name: 'Accessibility settings' }).click();
  await expect(page.getByRole('dialog', { name: 'Accessibility settings' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(board.locator('cw-kanban')).toHaveCount(1);
  await expect(board.getByRole('alert')).toHaveCount(0);
  expect(requested).toEqual(['', '?retry=1']);
  expect(await page.locator('html').getAttribute('data-visit')).toBe('same');
  release();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the list view keeps the status, the title and the priority of each task', async ({
    page,
  }) => {
    await page.goto('./');
    const row = page
      .getByRole('tabpanel', { name: 'List' })
      .getByText('Redesign the SSO sign-in screen')
      .locator('..');

    await expect(row.getByText('CAD-482')).toBeHidden();
    await expect(row.getByText('Nov 12')).toBeHidden();
    await expect(page.getByRole('tab', { name: 'List' })).toBeVisible();
  });

  test('at 320 px the Gantt task names leave room for the timeline', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    await page.getByRole('tab', { name: 'Gantt' }).click();
    const timeline = page
      .getByRole('tabpanel', { name: 'Gantt' })
      .getByRole('treegrid', { name: 'Sprint 14 as a Gantt chart' });
    const name = timeline.getByRole('gridcell').filter({ hasText: 'Redesign the SSO' }).first();

    const timelineBox = await timeline.boundingBox();
    const nameBox = await name.boundingBox();
    expect(
      (timelineBox?.width ?? 0) - (nameBox?.width ?? Infinity),
      'the bars keep about three days of the window',
    ).toBeGreaterThanOrEqual(100);
    expect(
      await timeline.evaluate((element: Element) => element.scrollWidth > element.clientWidth),
      'the timeline scrolls sideways',
    ).toBe(true);
  });

  test('the calendar scrolls sideways at a readable width, so each entry shows its task', async ({
    page,
  }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    await page.getByRole('tab', { name: 'Calendar' }).click();
    const calendar = page.getByRole('tabpanel', { name: 'Calendar' });
    const entry = calendar.getByText('Redesign the SSO sign-in screen').first();

    await expect(calendar.getByText('November 2026')).toBeVisible();
    expect(
      await calendar.evaluate((element: Element) => element.scrollWidth > element.clientWidth),
      'the calendar scrolls sideways',
    ).toBe(true);
    expect((await entry.boundingBox())?.width ?? 0).toBeGreaterThanOrEqual(80);
  });

  test('the Gantt task names wrap and show in full in the narrow name column', async ({ page }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    await page.getByRole('tab', { name: 'Gantt' }).click();
    const timeline = page
      .getByRole('tabpanel', { name: 'Gantt' })
      .getByRole('treegrid', { name: 'Sprint 14 as a Gantt chart' });

    for (const name of [
      'Gantt: drag to reschedule',
      'Redesign the SSO sign-in screen',
      'Rate-limit API tokens',
      'CSV export of filtered tasks',
      'Email notifications for mentions',
      'Organization quotas page',
    ]) {
      const text = timeline.getByRole('gridcell').getByText(name, { exact: true }).first();
      expect(
        await text.evaluate((element: Element) => element.scrollHeight <= element.clientHeight + 1),
        `${name} is not clipped`,
      ).toBe(true);
    }
  });

  test('turning the phone to portrait narrows the Gantt task names', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 700 });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    await page.getByRole('tab', { name: 'Gantt' }).click();
    const name = page
      .getByRole('tabpanel', { name: 'Gantt' })
      .getByRole('gridcell')
      .filter({ hasText: 'Redesign the SSO' })
      .first();
    await expect.poll(async () => (await name.boundingBox())?.width ?? 0).toBeGreaterThan(200);

    await page.setViewportSize({ width: 390, height: 844 });

    await expect.poll(async () => (await name.boundingBox())?.width ?? Infinity).toBeLessThan(200);
  });
});
