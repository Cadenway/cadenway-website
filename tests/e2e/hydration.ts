import { expect, type Page, type Route } from '@playwright/test';

/**
 * Function expectPagesToHydrate
 *
 * @description
 * Visits each path and checks that Angular reuses the prerendered DOM instead of rendering it again.
 * Script requests are held while the document loads, so no application code can run before the
 * test takes the `h1` the server sent: a route that serves no prerendered heading fails there. The
 * scripts are then released and, once the page is idle, the `h1` on screen must still be that node
 * (a client-side render after a hydration failure replaces it) and the application must be running:
 * a click on a footer link to another page changes the URL without loading a new document.
 * Development builds also report each hydration on the console; a production build
 * (`E2E_BASE_URL`) stays silent, so that count is checked only in development. Any console error,
 * `NG0xxx` message or uncaught error fails the check.
 *
 * @param {Page} page - The Playwright page, already pointed at a locale build.
 * @param {readonly string[]} paths - Paths below the locale base, such as `./help`.
 * @returns {Promise<void>} Resolves once every path is checked.
 */
export async function expectPagesToHydrate(page: Page, paths: readonly string[]): Promise<void> {
  const errors: string[] = [];
  const hydrated: string[] = [];
  page.on('console', (message) => {
    if (/Angular hydrated \d+ component/u.test(message.text())) hydrated.push(page.url());
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  for (const path of paths) {
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const hold = async (route: Route): Promise<void> => {
      await held;
      await route.continue();
    };
    await page.route('**/*.js', hold);

    await page.goto(path, { waitUntil: 'commit' });
    await page.locator('h1').waitFor({ state: 'attached' });
    await page.evaluate(() => {
      const store = window as unknown as { prerenderedHeading?: Element | null };
      store.prerenderedHeading = document.querySelector('h1');
    });
    release();
    await page.waitForLoadState('networkidle');
    await page.unroute('**/*.js', hold);

    expect(
      await page.evaluate(() => {
        const store = window as unknown as { prerenderedHeading?: Element | null };
        const heading: Element | null = document.querySelector('h1');
        return heading !== null && heading === store.prerenderedHeading;
      }),
      `${path} keeps its prerendered heading`,
    ).toBe(true);

    const target = path.endsWith('help') ? 'privacy' : 'help';
    await page.evaluate(() => {
      (window as unknown as { sameDocument?: boolean }).sameDocument = true;
    });
    await page
      .getByRole('contentinfo')
      .locator(`a[href$="/${target}"]:not([hreflang])`)
      .first()
      .click();
    await expect(page).toHaveURL(new RegExp(`/${target}$`, 'u'));
    expect(
      await page.evaluate(() => (window as unknown as { sameDocument?: boolean }).sameDocument),
      `${path} navigates to ${target} in the running application`,
    ).toBe(true);
  }

  if (process.env['E2E_BASE_URL'] === undefined) expect(hydrated).toHaveLength(paths.length);
  expect(errors).toEqual([]);
}
