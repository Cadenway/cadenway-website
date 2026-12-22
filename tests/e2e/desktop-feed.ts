import { expect, type Page, type Route } from '@playwright/test';

/**
 * Constant DESKTOP_RELEASE_BASE
 *
 * @description
 * Download prefix of version 1.2.0 of the desktop application on GitHub.
 *
 * @type {string}
 */
export const DESKTOP_RELEASE_BASE =
  'https://github.com/Cadenway/cadenway-desktop/releases/download/v1.2.0/';

/**
 * Function desktopManifest
 *
 * @description
 * An update manifest of version 1.2.0 as cadenway-desktop's release workflow writes it for an
 * environment: the four updater platforms, each with its package of the release.
 *
 * @param {string} environment - Environment of the packages; the dev server's pages expect
 *   `production`.
 * @returns {Record<string, unknown>} The manifest.
 */
export function desktopManifest(environment = 'production'): Record<string, unknown> {
  const entry = (asset: string): Record<string, string> => ({
    signature: 'c2ln',
    url: `${DESKTOP_RELEASE_BASE}cadenway-desktop-${environment}-1.2.0-${asset}`,
  });
  return {
    version: '1.2.0',
    pub_date: '2026-12-01T10:00:00Z',
    platforms: {
      'darwin-aarch64': entry('macos-aarch64.app.tar.gz'),
      'darwin-x86_64': entry('macos-x86_64.app.tar.gz'),
      'windows-x86_64': entry('windows-x86_64-setup.exe'),
      'linux-x86_64': entry('linux-x86_64.AppImage'),
    },
  };
}

/**
 * Function answerNoDesktopUpdate
 *
 * @description
 * Answers the desktop update feed the home page's Download section reads once in view
 * (`<cw-updates-origin>/desktop/update.json`) with `204`, the feed's "no manifest" answer, and the
 * CORS header the feed must send, so a spec that scrolls past the section and fails on any console
 * error never depends on a feed running on the machine. The section then keeps its links to the
 * latest release. Register it before any catch-all route of the spec: those fall back to it.
 *
 * @param {Page} page - The Playwright page, before it navigates.
 * @returns {Promise<void>} Resolves once the route is in place.
 */
export async function answerNoDesktopUpdate(page: Page): Promise<void> {
  await page.route('**/desktop/update.json', (route: Route) =>
    route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } }),
  );
}

/**
 * Function expectInstallersToFit
 *
 * @description
 * Goes from the help page to the home page, where the installers of the Download section are only
 * drawn once it is in view, and checks at each width that they take the height kept for them: a
 * history step to a position below the section depends on it.
 *
 * @param {Page} page - The Playwright page, already pointed at a locale build.
 * @returns {Promise<void>} Resolves once every width is checked.
 */
export async function expectInstallersToFit(page: Page): Promise<void> {
  const section = page.locator('#download');
  // From the end of the cards, whose own drawings render late too, to the end of the section.
  const height = (): Promise<number> =>
    section.evaluate(
      (element: Element) =>
        element.getBoundingClientRect().bottom -
        (element.querySelector('cw-home-card-grid')?.getBoundingClientRect().bottom ?? 0),
    );
  // The entrance animations shift what they reveal, hence the measures.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [360, 412, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./help');
    await page.waitForLoadState('networkidle');
    await page.getByRole('banner').getByRole('link').first().click();
    await expect(page.locator('#task cw-home-task-panel').first()).toBeAttached();
    await expect(section.locator('[data-installer]')).toHaveCount(0);
    const reserved = await height();

    await section.scrollIntoViewIfNeeded();
    await expect(section.locator('[data-installer]').first()).toBeVisible();
    await expect(section.locator('[data-download-cards]')).not.toHaveAttribute('aria-busy', 'true');
    expect(Math.abs((await height()) - reserved), `at ${String(width)} px`).toBeLessThanOrEqual(1);
  }
}
