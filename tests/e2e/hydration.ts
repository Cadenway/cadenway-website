import { expect, type Page, type Route } from '@playwright/test';

/**
 * Interface Prerendered
 *
 * @description
 * Nodes taken from the HTML the server sent, before any script ran, kept on `window`.
 */
interface Prerendered {
  // #region Properties
  /**
   * Property prerenderedHeading
   *
   * @description
   * The page's `h1` as prerendered.
   *
   * @type {Element | null | undefined}
   */
  prerenderedHeading?: Element | null;

  /**
   * Property prerenderedLink
   *
   * @description
   * The footer link the check follows, as prerendered.
   *
   * @type {Element | null | undefined}
   */
  prerenderedLink?: Element | null;
  // #endregion
}

/**
 * Function expectPagesToHydrate
 *
 * @description
 * Visits each path and checks that Angular reuses the prerendered DOM instead of rendering it again.
 * Every script request, whatever its address, is held while the document loads, so no application code can run before the
 * test takes the `h1` and the footer link it will follow from the HTML the server sent: a route that
 * serves no prerendered heading fails there. The scripts are then released and, once the page is
 * idle, both must still be those nodes (a client-side render, of the page or of a component that
 * skips hydration, replaces them) and the application must be running: a click on that footer link
 * to another page changes the URL without loading a new document. Development builds also report
 * each hydration on the console, with the number of components that skipped it, which must be zero;
 * a production build (`E2E_BASE_URL`) stays silent, so that report is checked only in development.
 * Any console error, `NG0xxx` message or uncaught error fails the check.
 *
 * @param {Page} page - The Playwright page, already pointed at a locale build.
 * @param {readonly string[]} paths - Paths below the locale base, such as `./help`.
 * @returns {Promise<void>} Resolves once every path is checked.
 */
export async function expectPagesToHydrate(page: Page, paths: readonly string[]): Promise<void> {
  const errors: string[] = [];
  const skipped: number[] = [];
  page.on('console', (message) => {
    const report = /Angular hydrated \d+ component.*?(\d+) component\(s\) were skipped/u.exec(
      message.text(),
    );
    if (report !== null) skipped.push(Number(report[1]));
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  for (const path of paths) {
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const hold = async (route: Route): Promise<void> => {
      if (route.request().resourceType() === 'script') await held;
      await route.continue();
    };
    await page.route('**/*', hold);

    const target = path.endsWith('help') ? 'privacy' : 'help';
    const link = `footer a[href$="/${target}"]:not([hreflang])`;
    await page.goto(path, { waitUntil: 'commit' });
    await page.locator('h1').waitFor({ state: 'attached' });
    await page.locator(link).first().waitFor({ state: 'attached' });
    await page.evaluate((selector: string) => {
      const store = window as unknown as Prerendered;
      store.prerenderedHeading = document.querySelector('h1');
      store.prerenderedLink = document.querySelector(selector);
    }, link);
    release();
    await page.waitForLoadState('networkidle');
    await page.unroute('**/*', hold);

    expect(
      await page.evaluate((selector: string) => {
        const store = window as unknown as Prerendered;
        const heading: Element | null = document.querySelector('h1');
        const footerLink: Element | null = document.querySelector(selector);
        return {
          heading: heading !== null && heading === store.prerenderedHeading,
          link: footerLink !== null && footerLink === store.prerenderedLink,
        };
      }, link),
      `${path} keeps its prerendered heading and footer link`,
    ).toEqual({ heading: true, link: true });

    await page.evaluate(() => {
      (window as unknown as { sameDocument?: boolean }).sameDocument = true;
    });
    await page.locator(link).first().click();
    await expect(page).toHaveURL(new RegExp(`/${target}$`, 'u'));
    expect(
      await page.evaluate(() => (window as unknown as { sameDocument?: boolean }).sameDocument),
      `${path} navigates to ${target} in the running application`,
    ).toBe(true);
  }

  if (process.env['E2E_BASE_URL'] === undefined) {
    expect(skipped, 'one hydration report per page, no component skipped').toEqual(
      paths.map(() => 0),
    );
  }
  expect(errors).toEqual([]);
}
