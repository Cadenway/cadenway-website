import { expect, type Locator, type Page, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';
import { expectClickBeforeScriptsReplayed } from './hydration';

const STEPS = [
  { key: 'todo', label: 'To do', event: 'The task is created' },
  { key: 'progress', label: 'In progress', event: 'The branch is created' },
  { key: 'review', label: 'In review', event: 'The pull request is open' },
  { key: 'done', label: 'Done', event: 'The pull request is merged' },
] as const;

test.beforeEach(async ({ page }) => {
  await answerNoDesktopUpdate(page);
});

/**
 * Function expectStep
 *
 * @description
 * Checks that the section shows one step: its attribute, the current button, and in the drawn panel
 * at least one part of that step, with every part swapped out for it taking no place.
 *
 * @param {Page} page - The Playwright page, on the home page.
 * @param {number} position - Position of the step.
 * @returns {Promise<void>} Resolves once checked.
 */
async function expectStep(page: Page, position: number): Promise<void> {
  const { key } = STEPS[position];
  const section = page.locator('section#task');
  const buttons = section.locator('ol button');
  await expect(section.locator('.site-story')).toHaveAttribute('data-step', key);
  await expect(buttons.nth(position)).toHaveAttribute('aria-current', 'step');
  await expect(section.locator('ol button[aria-current]')).toHaveCount(1);
  await expect(section.locator(`[data-swap="${key}"]`).first()).not.toHaveCSS('display', 'none');
  for (const other of await section.locator(`[data-swap]:not([data-swap="${key}"])`).all()) {
    await expect(other).toHaveCSS('display', 'none');
  }
  for (const part of await section.locator(`[data-on~="${key}"]`).all()) {
    await expect(part).toHaveCSS('opacity', '1');
  }
}

/**
 * Function passMark
 *
 * @description
 * Scrolls the page, as a wheel would, until the mark of a step is at the bottom of the viewport,
 * where its stretch of the track is under way.
 *
 * @param {Page} page - The Playwright page, on the home page, with motion allowed.
 * @param {number} position - Position of the step.
 * @returns {Promise<void>} Resolves once scrolled.
 */
async function passMark(page: Page, position: number): Promise<void> {
  await page
    .locator('section#task .site-story-mark')
    .nth(position)
    .evaluate((mark: Element) => {
      mark.scrollIntoView({ block: 'end', behavior: 'instant' });
    });
}

/**
 * Function top
 *
 * @description
 * Distance of an element from the top of the viewport, rounded to the pixel.
 *
 * @param {Locator} element - The element.
 * @returns {Promise<number>} The distance.
 */
async function top(element: Locator): Promise<number> {
  return element.evaluate((node: Element) => Math.round(node.getBoundingClientRect().top));
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered task section names the four steps and rests on In review', async ({
    page,
  }) => {
    await page.goto('./');
    const section = page.locator('section#task');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'The task moves with the code.',
    );
    for (const [index, { label, event }] of STEPS.entries()) {
      await expect(section.locator('ol button').nth(index)).toContainText(label);
      await expect(section.locator('ol button').nth(index)).toContainText(event);
    }
    await expectStep(page, 2);
    await expect(section.locator('.site-story-mark').first()).toBeHidden();
  });
});

test('with motion allowed, the panel stays in place while the scroll advances the steps', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const stage = page.locator('section#task .site-story-stage');
  await expect(stage).toHaveCSS('position', 'sticky');
  const pinned: number[] = [];

  for (const position of [0, 1, 2, 3, 1]) {
    await passMark(page, position);
    await expectStep(page, position);
    if (position > 0) pinned.push(await top(stage));
  }

  expect(new Set(pinned).size, `pinned at ${pinned.join(', ')}`).toBe(1);
  await expect(page.locator('section#task [role="status"]')).toBeEmpty();
});

test('with motion allowed, choosing a step scrolls the page to it and announces it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  await passMark(page, 0);
  await expectStep(page, 0);
  const start: number = await page.evaluate(() => window.scrollY);

  await page.locator('section#task ol button').nth(3).click();

  await expectStep(page, 3);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(start);
  await expect(page.locator('section#task [role="status"]')).toContainText('with the status Done');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });

  test('nothing is pinned, every step is readable and a click changes the panel in place', async ({
    page,
  }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    const section = page.locator('section#task');
    const stage = section.locator('.site-story-stage');
    await expect(stage).toHaveCSS('position', 'static');
    await expect(section.locator('.site-story-mark').first()).toBeHidden();
    const [track, content] = await Promise.all(
      [section.locator('.site-story-track'), stage].map((element) =>
        element.evaluate((node: Element) => node.getBoundingClientRect().height),
      ),
    );
    expect(track, 'no stretch of scroll is added for the steps').toBeCloseTo(content, 0);
    for (const { event } of STEPS) await expect(section.getByText(event).first()).toBeVisible();

    await section.locator('ol').scrollIntoViewIfNeeded();
    for (const position of [0, 1, 2, 3]) {
      const button = section.locator('ol button').nth(position);
      await button.scrollIntoViewIfNeeded();
      const before: number = await page.evaluate(() => window.scrollY);
      await button.click();
      await expectStep(page, position);
      expect(await page.evaluate(() => window.scrollY)).toBe(before);
    }
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('nothing is pinned and a tap shows the step, what happened and its panel', async ({
    page,
  }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    const section = page.locator('section#task');
    await expect(section.locator('.site-story-stage')).toHaveCSS('position', 'static');

    for (const [position, { event }] of STEPS.entries()) {
      await section.locator('ol button').nth(position).tap();
      await expectStep(page, position);
      await expect(section.locator('ol + p')).toHaveText(event);
      await expect(section.locator('ol + p')).toBeVisible();
    }
  });
});

test('a click on a step before the scripts run is replayed once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expectClickBeforeScriptsReplayed(page, {
    path: './',
    control: '#task ol li:first-child button',
    attribute: 'aria-current',
    value: 'step',
  });
});
