import { expect, type Page } from '@playwright/test';

/**
 * Function scrollToEnd
 *
 * @description
 * Scrolls a page from the top to its end one screen at a time, as a visitor reading it would, so
 * that every part triggered by the viewport comes into view. Each screen is left two frames to
 * render before the next one.
 *
 * @param {Page} page - The Playwright page, loaded.
 * @returns {Promise<void>} Resolves once the end of the page is on screen.
 */
export async function scrollToEnd(page: Page): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            new Promise<boolean>((done) => {
              window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'instant' });
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  done(
                    window.scrollY + window.innerHeight >=
                      document.documentElement.scrollHeight - 1,
                  );
                });
              });
            }),
        ),
      { intervals: [50], timeout: 20_000 },
    )
    .toBe(true);
}

/**
 * Function sidewaysOverflow
 *
 * @description
 * How far the document is wider than the viewport, in pixels: what a visitor could scroll sideways.
 *
 * @param {Page} page - The Playwright page, loaded.
 * @returns {Promise<number>} The excess width, zero when the page fits.
 */
export async function sidewaysOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}
