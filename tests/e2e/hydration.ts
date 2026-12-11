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
 * Any console error, `NG0xxx` message or uncaught error fails the check, except, for paths the
 * server answers with the not-found page (`notFound`), the browser's report of that document's own
 * 404 status.
 *
 * @param {Page} page - The Playwright page, already pointed at a locale build.
 * @param {readonly string[]} paths - Paths below the locale base, such as `./help`.
 * @param {{ readonly notFound?: boolean }} options - `notFound: true` when the paths are unknown
 *   addresses, which a site serving the image's nginx configuration answers with the 404 status.
 * @returns {Promise<void>} Resolves once every path is checked.
 */
export async function expectPagesToHydrate(
  page: Page,
  paths: readonly string[],
  options: { readonly notFound?: boolean } = {},
): Promise<void> {
  const errors: string[] = [];
  const skipped: number[] = [];
  page.on('console', (message) => {
    const report = /Angular hydrated \d+ component.*?(\d+) component\(s\) were skipped/u.exec(
      message.text(),
    );
    if (report !== null) skipped.push(Number(report[1]));
    const documentNotFound =
      options.notFound === true &&
      message.location().url === page.url() &&
      /status of 404\b/u.test(message.text());
    if (documentNotFound) return;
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
 * Function holdComponentChunk
 *
 * @description
 * Holds the lazy chunk that defines a deferred component until the returned function is called, so
 * a test can act on the prerendered HTML of a `@defer` block before its code runs. Every script
 * is fetched once and passed on unchanged; only the one whose compiled definition declares the
 * selector (`selectors:[["<selector>"]]`, spaced or not: development builds keep the spaces) waits. The parent chunk, which only creates the element,
 * is not held.
 *
 * @param {Page} page - The Playwright page, before it navigates.
 * @param {string} selector - Element selector of the deferred component, such as `cw-home-live-window`.
 * @returns {Promise<{ requested: Promise<void>; release: () => void }>} `requested` resolves when
 *   the browser asks for the chunk; `release` lets it through.
 */
export async function holdComponentChunk(
  page: Page,
  selector: string,
): Promise<{ requested: Promise<void>; release: () => void }> {
  let release: () => void = () => undefined;
  let requestedNow: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = new Promise<void>((resolve) => {
    requestedNow = resolve;
  });
  const definition = new RegExp(
    `selectors:\\s*\\[\\s*\\[\\s*["'\`]${selector}["'\`]\\s*\\]\\s*\\]`,
    'u',
  );
  await page.route('**/*.js', async (route: Route) => {
    const response = await route.fetch();
    const body = await response.text();
    if (definition.test(body)) {
      requestedNow();
      await held;
    }
    await route.fulfill({ response, body });
  });
  return { requested, release };
}

/**
 * Function expectEarlyClickAppliedOnce
 *
 * @description
 * Checks a control that drives a deferred section: with the chunk of `component` held, the page
 * loads and hydrates around the still dehydrated block, whose viewport trigger then asks for the
 * chunk. The test keeps the prerendered `component` host and `control` nodes and clicks the control
 * once while the chunk is still held. The control hydrates with the page, outside the block, so the
 * click must apply at once. Once the chunk is released and the block hydrated, the control must
 * keep the expected attribute value (the click was applied exactly once: a second application,
 * such as a late replay, would undo a toggle), and both nodes must be the prerendered ones
 * (hydration kept the DOM instead of rendering it again). Any console error, `NG0xxx` message or
 * uncaught error fails the check.
 *
 * The control stays out of the `@defer` block on purpose: Angular 22 replays a click on a
 * dehydrated block only when that click starts the block's hydration, and drops one that lands
 * while another trigger's hydration is in flight, as a viewport trigger's is for a section in view.
 *
 * @param {Page} page - The Playwright page, pointed at a locale build.
 * @param {{ path: string; component: string; control: string; attribute: string; value: string }} check -
 *   The page path, the deferred component's selector, a CSS selector of the control that drives it,
 *   and the attribute and value one click gives the control.
 * @returns {Promise<void>} Resolves once checked.
 */
export async function expectEarlyClickAppliedOnce(
  page: Page,
  check: { path: string; component: string; control: string; attribute: string; value: string },
): Promise<void> {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const chunk = await holdComponentChunk(page, check.component);

  await page.goto(check.path);
  await page.waitForFunction(() => {
    const contracts = (window as unknown as { _ejsas?: Record<string, unknown> })._ejsas;
    return (
      contracts !== undefined &&
      Object.keys(contracts).length > 0 &&
      Object.values(contracts).every((contract) => contract === undefined)
    );
  });
  await chunk.requested;
  const selectors = { host: check.component, control: check.control };
  await page.evaluate((keep: { host: string; control: string }) => {
    const store = window as unknown as { prerenderedNodes?: (Element | null)[] };
    store.prerenderedNodes = [
      document.querySelector(keep.host),
      document.querySelector(keep.control),
    ];
  }, selectors);
  const control = page.locator(selectors.control);
  expect(await control.getAttribute(check.attribute)).not.toBe(check.value);

  await control.click();
  await expect(control, 'the click applies while the chunk is held').toHaveAttribute(
    check.attribute,
    check.value,
  );
  chunk.release();

  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  await expect(control).toHaveAttribute(check.attribute, check.value);
  expect(
    await page.evaluate((keep: { host: string; control: string }) => {
      const kept = (window as unknown as { prerenderedNodes?: (Element | null)[] })
        .prerenderedNodes;
      return [document.querySelector(keep.host), document.querySelector(keep.control)].map(
        (node, index) => node !== null && node === kept?.[index],
      );
    }, selectors),
    'hydration keeps the prerendered host and control',
  ).toEqual([true, true]);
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

/**
 * Function expectClickReplayedOnHydration
 *
 * @description
 * Checks a control inside a `@defer (hydrate on interaction)` block: once the page has settled,
 * every script request is held and the prerendered control is clicked, which starts the block's
 * hydration. Once the scripts are released, the replayed click must have set the expected
 * attribute value on the prerendered control (hydration kept the node instead of rendering it
 * again). Any console error or uncaught error fails the check.
 *
 * @param {Page} page - The Playwright page, pointed at a locale build.
 * @param {{ path: string; control: string; attribute: string; value: string }} check - The page
 *   path, a CSS selector of the control, and the attribute and value one click gives the control.
 * @returns {Promise<void>} Resolves once checked.
 */
export async function expectClickReplayedOnHydration(
  page: Page,
  check: { path: string; control: string; attribute: string; value: string },
): Promise<void> {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(check.path);
  await page.waitForLoadState('networkidle');
  const control = page.locator(check.control);
  await control.evaluate((element: Element) => {
    (window as unknown as { prerenderedControl?: Element }).prerenderedControl = element;
  });
  expect(await control.getAttribute(check.attribute)).not.toBe(check.value);

  const scripts = await holdScripts(page);
  await control.click();
  scripts.release();
  await page.waitForLoadState('networkidle');

  await expect(control).toHaveAttribute(check.attribute, check.value);
  expect(
    await control.evaluate(
      (element: Element) =>
        element === (window as unknown as { prerenderedControl?: Element }).prerenderedControl,
    ),
    'hydration keeps the prerendered control',
  ).toBe(true);
  expect(errors).toEqual([]);
}

/**
 * Function expectClickBeforeScriptsReplayed
 *
 * @description
 * Checks a control inside a `@defer` block whose hydration trigger has not fired yet: every script
 * is held from the first request, the prerendered control is clicked while only the early event
 * contract inlined in the page runs, then the scripts are released. Angular must hydrate the block
 * for that click and replay it once, so the control ends with the expected attribute value, and
 * the control must still be the prerendered node. Any console error, `NG0xxx` message or uncaught
 * error fails the check.
 *
 * @param {Page} page - The Playwright page, pointed at a locale build.
 * @param {{ path: string; control: string; attribute: string; value: string }} check - The page
 *   path, a CSS selector of the control, and the attribute and value one click gives the control.
 * @returns {Promise<void>} Resolves once checked.
 */
export async function expectClickBeforeScriptsReplayed(
  page: Page,
  check: { path: string; control: string; attribute: string; value: string },
): Promise<void> {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const scripts = await holdScripts(page);
  await page.goto(check.path, { waitUntil: 'commit' });
  const control = page.locator(check.control);
  await control.waitFor({ state: 'attached' });
  await page.waitForFunction(
    () => (window as unknown as { _ejsas?: Record<string, unknown> })._ejsas !== undefined,
  );
  await control.evaluate((element: Element) => {
    (window as unknown as { prerenderedControl?: Element }).prerenderedControl = element;
  });
  expect(await control.getAttribute(check.attribute)).not.toBe(check.value);

  await control.click();
  scripts.release();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);

  await expect(control).toHaveAttribute(check.attribute, check.value);
  expect(
    await control.evaluate(
      (element: Element) =>
        element === (window as unknown as { prerenderedControl?: Element }).prerenderedControl,
    ),
    'hydration keeps the prerendered control',
  ).toBe(true);
  expect(errors).toEqual([]);
}
