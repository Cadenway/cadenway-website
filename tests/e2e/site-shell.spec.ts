import { expect, test } from '@playwright/test';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered shell carries the header, the skip link and the footer', async ({
    page,
  }) => {
    await page.goto('./help');

    const banner = page.getByRole('banner');
    await expect(banner.getByRole('link', { name: 'Cadenway, home' })).toHaveAttribute('href', '/');
    await expect(banner.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/login`,
    );
    await expect(banner.getByRole('link', { name: 'Get started' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/signup`,
    );
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '/help#main',
    );
    await expect(page.getByRole('main')).toHaveCount(1);
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '/help');
    await expect(footer.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/signup`,
    );
    await expect(footer.getByRole('link', { name: 'Privacy' })).toHaveCount(2);
  });
});

test('the skip link moves focus to the main content of the same page', async ({ page }) => {
  await page.goto('./privacy');
  await page.waitForLoadState('networkidle');

  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/privacy#main$/u);
  await expect(page.getByRole('main')).toBeFocused();
});

test('the theme toggle switches to dark and the choice applies before any script on reload', async ({
  page,
}) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

  await page.route('**/*.js', (route) => route.abort());
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test.describe('with a dark system preference', () => {
  test.use({ colorScheme: 'dark' });

  test('the site follows it until the visitor chooses', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the menu opens, locks the page scroll and closes on Escape', async ({ page }) => {
    await page.goto('./help');
    await page.waitForLoadState('networkidle');
    const banner = page.getByRole('banner');
    const button = banner.getByRole('button', { name: 'Open menu' });

    await button.click();
    await expect(banner.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await expect(banner.getByRole('link', { name: 'Get started' })).toBeVisible();
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');

    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
    await expect(banner.getByRole('link', { name: 'Get started' })).toBeHidden();
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  });
});

for (const width of [390, 768, 1024, 1440]) {
  test(`no page scrolls horizontally at ${String(width)} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['./', './help', './privacy']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${path} at ${String(width)} px`,
      ).toBeLessThanOrEqual(width);
    }
  });
}
