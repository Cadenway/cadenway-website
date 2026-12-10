import { expect, type Page } from '@playwright/test';

/**
 * Function expectPagesToHydrate
 *
 * @description
 * Visits each path and checks that Angular reuses the prerendered DOM instead of rendering it again.
 * An init script keeps a reference to the first prerendered `h1` as the parser inserts it, before
 * any application script runs. Once the page is idle, the application must be running (a click on
 * the footer's Help link navigates without loading a new document) and the `h1` on screen must
 * still be that prerendered node: a client-side render after a hydration failure replaces it.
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
  await page.addInitScript(() => {
    const store = window as unknown as { prerenderedHeading?: Element };
    const observer = new MutationObserver(() => {
      const heading = document.querySelector('h1');
      if (heading === null) return;
      store.prerenderedHeading = heading;
      observer.disconnect();
    });
    observer.observe(document, { childList: true, subtree: true });
  });

  for (const path of paths) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');

    expect(
      await page.evaluate(() => {
        const store = window as unknown as { prerenderedHeading?: Element };
        const heading: Element | null = document.querySelector('h1');
        return heading !== null && heading === store.prerenderedHeading;
      }),
      `${path} keeps its prerendered heading`,
    ).toBe(true);

    await page.evaluate(() => {
      (window as unknown as { sameDocument?: boolean }).sameDocument = true;
    });
    await page.getByRole('contentinfo').locator('a[href$="/help"]:not([hreflang])').click();
    await expect(page).toHaveURL(/\/help$/u);
    expect(
      await page.evaluate(() => (window as unknown as { sameDocument?: boolean }).sameDocument),
      `${path} navigates in the running application`,
    ).toBe(true);
  }

  if (process.env['E2E_BASE_URL'] === undefined) expect(hydrated).toHaveLength(paths.length);
  expect(errors).toEqual([]);
}
