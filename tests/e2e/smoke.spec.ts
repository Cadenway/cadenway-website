import { expect, test } from '@playwright/test';

import { expectPagesToHydrate } from './hydration';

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
  await expect(page).toHaveTitle('Cadenway, project management for teams');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Know where every task stands, without having to ask.',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/en/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/fr/',
  );
  await expect(
    page.locator('main section#top').getByRole('link', { name: 'Create a free workspace' }),
  ).toHaveAttribute('href', `${webappOrigin}/en/signup`);

  await page.getByRole('contentinfo').getByRole('link', { name: 'Help' }).click();

  await expect(page).toHaveURL(/\/help$/);
  await expect(page).toHaveTitle('Help — Cadenway');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Help');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/en/help',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
    'href',
    'https://cadenway.com/fr/help',
  );
});

for (const { path, link, title, section, placeholder } of [
  {
    path: 'privacy',
    link: 'Privacy',
    title: 'Privacy policy',
    section: 'Privacy',
    placeholder: '[DPO EMAIL]',
  },
  {
    path: 'terms',
    link: 'Terms',
    title: 'Terms of use',
    section: 'Terms of use',
    placeholder: '[GOVERNING LAW]',
  },
]) {
  test(`the footer reaches the /${path} page, its facts still placeholders`, async ({ page }) => {
    await page.goto('./');
    await page.getByRole('contentinfo').getByRole('link', { name: link }).first().click();

    await expect(page).toHaveURL(new RegExp(`/${path}$`));
    await expect(page).toHaveTitle(`${title} — Cadenway`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByText('[EFFECTIVE DATE]')).toBeVisible();
    await expect(page.getByRole('alert')).toContainText('This document is not in force yet');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.getByText(placeholder).first()).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://cadenway.com/en/${path}`,
    );

    const sections = page.getByRole('navigation', { name: 'Legal and help' });
    await expect(sections.getByRole('link', { name: section })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await sections.getByRole('link', { name: 'Help' }).click();
    await expect(page).toHaveURL(/\/help$/);
    await expect(sections.getByRole('link', { name: 'Help' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
}

test('the privacy page sends a data question to the contact section of the help page', async ({
  page,
}) => {
  await page.goto('./privacy');

  await expect(
    page.getByRole('main').getByRole('link', { name: 'Contact support' }),
  ).toHaveAttribute('href', '/en/help#contact');
});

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
// the ops stack: E2E_BASE_URL) has the root redirects and can follow the language link.
test.describe('against a site serving both locales', () => {
  test.skip(process.env['E2E_BASE_URL'] === undefined, 'needs E2E_BASE_URL');
  const origin: string = process.env['E2E_BASE_URL']?.replace(/\/+$/u, '') ?? '';

  test('the former root addresses and /aide move below /en/, query and fragment kept', async ({
    page,
  }) => {
    for (const [path, target] of [
      ['/aide', '/en/help'],
      ['/help', '/en/help'],
      ['/privacy?ref=newsletter', '/en/privacy?ref=newsletter'],
      ['/terms', '/en/terms'],
    ] as const) {
      const response = await page.request.get(`${origin}${path}`, { maxRedirects: 0 });
      expect(response.status(), path).toBe(301);
      expect(response.headers()['location'], path).toBe(target);
    }

    await page.goto(`${origin}/help#contact`);
    await expect(page).toHaveURL(`${origin}/en/help#contact`);
  });

  test('the bare root chooses the locale from ?lang=, the cookie, then the browser language', async ({
    browser,
  }) => {
    const french = await browser.newContext({ locale: 'fr-FR' });
    const fromBrowser = await french.newPage();
    await fromBrowser.goto(`${origin}/#pricing`);
    await expect(fromBrowser).toHaveURL(`${origin}/fr/#pricing`);
    await french.close();

    const english = await browser.newContext({ locale: 'en-US' });
    const page = await english.newPage();
    await page.goto(`${origin}/?lang=fr`);
    await expect(page).toHaveURL(`${origin}/fr/`);
    await page.goto(`${origin}/`);
    await expect(page).toHaveURL(`${origin}/fr/`);

    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: selfName('en') })
      .click();
    await expect(page).toHaveURL(`${origin}/en/`);
    await page.goto(`${origin}/`);
    await expect(page).toHaveURL(`${origin}/en/`);
    await english.close();
  });

  test('the language link is remembered without JavaScript too', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, locale: 'en-US' });
    const page = await context.newPage();
    await page.goto(`${origin}/en/help`);
    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: selfName('fr') })
      .click();
    await expect(page).toHaveURL(`${origin}/fr/help`);

    await page.goto(`${origin}/`);
    await expect(page).toHaveURL(`${origin}/fr/`);
    await context.close();
  });

  test('the language links switch locale on the same page', async ({ page }) => {
    await page.goto('./help');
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
    await expect(page).toHaveURL(/\/en\/help$/);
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
  expect(new URL(href).pathname).toBe('/en/media/inter-latin-opsz-normal.woff2');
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
  await expectPagesToHydrate(page, ['./', './help', './privacy', './terms']);
});
