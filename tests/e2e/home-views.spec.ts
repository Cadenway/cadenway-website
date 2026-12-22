import { expect, type Page, test } from '@playwright/test';

import { expectClickBeforeScriptsReplayed, holdScripts } from './hydration';

const ROLES = ['Development', 'Product', 'Team lead'] as const;

/**
 * Function expectView
 *
 * @description
 * Checks that the tab of a role is the selected one and the only tab stop, that the panel takes its
 * name, and that the drawing of its view is the only one shown.
 *
 * @param {Page} page - The Playwright page, on the home page.
 * @param {number} position - Position of the role among the tabs.
 * @returns {Promise<void>} Resolves once checked.
 */
async function expectView(page: Page, position: number): Promise<void> {
  const section = page.locator('section#views');
  const tabs = section.getByRole('tab');
  for (const index of ROLES.keys()) {
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', String(index === position));
    await expect(tabs.nth(index)).toHaveAttribute('tabindex', index === position ? '0' : '-1');
  }
  await expect(section.getByRole('tabpanel', { name: ROLES[position] })).toBeVisible();
  // One frame per view, in the order of the tabs, inside the single drawing.
  const frames = section.locator('cw-home-drawing > div > div > div');
  await expect(frames).toHaveCount(3);
  for (const index of ROLES.keys()) {
    await expect(frames.nth(index)).toBeVisible({ visible: index === position });
  }
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered views section names three roles and draws the board', async ({ page }) => {
    await page.goto('./');

    await expect(page.locator('section#views').getByRole('tab')).toHaveText(
      ROLES.map((role) => new RegExp(`^${role}`, 'u')),
    );
    await expectView(page, 0);
    await expect(page.locator('section#views')).toContainText(
      'The board of sprint 14: task CAD-482 moves from In progress to In review.',
    );
  });
});

test('a click on a role shows its drawing and its description', async ({ page }) => {
  await page.goto('./');
  const section = page.locator('section#views');

  await section.getByRole('tab', { name: 'Product' }).click();
  await expectView(page, 1);
  await expect(section).toContainText('The Gantt of sprint 14 in November 2026');

  await section.getByRole('tab', { name: 'Team lead' }).click();
  await expectView(page, 2);
  await expect(section).toContainText('The team dashboard: 95 open tasks');

  await section.getByRole('tab', { name: 'Development' }).click();
  await expectView(page, 0);
});

test('the arrow keys, Home and End move between the roles and keep the focus', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const tabs = page.locator('section#views').getByRole('tab');
  await tabs.first().focus();

  for (const [key, position] of [
    ['ArrowRight', 1],
    ['ArrowDown', 2],
    ['ArrowRight', 0],
    ['ArrowLeft', 2],
    ['ArrowUp', 1],
    ['Home', 0],
    ['End', 2],
  ] as const) {
    await page.keyboard.press(key);
    await expectView(page, position);
    await expect(tabs.nth(position)).toBeFocused();
  }
});

test('Tab goes from the role just picked to the picture it shows', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const section = page.locator('section#views');
  await section.getByRole('tab').first().focus();

  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Tab');
  await expect(section.getByRole('tabpanel', { name: 'Product' })).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(section.getByRole('tab', { name: 'Product' })).toBeFocused();
});

test('the roles stand below the window', async ({ page }) => {
  await page.goto('./');
  const section = page.locator('section#views');
  const picture = await section.getByRole('tabpanel').boundingBox();
  const roles = await section.getByRole('tablist').boundingBox();

  expect(roles?.y ?? 0).toBeGreaterThan((picture?.y ?? 0) + (picture?.height ?? Infinity));
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the card of the board changes column once, not each time the board comes back', async ({
    page,
  }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    const section = page.locator('section#views');
    await section.getByRole('tab').first().scrollIntoViewIfNeeded();
    await expect(section.locator('[data-seen]')).toBeAttached();
    const card = section.locator('.group-data-seen\\/drawing\\:animate-board-drag');
    const moves = (): Promise<string[]> =>
      card.evaluate((element: Element) =>
        element.getAnimations().map((animation: Animation) => animation.playState),
      );
    expect(await moves()).toEqual(['running']);
    await card.evaluate((element: Element) => {
      for (const animation of element.getAnimations()) animation.finish();
    });
    expect(await moves()).toEqual(['finished']);

    await section.getByRole('tab', { name: 'Product' }).click();
    await expectView(page, 1);
    await section.getByRole('tab', { name: 'Development' }).click();
    await expectView(page, 0);

    expect(await moves()).toEqual(['finished']);
  });
});

test('a click on a role before the scripts run is replayed once', async ({ page }) => {
  await expectClickBeforeScriptsReplayed(page, {
    path: './',
    control: '#views [role="tab"]:nth-child(2)',
    attribute: 'aria-selected',
    value: 'true',
  });
  await expectView(page, 1);
});

test('an arrow key pressed on a role before the scripts run is replayed once', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const scripts = await holdScripts(page);
  await page.goto('./', { waitUntil: 'commit' });
  const tabs = page.locator('section#views').getByRole('tab');
  await tabs.first().waitFor({ state: 'attached' });
  await page.waitForFunction(
    () => (window as unknown as { _ejsas?: Record<string, unknown> })._ejsas !== undefined,
  );

  await tabs.first().focus();
  await page.keyboard.press('ArrowRight');
  await expectView(page, 0);
  scripts.release();

  await expectView(page, 1);
  await expect(tabs.nth(1)).toBeFocused();
  expect(errors).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the roles stack and only the selected one says how it works', async ({ page }) => {
    await page.goto('./');
    const section = page.locator('section#views');
    const sentence = section.getByText(/^Plans on the Gantt/u);
    await expect(sentence).toBeHidden();

    await section.getByRole('tab', { name: 'Product' }).tap();

    await expectView(page, 1);
    await expect(sentence).toBeVisible();
    await expect(section.getByText(/^Works on the board/u)).toBeHidden();
  });
});
