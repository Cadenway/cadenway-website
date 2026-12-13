import type { Page, Route } from '@playwright/test';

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
