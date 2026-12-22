import { expect, type Page, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';

const SIZES = [
  { name: 'on a desktop', viewport: { width: 1440, height: 900 }, touch: false },
  { name: 'on a phone', viewport: { width: 390, height: 844 }, touch: true },
] as const;

/**
 * Function pageComplete
 *
 * @description
 * Waits until the home page the router renders in the browser has drawn its deferred parts and has
 * kept the same height and scroll position for thirty frames, so that a check of where the visitor
 * stands is not made while the page is still growing.
 *
 * @param {Page} page - The Playwright page, going to the home page.
 * @returns {Promise<void>} Resolves once the page is still.
 */
async function pageComplete(page: Page): Promise<void> {
  for (const drawn of ['#views cw-home-drawing', '#task cw-home-task-panel', '#compare table']) {
    await expect(page.locator(drawn).first()).toBeAttached();
  }
  await page.waitForFunction(
    () =>
      new Promise<boolean>((done) => {
        let last = '';
        let still = 0;
        const frame = (): void => {
          const now = `${String(document.documentElement.scrollHeight)}:${String(window.scrollY)}`;
          still = now === last ? still + 1 : 0;
          last = now;
          if (still >= 30) done(true);
          else requestAnimationFrame(frame);
        };
        frame();
      }),
  );
}

/**
 * Function sectionTop
 *
 * @description
 * Distance of a section from the top of the viewport, rounded to the pixel.
 *
 * @param {Page} page - The Playwright page.
 * @param {string} id - Id of the section.
 * @returns {Promise<number>} The distance.
 */
async function sectionTop(page: Page, id: string): Promise<number> {
  return page.locator(`#${id}`).evaluate((section: Element) => {
    return Math.round(section.getBoundingClientRect().top);
  });
}

/**
 * Function grow
 *
 * @description
 * Makes the home page taller above its sections, as a drawing that renders late does, and waits for
 * two frames, after which observers of the page's size have run. Scroll anchoring is turned off
 * first: otherwise the browser itself would hide the growth, and only the page's own hold on the
 * section can bring the visitor back to it.
 *
 * @param {Page} page - The Playwright page, on the home page.
 * @returns {Promise<void>} Resolves once the page has been laid out again.
 */
async function grow(page: Page): Promise<void> {
  await page.locator('cw-home-page').evaluate(
    (home: Element) =>
      new Promise<void>((done) => {
        document.documentElement.style.overflowAnchor = 'none';
        const block = document.createElement('div');
        block.style.height = '500px';
        home.prepend(block);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            done();
          });
        });
      }),
  );
}

/**
 * Function swipeDown
 *
 * @description
 * Drags a finger 400 px down the screen with real touch events, which scrolls the page back up.
 *
 * @param {Page} page - The Playwright page of a touch screen.
 * @param {number} x - Horizontal position of the finger.
 * @returns {Promise<void>} Resolves once the finger is lifted.
 */
async function swipeDown(page: Page, x: number): Promise<void> {
  const browser = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y: number): Promise<unknown> =>
    browser.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
    });
  await touch('touchStart', 300);
  for (let y = 320; y <= 700; y += 20) await touch('touchMove', y);
  await touch('touchEnd', 700);
}

/**
 * Function followSectionLink
 *
 * @description
 * On the help page, follows a link of the header (behind the menu on a phone) or of the footer.
 *
 * @param {Page} page - The Playwright page, on the help page.
 * @param {'header' | 'footer'} from - Where the link is.
 * @param {string} name - Accessible name of the link.
 * @returns {Promise<void>} Resolves once clicked.
 */
async function followSectionLink(
  page: Page,
  from: 'header' | 'footer',
  name: string,
): Promise<void> {
  if (from === 'footer') {
    await page.getByRole('contentinfo').getByRole('link', { name, exact: true }).click();
    return;
  }
  const banner = page.getByRole('banner');
  const menu = banner.locator('summary');
  if (await menu.isVisible()) await menu.click();
  await banner.getByRole('link', { name, exact: true }).click();
}

test.use({ reducedMotion: 'no-preference' });

test.beforeEach(async ({ page }) => {
  await answerNoDesktopUpdate(page);
});

