import { expect, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';
import { scrollToEnd, sidewaysOverflow } from './page-scroll';

const SECTIONS = [
  'top',
  'views',
  'task',
  'platform',
  'onboarding',
  'download',
  'import',
  'templates',
  'security',
  'pricing',
  'faq',
  'news',
  'start',
];

test.beforeEach(async ({ page }) => {
  await answerNoDesktopUpdate(page);
});

for (const { width, height } of [
  { width: 320, height: 720 },
  { width: 768, height: 1000 },
  { width: 1440, height: 900 },
]) {
  test(`at ${String(width)} px the whole page hydrates as it is read, without error or sideways scroll`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) {
        errors.push(message.text());
      }
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main section')).toHaveCount(SECTIONS.length);
    for (const [index, id] of SECTIONS.entries()) {
      await expect(page.locator('main section').nth(index)).toHaveAttribute('id', id);
    }
    const headings = await page.locator('main :is(h1, h2)').elementHandles();
    expect(await sidewaysOverflow(page), 'before scrolling').toBe(0);

    await scrollToEnd(page);
    await expect(page.locator('cw-home-download-links a').first()).toBeAttached();
    // The plans hydrate on interaction: the last block left to wake.
    const monthly = page.locator('section#pricing').getByRole('radio', { name: 'Monthly' });
    await monthly.click();
    await expect(monthly).toHaveAttribute('aria-checked', 'true');
    await page.waitForLoadState('networkidle');

    expect(await sidewaysOverflow(page), 'after scrolling to the end').toBe(0);
    for (const heading of headings) {
      expect(
        await heading.evaluate((node: Node) => node.isConnected),
        'hydration keeps the prerendered headings',
      ).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}
