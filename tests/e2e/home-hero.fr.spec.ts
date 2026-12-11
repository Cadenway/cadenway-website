import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { expectEarlyClickAppliedOnce } from './hydration';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French hero is prerendered with French amounts and links within /fr/', async ({
    page,
  }) => {
    await page.goto('./');

    const hero = page.locator('section#top');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(fr('home.hero.title'));
    await expect(hero.getByText(fr('home.hero.lede'))).toBeVisible();
    await expect(
      hero.getByRole('link', { name: fr('home.hero.create-workspace') }),
    ).toHaveAttribute('href', `${webappOrigin}/fr/signup`);
    await expect(hero.getByRole('link', { name: fr('home.hero.see-product') })).toHaveAttribute(
      'href',
      '/fr/#views',
    );
    // Angular's French currency format puts a no-break space before the euro sign.
    const finePrint = fr('home.hero.fine-print')
      .replace('{$SEATS}', '10')
      .replace('{$YEARLY_PRICE}', '5\u00a0€')
      .replace('{$MONTHLY_PRICE}', '6\u00a0€');
    await expect(hero.getByText(finePrint)).toBeVisible();
    await expect(hero.locator('figcaption')).toHaveText(fr('home.hero.window-caption'));
    await expect(hero.getByRole('button', { name: fr('home.hero.pause') })).toBeVisible();
  });
});

test('the French window names its changes and its pause button in French', async ({ page }) => {
  await page.goto('./');
  const figure = page.locator('section#top figure');
  const moved = fr('home.hero.feed.moved')
    .replace('{$TASK_ID}', 'CAD-475')
    .replace('{$STATUS}', fr('home.hero.status.testing'));

  await expect(figure.getByText(moved)).toBeVisible({ timeout: 8_000 });
  await figure.getByRole('button', { name: fr('home.hero.pause') }).click();
  await expect(figure.getByRole('button', { name: fr('home.hero.resume') })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('a click on the French pause button before the window hydrates is applied once, and the window stays still', async ({
  page,
}) => {
  await expectEarlyClickAppliedOnce(page, {
    path: './',
    component: 'cw-home-live-window',
    control: 'figure button[aria-pressed]',
    attribute: 'aria-pressed',
    value: 'true',
  });

  const live = page.locator('cw-home-live-window');
  const frame = await live.innerText();
  await page.waitForTimeout(2_700);
  expect(await live.innerText(), 'the paused window does not advance').toBe(frame);

  await page.locator('figure button[aria-pressed="true"]').click();
  await expect
    .poll(() => live.innerText(), { timeout: 8_000, message: 'the resumed window advances' })
    .not.toBe(frame);
});

for (const { width, font } of [
  { width: 760, font: 16 },
  { width: 900, font: 16 },
  { width: 320, font: 32 },
]) {
  test(`the French pause and resume button stays whole at ${String(width)} px with ${String(font)} px text`, async ({
    page,
  }) => {
    const browser = await page.context().newCDPSession(page);
    await browser.send('Page.setFontSizes', { fontSizes: { standard: font } });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const figure = page.locator('section#top figure');
    const button = figure.locator('button[aria-pressed]');

    for (const label of [fr('home.hero.pause'), fr('home.hero.resume')]) {
      await expect(button).toHaveAccessibleName(label);
      const box = await button.boundingBox();
      const frame = await figure.boundingBox();
      expect(box && frame && box.x + box.width <= frame.x + frame.width - 1, label).toBe(true);
      await button.click();
    }
  });
}
