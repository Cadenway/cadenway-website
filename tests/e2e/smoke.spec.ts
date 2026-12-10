import { expect, test } from '@playwright/test';

// Each language names itself, as the language link does: the platform's own display names.
const selfName = (code: string): string => {
  const name = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code;
  return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
};

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test('the English landing page links to the help page and updates the metadata', async ({
  page,
}) => {
  await page.goto('./');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Cadenway — project management for teams');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Your projects move forward. So does your team.',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/fr/',
  );
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
    'href',
    `${webappOrigin}/en/login`,
  );

  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Help' })
    .click();

  await expect(page).toHaveURL(/\/help$/);
  await expect(page).toHaveTitle('Help — Cadenway');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Help');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/help',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/fr/help',
  );
});

for (const { path, link, title } of [
  { path: 'privacy', link: 'Privacy', title: 'Privacy policy' },
  { path: 'terms', link: 'Terms', title: 'Terms of use' },
]) {
  test(`the footer reaches the provisional /${path} page`, async ({ page }) => {
    await page.goto('./');
    await page.getByRole('contentinfo').getByRole('link', { name: link }).click();

    await expect(page).toHaveURL(new RegExp(`/${path}$`));
    await expect(page).toHaveTitle(`${title} — Cadenway`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByText('This document is being written')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://cadenway.com/${path}`,
    );

    await page.getByRole('main').getByRole('link', { name: 'Help' }).click();
    await expect(page).toHaveURL(/\/help$/);
  });
}

test('the footer links to the equivalent French page, named in French', async ({ page }) => {
  for (const [path, href] of [
    ['./', '/fr/'],
    ['./help', '/fr/help'],
    ['./privacy', '/fr/privacy'],
  ]) {
    await page.goto(path);
    const link = page.getByRole('contentinfo').getByRole('link', { name: selfName('fr') });
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toHaveAttribute('lang', 'fr');
    await expect(link).toHaveAttribute('hreflang', 'fr');
  }
});

// The English and French builds are separate dev servers; only a site that serves both (the image,
// the ops stack: E2E_BASE_URL) can follow the link and the former /aide address.
test.describe('against a site serving both locales', () => {
  test.skip(process.env['E2E_BASE_URL'] === undefined, 'needs E2E_BASE_URL');

  test('the former /aide address reaches /help, and the language links switch locale', async ({
    page,
  }) => {
    await page.goto('./aide');
    await expect(page).toHaveURL(/\/help$/);

    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: selfName('fr') })
      .click();
    await expect(page).toHaveURL(/\/fr\/help$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');

    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: selfName('en') })
      .click();
    await expect(page).toHaveURL(/\/help$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test('the page preloads the Inter face its headings use, fetched once', async ({ page }) => {
  const fetched: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.woff2')) fetched.push(request.url());
  });
  await page.goto('./help');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  const href = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluate((link: HTMLLinkElement) => link.href);
  expect(new URL(href).pathname).toBe('/media/inter-latin-opsz-normal.woff2');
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

test('every page hydrates its prerendered HTML without a mismatch', async ({ page }) => {
  const errors: string[] = [];
  const hydrated: string[] = [];
  page.on('console', (message) => {
    if (/Angular hydrated \d+ component/u.test(message.text())) hydrated.push(page.url());
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  const paths = ['./', './help', './privacy', './terms'];
  for (const path of paths) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }

  // Development builds report each hydration; a production build (E2E_BASE_URL) stays silent.
  if (process.env['E2E_BASE_URL'] === undefined) expect(hydrated).toHaveLength(paths.length);
  expect(errors).toEqual([]);
});
