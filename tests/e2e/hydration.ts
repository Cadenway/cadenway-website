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
 * serves no prerendered heading fails there. The scripts are then released, and the check waits
 * for Angular to finish its initial hydration: once the application is stable it consumes the early
 * event contract the prerendered page registers (`window._ejsas`), so every entry there is cleared.
 * Both nodes must then still be in the document (a client-side render, of the page or of a
 * component that skips hydration, replaces them), and a click on the captured footer link itself,
 * not on whatever link matches later, must reach the other page without loading a new document. Development builds also report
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
    await page.waitForFunction(() => {
      const contracts = (window as unknown as { _ejsas?: Record<string, unknown> })._ejsas;
      return (
        contracts !== undefined &&
        Object.keys(contracts).length > 0 &&
        Object.values(contracts).every((contract) => contract === undefined)
      );
    });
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
    await page.evaluate(() => {
      const store = window as unknown as Prerendered;
      if (store.prerenderedLink instanceof HTMLElement) store.prerenderedLink.click();
    });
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

/**
 * Function holdScripts
 *
 * @description
 * Holds every script request from now on until the returned release function is called, and
 * counts the requests held, so a test can act on the prerendered DOM before a deferred chunk runs.
 * Once released, later requests go through at once.
 *
 * @param {Page} page - The Playwright page.
 * @returns {Promise<{ held: () => number; release: () => void }>} The count of held requests and
 * the function that lets them through.
 */
export async function holdScripts(
  page: Page,
): Promise<{ held: () => number; release: () => void }> {
  let count = 0;
  let open: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    open = resolve;
  });
  const hold = async (route: Route): Promise<void> => {
    if (route.request().resourceType() === 'script') {
      count += 1;
      await gate;
    }
    await route.continue();
  };
  await page.route('**/*', hold);
  return {
    held: () => count,
    release: open,
  };
}
