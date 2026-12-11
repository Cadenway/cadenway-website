import { expect, test } from '@playwright/test';

// nginx sets the strictly necessary `cw_locale` cookie when it redirects `/` to a locale; the
// Angular dev server serves one locale without that redirect, so the cookie is required only
// against a production build (E2E_BASE_URL).
const setsLocaleCookie = process.env['E2E_BASE_URL'] !== undefined;
const necessaryCookies = ['cw_locale'];

test('no cookie banner shows while the site uses strictly necessary storage only', async ({
  page,
}) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await expect(page.getByRole('region', { name: 'Cookies on Cadenway' })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('cadenway-consent'))).toBeNull();
  const names = (await page.context().cookies()).map((cookie) => cookie.name);
  expect(names.filter((name) => !necessaryCookies.includes(name))).toEqual([]);
  if (setsLocaleCookie) expect(names).toContain('cw_locale');
});

test('the footer Cookies link opens the preferences listing what the site stores', async ({
  page,
}) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' });

  await link.click();
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/en\/help$/u);
  await expect(dialog.getByText('Cadenway uses no optional cookie or tracker')).toBeVisible();
  await expect(dialog.getByRole('switch')).toHaveCount(0);
  for (const name of [
    'cw_locale',
    'cadenway-theme',
    'cadenway-accessibility',
    'cadenway-consent',
  ]) {
    await expect(dialog.locator('code', { hasText: name })).toBeVisible();
  }

  await dialog.getByRole('button', { name: 'Close' }).last().click();
  await expect(dialog).toBeHidden();
  await expect(link).toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem('cadenway-consent'))).toBeNull();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the Cookies link leads to the cookies section of the privacy policy', async ({ page }) => {
    await page.goto('./help');

    await page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' }).click();
    await expect(page).toHaveURL(/\/en\/privacy#privacy-cookies$/u);
    await expect(page.getByRole('heading', { name: '8. Cookies and local storage' })).toBeVisible();
  });
});

test('when the preferences code fails to load, the Cookies link leads to the privacy policy', async ({
  page,
}) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  let aborted = false;
  await page.route(/\/chunk-[^/]+\.js$/u, async (route) => {
    if (aborted) return route.continue();
    aborted = true;
    return route.abort();
  });

  await page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' }).click();
  await expect(page).toHaveURL(/\/en\/privacy#privacy-cookies$/u);
  expect(aborted).toBe(true);
});

test('on the privacy page, a failed code load shows the alert with Reload and a policy link', async ({
  page,
}) => {
  await page.goto('./privacy');
  await page.waitForLoadState('networkidle');
  await page.route(/\/chunk-[^/]+\.js$/u, (route) => route.abort());
  await page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' }).click();

  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'The cookie preferences could not load' });
  await expect(alert).toBeVisible();
  await expect(alert.getByRole('button', { name: 'Reload the page' })).toBeVisible();
  await expect(alert.getByRole('link', { name: 'Read the privacy policy' })).toHaveAttribute(
    'href',
    '/en/privacy#privacy-cookies',
  );
});

test('a stylesheet that stalls past the deadline sends that click to the policy, and a later click opens', async ({
  page,
}) => {
  test.setTimeout(40_000);
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/views-bricks.css', async (route) => {
    await released;
    await route.continue();
  });
  await page.goto('./help');
  await page.waitForLoadState('networkidle');

  await page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' }).click();
  await expect(page).toHaveURL(/\/en\/privacy#privacy-cookies$/u, { timeout: 12_000 });

  release();
  await page.waitForLoadState('networkidle');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' }).click();
  await expect(page.getByRole('dialog', { name: 'Cookie preferences' })).toBeVisible();
});

test('on the privacy page, a timed-out Cookies click shows the alert and the next click opens', async ({
  page,
}) => {
  test.setTimeout(40_000);
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/views-bricks.css', async (route) => {
    await released;
    await route.continue();
  });
  await page.goto('./privacy');
  await page.waitForLoadState('networkidle');
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' });
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });

  await link.click();
  await expect(link).toHaveAttribute('aria-busy', 'true');
  await expect(
    page.getByRole('alert').filter({ hasText: 'The cookie preferences could not load' }),
  ).toBeVisible({ timeout: 12_000 });
  await expect(page).toHaveURL(/\/en\/privacy#privacy-cookies$/u);
  await expect(dialog).toHaveCount(0);

  release();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.querySelector<HTMLLinkElement>('link[href="views-bricks.css"]')?.sheet !== null,
      ),
    )
    .toBe(true);
  await link.click();
  await expect(dialog).toBeVisible();
});

test('a preferences chunk that stalls past the deadline sends that click to the policy, and arriving late opens nothing', async ({
  page,
}) => {
  test.setTimeout(40_000);
  await page.goto('./privacy');
  await page.waitForLoadState('networkidle');
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  let held = false;
  await page.route(/\/chunk-[^/]+\.js$/u, async (route) => {
    if (held) return route.continue();
    held = true;
    await released;
    return route.continue();
  });
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' });
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });

  await link.click();
  await expect(link).toHaveAttribute('aria-busy', 'true');
  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'The cookie preferences could not load' });
  await expect(alert).toBeVisible({ timeout: 12_000 });
  await expect(page).toHaveURL(/\/en\/privacy#privacy-cookies$/u);
  expect(held).toBe(true);

  release();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  await expect(dialog).toHaveCount(0);
  await link.click();
  await expect(dialog).toBeVisible();
});

test('preferences still loading when the visitor follows Privacy from Home never open there', async ({
  page,
}) => {
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/views-bricks.css', async (route) => {
    await released;
    await route.continue();
  });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const footer = page.getByRole('contentinfo');

  await footer.getByRole('link', { name: 'Cookies' }).click();
  await footer.getByRole('link', { name: 'Privacy' }).click();
  await expect(page).toHaveURL(/\/en\/privacy$/u);
  release();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  await expect(page.getByRole('dialog', { name: 'Cookie preferences' })).toHaveCount(0);
  await expect(
    page.getByRole('alert').filter({ hasText: 'The cookie preferences could not load' }),
  ).toHaveCount(0);
});
