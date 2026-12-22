import { expect, type Page, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';
import { holdComponentChunk, holdScripts } from './hydration';

const SIZES = [
  { name: 'on a desktop', viewport: { width: 1440, height: 900 }, touch: false },
  { name: 'on a phone', viewport: { width: 390, height: 844 }, touch: true },
] as const;

/**
 * Function pageStill
 *
 * @description
 * Waits until the page has kept the same height and scroll position for thirty frames.
 *
 * @param {Page} page - The Playwright page.
 * @returns {Promise<void>} Resolves once the page is still.
 */
async function pageStill(page: Page): Promise<void> {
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
  await pageStill(page);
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
 * Function shortenArrival
 *
 * @description
 * Cuts to half a second the time the page has to keep its height before an arrival ends
 * (`ARRIVAL_HOLD_MS`, 5 s), so that it is long over when a test lets a held drawing through.
 *
 * @param {Page} page - The Playwright page, before it navigates.
 * @returns {Promise<void>} Resolves once the script is in place.
 */
async function shortenArrival(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const schedule = window.setTimeout.bind(window);
    window.setTimeout = ((handler: () => void, delay?: number) =>
      schedule(handler, delay === 5_000 ? 500 : delay)) as typeof window.setTimeout;
  });
}

/**
 * Function outlastArrival
 *
 * @description
 * On a page whose arrival `shortenArrival` cut short, waits until the page is still, then for three
 * times that delay.
 *
 * @param {Page} page - The Playwright page, one of whose drawings is held.
 * @returns {Promise<void>} Resolves once an arrival that ignores the held drawing is over.
 */
async function outlastArrival(page: Page): Promise<void> {
  await pageStill(page);
  await page.waitForTimeout(1_500);
}

/**
 * Function openHelp
 *
 * @description
 * Goes to the help page by the link of the footer, clicked from script so that reaching for it does
 * not move the page first.
 *
 * @param {Page} page - The Playwright page, on the home page.
 * @returns {Promise<void>} Resolves once there.
 */
