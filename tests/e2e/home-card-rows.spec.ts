import { expect, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';

const ROWS = [
  {
    section: 'platform',
    role: 'group',
    name: 'The details that save you from chasing people.',
    cards: 7,
  },
  { section: 'download', role: 'list', name: 'What the desktop app adds', cards: 3 },
  {
    section: 'templates',
    role: 'group',
    name: 'Start from a template, not a blank page.',
    cards: 3,
  },
] as const;

test.beforeEach(async ({ page }) => {
  await answerNoDesktopUpdate(page);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  for (const { section, role, name, cards } of ROWS) {
    test(`the ${section} cards scroll sideways in one row that takes the focus`, async ({
      page,
    }) => {
      await page.goto('./');
      const row = page.locator(`section#${section}`).getByRole(role, { name });
      const last = row.locator(':scope > div').last();
      await expect(row.locator(':scope > div')).toHaveCount(cards);
      await row.scrollIntoViewIfNeeded();

      await expect(row).toHaveAttribute('tabindex', '0');
      expect(
        await row.evaluate((element: Element) => element.scrollWidth > element.clientWidth),
      ).toBe(true);
      await expect(last).not.toBeInViewport();
      await row.focus();
      await expect(row).toBeFocused();

      await expect(async () => {
        await page.keyboard.press('ArrowRight');
        await expect(last).toBeInViewport({ ratio: 0.9, timeout: 500 });
      }).toPass();
      expect(await page.evaluate(() => window.scrollX)).toBe(0);
    });
  }
});

test.describe('on a phone, with a finger', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('tapping the link of a card that only peeks into view follows it', async ({ page }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    const link = page
      .locator('section#templates')
      .getByRole('link', { name: 'Start from this template: Marketing' });
    // The sign-up page belongs to the web application: count the click instead of leaving.
    await link.evaluate((anchor: HTMLElement) => {
      anchor.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
      anchor.closest('cw-home-card-grid')?.scrollTo({ left: 0, behavior: 'instant' });
      anchor.addEventListener('click', (event) => {
        event.preventDefault();
        anchor.dataset['followed'] = 'true';
      });
    });
    const box = await link.boundingBox();
    expect(box?.x ?? 390).toBeLessThan(380);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeGreaterThan(390);

    await page.touchscreen.tap((box?.x ?? 0) + 4, (box?.y ?? 0) + (box?.height ?? 0) / 2);

    await expect(link).toHaveAttribute('data-followed', 'true');
  });
});

test.describe('on a phone, from the keyboard', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('focusing the link of the next template brings its whole card into view', async ({
    page,
  }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    const section = page.locator('section#templates');
    await section
      .getByRole('link', { name: 'Start from this template: Software development' })
      .focus();

    await page.keyboard.press('Tab');

    const link = section.getByRole('link', { name: 'Start from this template: Marketing' });
    await expect(link).toBeFocused();
    await expect(section.locator('cw-home-card-grid > div').nth(1)).toBeInViewport({ ratio: 0.99 });
    expect(await page.evaluate(() => window.scrollX)).toBe(0);
  });
});

test.describe('on a desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const { section, role, name, cards } of ROWS) {
    test(`the ${section} cards all stand in view and their grid is not a tab stop`, async ({
      page,
    }) => {
      await page.goto('./');
      await page.waitForLoadState('networkidle');
      const row = page.locator(`section#${section}`).getByRole(role, { name });
      await row.scrollIntoViewIfNeeded();

      await expect(row.locator(':scope > div')).toHaveCount(cards);
      await expect(row).not.toHaveAttribute('tabindex');
      expect(
        await row.evaluate((element: Element) => element.scrollWidth <= element.clientWidth),
      ).toBe(true);
    });
  }
});

test('narrowing the window turns the grid into a focusable row, and widening undoes it', async ({
  page,
}) => {
  await page.goto('./');
  const row = page.locator('section#platform cw-home-card-grid');
  await page.waitForLoadState('networkidle');
  await expect(row).not.toHaveAttribute('tabindex');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(row).toHaveAttribute('tabindex', '0');

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(row).not.toHaveAttribute('tabindex');
});
