import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { expectPagesToHydrate } from './hydration';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
// The language link names the other language in its own language: the platform's display names.
const selfName = (code: string): string => {
  const name = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code;
  return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
};
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test('the French landing page serves the French catalog and links within /fr/', async ({
  page,
}) => {
  await page.goto('./');

  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page).toHaveTitle(fr('home.meta-title'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(fr('home.hero.title'));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/fr/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/en/',
  );
  await expect(
    page.locator('main section#top').getByRole('link', { name: fr('home.hero.create-workspace') }),
  ).toHaveAttribute('href', `${webappOrigin}/fr/signup`);

  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: fr('site.footer.help') })
    .click();

  await expect(page).toHaveURL(/\/fr\/help$/);
  await expect(page).toHaveTitle(fr('legal.help.meta-title'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(fr('legal.help.title'));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/fr/help',
  );
});

for (const { path, footerId, navId } of [
  { path: 'privacy', footerId: 'site.footer.privacy', navId: 'legal.nav.privacy' },
  { path: 'terms', footerId: 'site.footer.terms', navId: 'legal.nav.terms' },
]) {
  test(`the French footer reaches the /fr/${path} page, its facts still placeholders`, async ({
    page,
  }) => {
    const title = fr(`legal.${path}.title`);
    await page.goto('./');
    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: fr(footerId) })
      .first()
      .click();

    await expect(page).toHaveURL(new RegExp(`/fr/${path}$`));
    await expect(page).toHaveTitle(fr(`legal.${path}.meta-title`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    const effectiveDate =
      /\{\$START_TAG_SPAN\}(.*?)\{\$CLOSE_TAG_SPAN\}/u.exec(fr(`legal.${path}.effective`))?.[1] ??
      '';
    await expect(page.getByText(effectiveDate)).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://cadenway.com/fr/${path}`,
    );

    const sections = page.getByRole('navigation', { name: fr('legal.nav.label') });
    await expect(sections.getByRole('link', { name: fr(navId) })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await sections.getByRole('link', { name: fr('legal.nav.help') }).click();
    await expect(page).toHaveURL(/\/fr\/help$/);
  });
}

test('the footer links to the equivalent English page, named in English', async ({ page }) => {
  for (const [path, href] of [
    ['./', '/en/'],
    ['./help', '/en/help'],
    ['./terms', '/en/terms'],
  ]) {
    await page.goto(path);
    const link = page.getByRole('contentinfo').getByRole('link', { name: selfName('en') });
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toHaveAttribute('lang', 'en');
    await expect(link).toHaveAttribute('hreflang', 'en');
  }
});

test('the French page preloads the Inter face of its own build, fetched once', async ({ page }) => {
  const fetched: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.woff2')) fetched.push(request.url());
  });
  await page.goto('./');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  const href = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluate((link: HTMLLinkElement) => link.href);
  expect(new URL(href).pathname).toBe('/fr/media/inter-latin-opsz-normal.woff2');
  expect(
    await page.evaluate(() =>
      Array.from(document.fonts).some(
        (face) =>
          face.family.replaceAll('"', '') === 'Inter' &&
          face.style === 'normal' &&
          face.status === 'loaded',
      ),
    ),
  ).toBe(true);
  expect(fetched.filter((url) => url === href)).toHaveLength(1);
});

test('every French page hydrates its prerendered HTML without a mismatch', async ({ page }) => {
  await expectPagesToHydrate(page, ['./', './help', './privacy', './terms']);
});