async function openHelp(page: Page): Promise<void> {
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Help', exact: true })
    .evaluate((link: HTMLElement) => {
      link.click();
    });
  await expect(page).toHaveURL(/\/en\/help$/u);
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

    test('the Comparison link still leads to a table the network brings long after the page', async ({
      page,
    }) => {
      await shortenArrival(page);
      await page.goto('./help');
      await page.waitForLoadState('networkidle');
      const table = await holdComponentChunk(page, 'cw-home-pricing-comparison');

      await followSectionLink(page, 'footer', 'Comparison');
      await expect(page.locator('#task cw-home-task-panel').first()).toBeAttached();
      await table.requested;
      await outlastArrival(page);
      await expect(page.locator('#compare')).toHaveCount(0);
      table.release();

      await expect(page.locator('#compare')).toBeFocused();
      await expect
        .poll(async () => Math.abs(await sectionTop(page, 'compare')))
        .toBeLessThanOrEqual(1);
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
      await openHelp(page);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

      await page.goBack();

      await expect(page).toHaveURL(/\/en\/$/u);
      await pageComplete(page);
      expect(Math.abs((await page.evaluate(() => window.scrollY)) - left)).toBeLessThanOrEqual(1);
    });

    test('going back waits for the drawings above the position, however slow the network', async ({
      page,
    }) => {
      await shortenArrival(page);
      await page.goto('./');
      await page.waitForLoadState('networkidle');
      await page.locator('#onboarding').evaluate((section: Element) => {
        section.scrollIntoView({ behavior: 'instant' });
      });
      await pageComplete(page);
      const left: number = await page.evaluate(() => window.scrollY);
      await openHelp(page);
      const scripts = await holdScripts(page);

      await page.goBack();
      await expect.poll(() => scripts.held()).toBeGreaterThan(0);
      // Without its drawings the page is already tall enough for the position, where another section
      // stands meanwhile.
      await outlastArrival(page);
      expect(Math.abs((await page.evaluate(() => window.scrollY)) - left)).toBeLessThanOrEqual(1);
      scripts.release();

      await pageComplete(page);
      expect(Math.abs(await sectionTop(page, 'onboarding'))).toBeLessThanOrEqual(1);
    });

    test('a second step back, on a page still being drawn, leads to its own position', async ({
      page,
    }) => {
      await page.goto('./');
      await page.waitForLoadState('networkidle');
      await page.locator('#download').evaluate((section: Element) => {
        section.scrollIntoView({ behavior: 'instant' });
      });
      await pageComplete(page);
      const left: number = await page.evaluate(() => window.scrollY);
      await followSectionLink(page, 'header', 'FAQ');
      await expect(page).toHaveURL(/\/en\/#faq$/u);
      await expect.poll(async () => Math.abs(await sectionTop(page, 'faq'))).toBeLessThan(2);
      await openHelp(page);
      const panel = await holdComponentChunk(page, 'cw-home-task-panel');

      await page.goBack();
      await expect(page).toHaveURL(/\/en\/#faq$/u);
      await panel.requested;
      await pageStill(page);
      await page.goBack();
      await expect(page).toHaveURL(/\/en\/$/u);
      await pageStill(page);
      panel.release();

      await pageComplete(page);
      expect(Math.abs((await page.evaluate(() => window.scrollY)) - left)).toBeLessThanOrEqual(1);
    });

    test('going back finds the questions and the comparison as the visitor left them, and the same position', async ({
      page,
    }) => {
      await page.goto('./');
      await page.waitForLoadState('networkidle');
      const last = page.locator('#compare tbody > tr').last();
      if (touch) {
        await page.getByRole('button', { name: 'Show all 11 criteria' }).click();
      }
      await expect(last).toBeVisible();
      const question = page.locator('#faq button[aria-expanded]').nth(3);
      await question.click();
      await expect(question).toHaveAttribute('aria-expanded', 'true');
      await page.locator('#news').evaluate((section: Element) => {
        section.scrollIntoView({ behavior: 'instant' });
      });
      await pageComplete(page);
      const left: number = await sectionTop(page, 'news');
      await openHelp(page);

      await page.goBack();

      await expect(page).toHaveURL(/\/en\/$/u);
      await pageComplete(page);
      await expect(last).toBeVisible();
      await expect(question).toHaveAttribute('aria-expanded', 'true');
      expect(Math.abs((await sectionTop(page, 'news')) - left)).toBeLessThanOrEqual(1);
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

    test('a section link followed just after arriving scrolls smoothly, even if the page grows', async ({
      page,
    }) => {
      await page.goto('./help');
      await page.waitForLoadState('networkidle');
      await followSectionLink(page, 'header', 'Product');
      await expect(page).toHaveURL(/\/en\/#views$/u);
      await pageComplete(page);

      // The page grows as soon as the smooth scroll has begun, as when a drawing on its way renders.
      const left: number = await page
        .getByRole('contentinfo')
        .getByRole('link', { name: 'Pricing', exact: true })
        .evaluate(async (link: HTMLElement) => {
          const frame = (): Promise<number> => new Promise((done) => requestAnimationFrame(done));
          document.documentElement.style.overflowAnchor = 'none';
          const from = window.scrollY;
          link.click();
          while (window.scrollY === from) await frame();
          const block = document.createElement('div');
          block.style.height = '500px';
          document.querySelector('cw-home-page')?.prepend(block);
          await frame();
          await frame();
          return document.querySelector('#pricing')?.getBoundingClientRect().top ?? 0;
        });

      expect(left, 'the page is still on its way').toBeGreaterThan(1_000);
      await expect
        .poll(async () => Math.abs(await sectionTop(page, 'pricing')))
        .toBeLessThanOrEqual(1);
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

      test('every link to a section shows its title, below the header', async ({ page }) => {
        await page.goto('./');
        await page.waitForLoadState('networkidle');
        const links = page.locator('a[href*="/en/#"], a[href^="#"]');
        const anchors: string[] = await links.evaluateAll((all: Element[]) => [
          ...new Set(all.map((link: Element) => (link as HTMLAnchorElement).hash.slice(1))),
        ]);
        expect(anchors).toEqual(expect.arrayContaining(['views', 'pricing', 'compare', 'news']));

        for (const anchor of anchors.filter((id: string) => id !== 'main')) {
          await test.step(anchor, async () => {
            await links.evaluateAll((all: Element[], id: string) => {
              window.scrollTo(0, 0);
              const link = all.find(
                (each: Element) => (each as HTMLAnchorElement).hash === `#${id}`,
              );
              (link as HTMLAnchorElement).click();
            }, anchor);
            await expect.poll(() => sectionTop(page, anchor)).toBeLessThanOrEqual(1);
            const title = await page.locator(`#${anchor}`).locator('h2, h3').first().boundingBox();
            const header = await page.getByRole('banner').boundingBox();
            expect(title?.y ?? 0).toBeGreaterThanOrEqual(header?.height ?? Infinity);
          });
        }
      });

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
