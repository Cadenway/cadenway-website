import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

// The download call of a visitor on Windows, the system of the desktop browser of the specs.
const windowsCall = (): string => fr('home.desktop-call.system').replace('{$SYSTEM}', 'Windows');

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French hero is prerendered with its copy and links within /fr/', async ({ page }) => {
    await page.goto('./');

    const hero = page.locator('section#top');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(fr('home.hero.title'));
    await expect(hero.getByText(fr('home.hero.lede'))).toBeVisible();
    await expect(
      hero.getByText(fr('home.hero.free').replace('{$INTERPOLATION}', '10')),
    ).toBeVisible();
    await expect(hero.getByRole('link', { name: fr('home.desktop-call.any') })).toHaveAttribute(
      'href',
      '/fr/#download',
    );
    await expect(hero.getByRole('link', { name: fr('home.hero.browser') })).toHaveAttribute(
      'href',
      `${webappOrigin}/fr/signup`,
    );
    await expect(hero.getByRole('link', { name: fr('home.hero.other-platforms') })).toHaveAttribute(
      'href',
      '/fr/#download',
    );
  });
});

for (const { width, font } of [
  { width: 760, font: 16 },
  { width: 320, font: 32 },
]) {
  test(`the French hero calls stay whole at ${String(width)} px with ${String(font)} px text`, async ({
    page,
  }) => {
    const browser = await page.context().newCDPSession(page);
    await browser.send('Page.setFontSizes', { fontSizes: { standard: font } });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const hero = page.locator('section#top');

    for (const name of [windowsCall(), fr('home.hero.browser')]) {
      const call = hero.getByRole('link', { name });
      await expect(call).toBeVisible();
      expect(
        await call.evaluate((link: Element) => {
          const box: DOMRect = link.getBoundingClientRect();
          const label: Range = document.createRange();
          label.selectNodeContents(link);
          const text: DOMRect = label.getBoundingClientRect();
          return (
            box.left >= 0 &&
            box.right <= document.documentElement.clientWidth &&
            text.left >= box.left &&
            text.right <= box.right
          );
        }),
        name,
      ).toBe(true);
    }
  });
}
