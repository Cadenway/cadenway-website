import type { Page, Route } from '@playwright/test';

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