for (const { name, viewport, touch } of SIZES) {
  test.describe(name, () => {
    test.use({ viewport, hasTouch: touch, isMobile: touch });

    for (const { from, link, anchor } of [
      { from: 'header', link: 'Pricing', anchor: 'pricing' },
      { from: 'header', link: 'FAQ', anchor: 'faq' },
      { from: 'footer', link: 'Pricing', anchor: 'pricing' },
      { from: 'footer', link: 'Desktop app', anchor: 'download' },
    ] as const) {
      test(`the ${from} ${link} link of the help page lands on its section`, async ({ page }) => {
        await page.goto('./help');
        await page.waitForLoadState('networkidle');

        await followSectionLink(page, from, link);

        await expect(page).toHaveURL(new RegExp(`/en/#${anchor}$`, 'u'));
        await pageComplete(page);
        expect(Math.abs(await sectionTop(page, anchor))).toBeLessThanOrEqual(1);
      });
    }

    test('the footer Comparison link of the help page moves the focus to the table drawn after it', async ({
      page,
    }) => {
      await page.goto('./help');
      await page.waitForLoadState('networkidle');

      await followSectionLink(page, 'footer', 'Comparison');

      await expect(page).toHaveURL(/\/en\/#compare$/u);
      await pageComplete(page);
      await expect(page.locator('#compare')).toBeFocused();
    });

    test('going back from the help page returns to the position the visitor left', async ({
      page,
    }) => {
      await page.goto('./');
      await page.waitForLoadState('networkidle');
      await page.locator('#pricing').evaluate((section: Element) => {
        section.scrollIntoView({ behavior: 'instant' });
      });
      await pageComplete(page);
      const left: number = await page.evaluate(() => window.scrollY);
      // Clicked from script, so that reaching for the link does not move the page first.
      await page
        .getByRole('contentinfo')
        .getByRole('link', { name: 'Help', exact: true })
        .evaluate((link: HTMLElement) => {
          link.click();
        });
      await expect(page).toHaveURL(/\/en\/help$/u);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

      await page.goBack();

      await expect(page).toHaveURL(/\/en\/$/u);
      await pageComplete(page);
      expect(Math.abs((await page.evaluate(() => window.scrollY)) - left)).toBeLessThanOrEqual(1);
    });

    test('going back from a link of the footer returns to the footer', async ({ page }) => {
      await page.goto('./');
      await page.waitForLoadState('networkidle');
      const link = page.getByRole('contentinfo').getByRole('link', { name: 'Help', exact: true });
      await link.scrollIntoViewIfNeeded();
      await pageComplete(page);
      const left: number = (await link.boundingBox())?.y ?? -1;
      await link.click();
      await expect(page).toHaveURL(/\/en\/help$/u);

      await page.goBack();

      await expect(page).toHaveURL(/\/en\/$/u);
      await pageComplete(page);
      expect(Math.abs(((await link.boundingBox())?.y ?? -1) - left)).toBeLessThanOrEqual(1);
    });

    test('the first section link of a page load is not held in place afterwards', async ({
      page,
    }) => {
      await page.goto('./');
      await page.waitForLoadState('networkidle');
      await followSectionLink(page, 'header', 'Pricing');
      await expect(page).toHaveURL(/\/en\/#pricing$/u);
      await expect.poll(async () => Math.abs(await sectionTop(page, 'pricing'))).toBeLessThan(2);

      await grow(page);

      expect(await sectionTop(page, 'pricing')).toBeGreaterThan(400);
    });

    test('a visitor who scrolls after arriving is not pulled back', async ({ page }) => {
      // The page lets go by itself after `ARRIVAL_HOLD_MS`, 5 s. Without that limit, the checks
      // below only pass because the visitor scrolled, however slow the machine is.
      await page.addInitScript(() => {
        const schedule = window.setTimeout.bind(window);
        window.setTimeout = ((handler: () => void, delay?: number) =>
          delay === 5_000 ? 0 : schedule(handler, delay)) as typeof window.setTimeout;
      });
      await page.goto('./help');
      await page.waitForLoadState('networkidle');
      await followSectionLink(page, 'footer', 'Pricing');
      await pageComplete(page);

      // Until the visitor takes over, the page brings them back to the section when it grows.
      await grow(page);
      await expect.poll(async () => Math.abs(await sectionTop(page, 'pricing'))).toBeLessThan(2);

      // Scroll back up, as a finger or a wheel does.
      if (touch) {
        await swipeDown(page, viewport.width / 2);
      } else {
        await page.mouse.move(viewport.width / 2, viewport.height / 2);
        await page.mouse.wheel(0, -400);
      }
      await expect.poll(() => sectionTop(page, 'pricing')).toBeGreaterThan(200);
      await pageComplete(page);
      const chosen: number = await sectionTop(page, 'pricing');

      await grow(page);

      // The new block pushes the section further down, and the page does not scroll after it.
      expect(await sectionTop(page, 'pricing')).toBeGreaterThan(chosen + 400);
    });

    test.describe('with reduced motion', () => {
      test.use({ reducedMotion: 'reduce' });

      test('going back after the comparison link returns to that link', async ({ page }) => {
        await page.goto('./');
        await page.waitForLoadState('networkidle');
        const link = page.getByRole('link', { name: 'Compare with Linear and ClickUp' });
        await link.scrollIntoViewIfNeeded();
        await pageComplete(page);
        const left: number = await page.evaluate(() => window.scrollY);

        await link.click();
        await expect(page).toHaveURL(/\/en\/#compare$/u);
        await expect
          .poll(async () => Math.abs(await sectionTop(page, 'compare')))
          .toBeLessThanOrEqual(1);

        await page.goBack();

        await expect(page).toHaveURL(/\/en\/$/u);
        await expect
          .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - left))
          .toBeLessThanOrEqual(1);
      });
    });
  });
}
