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

for (const [start, motion] of [
  ['./', 'no-preference'],
  ['./privacy', 'no-preference'],
  ['./', 'reduce'],
  ['./privacy', 'reduce'],
] as const) {
  test(`from ${start} with motion ${motion}, the preferences' privacy link shows the cookies section`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto(start);
    await page.waitForLoadState('networkidle');
    const footer = page.getByRole('contentinfo');
    await footer.scrollIntoViewIfNeeded();
    await footer.getByRole('link', { name: 'Cookies' }).click();
    const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });
    await expect(dialog.getByText('Always active')).toBeVisible();

    await dialog.getByRole('link', { name: 'Privacy policy' }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/en\/privacy#privacy-cookies$/u);
    await expect(page.locator('#privacy-cookies')).toBeInViewport();
  });
}

test('a modified click on the preferences privacy link opens it apart, the dialog open', async ({
  page,
  context,
}) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' }).click();
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });
  const link = dialog.getByRole('link', { name: 'Privacy policy' });
  await expect(link).toHaveAttribute('href', '/en/privacy#privacy-cookies');

  const opened = context.waitForEvent('page');
  await link.click({ modifiers: ['ControlOrMeta'] });
  await (await opened).close();
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/en\/help$/u);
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

test('when the preferences code fails to load, the Cookies click stays on the page with the alert', async ({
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
  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'The cookie preferences could not load' });
  await expect(alert).toBeVisible();
  await expect(page).toHaveURL(/\/en\/help$/u);
  expect(aborted).toBe(true);
  await alert.getByRole('link', { name: 'Read the privacy policy' }).click();
  await expect(page).toHaveURL(/\/en\/privacy#privacy-cookies$/u);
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

test('a stylesheet that stalls while the visitor types a contact message keeps the page and the draft', async ({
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
  await page.goto('./help#contact');
  await page.waitForLoadState('networkidle');
  let left = false;
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) left = true;
  });
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' });

  await link.click();
  await expect(link).toHaveAttribute('aria-busy', 'true');
  const email = page.getByRole('textbox', { name: 'Your email address' });
  const message = page.getByRole('textbox', { name: 'Message' });
  await email.fill('camille@example.com');
  await message.fill('A draft typed while the preferences load.');

  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'The cookie preferences could not load' });
  await expect(alert).toBeVisible({ timeout: 12_000 });
  await expect(alert.getByRole('link', { name: 'Read the privacy policy' })).toHaveAttribute(
    'href',
    '/en/privacy#privacy-cookies',
  );
  await page.waitForTimeout(500);
  expect(left).toBe(false);
  await expect(page).toHaveURL(/\/en\/help#contact$/u);
  await expect(email).toHaveValue('camille@example.com');
  await expect(message).toHaveValue('A draft typed while the preferences load.');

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
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(message).toHaveValue('A draft typed while the preferences load.');
});

test('the preferences opened from the footer Cookies link give it the focus back when they close', async ({
  page,
}) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' });
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });

  await link.focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close' }).last().click();
  await expect(dialog).toHaveCount(0);
  await expect(link).toBeFocused();
  await expect(page.locator('main')).not.toBeFocused();
});

test('preferences that load after the visitor moved to the contact message never take the focus', async ({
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
  await page.goto('./help#contact');
  await page.waitForLoadState('networkidle');
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Cookies' });
  const message = page.getByRole('textbox', { name: 'Message' });
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });

  await link.click();
  await expect(link).toHaveAttribute('aria-busy', 'true');
  await message.click();
  await page.keyboard.type('Typed while ');
  release();
  await expect(link).not.toHaveAttribute('aria-busy', 'true');
  await page.keyboard.type('the preferences loaded.');

  await expect(dialog).toHaveCount(0);
  await expect(message).toBeFocused();
  await expect(message).toHaveValue('Typed while the preferences loaded.');
  await expect(page.getByRole('alert').filter({ hasText: 'could not load' })).toHaveCount(0);

  await link.click();
  await expect(dialog).toBeVisible();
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
  await expect(page).toHaveURL(/\/en\/privacy$/u);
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

test('a preferences chunk that stalls past the deadline shows the alert, and arriving late opens nothing', async ({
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
  await expect(page).toHaveURL(/\/en\/privacy$/u);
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
