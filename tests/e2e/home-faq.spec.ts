import { expect, test, type Page } from '@playwright/test';

import { expectClickBeforeScriptsReplayed, holdComponentChunk, holdScripts } from './hydration';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered FAQ shows every answer open', async ({ page }) => {
    await page.goto('./');

    const faq = page.locator('section#faq');
    await expect(faq).toHaveAttribute('aria-labelledby', 'home-faq-title');
    await expect(faq.getByRole('heading', { level: 2 })).toHaveText('Frequently asked questions');
    await expect(faq.getByRole('link', { name: 'Read the help' })).toHaveAttribute(
      'href',
      '/en/help',
    );
    await expect(faq.getByRole('link', { name: 'contact the team' })).toHaveAttribute(
      'href',
      '/en/help#contact',
    );

    const questions = faq.locator('cw-accordion-item h3 > button');
    await expect(questions).toHaveText([
      'Is the Free plan really free?',
      'How are members counted?',
      'Can I import my existing projects?',
      'What happens if we reach a limit?',
      'Is there a desktop app?',
      'Monthly or yearly, what’s the difference?',
      'How do we get our data back if we leave?',
      'How long does it take to move to Cadenway?',
      'Where is our data hosted?',
      'Can I stop whenever I want?',
    ]);
    const answers = faq.locator('[id^="home-faq-answer-"]');
    await expect(answers).toHaveCount(10);
    for (const index of Array.from({ length: 10 }, (_, position) => position)) {
      await expect(questions.nth(index)).toHaveAttribute('aria-expanded', 'true');
      await expect(faq.locator('cw-accordion-content').nth(index)).not.toHaveAttribute('inert');
      await expect(answers.nth(index)).toBeVisible();
    }
    await expect(answers.nth(0)).toContainText('up to 10 members and 5 GB of storage');
    await expect(answers.nth(5)).toContainText(
      'Yearly billing comes to €5 per member per month instead of €6, that is two months free.',
    );
    await expect(answers.nth(5)).toContainText('Prices exclude tax.');
    await expect(answers.nth(2)).toContainText(
      'Trello (JSON), Jira (CSV) or any CSV file, up to 5,000 tasks per import.',
    );
    await expect(answers.nth(9)).toContainText('your tasks remain exportable as CSV');
  });

  test('the prerendered final call links to the Download section and to sign-up', async ({
    page,
  }) => {
    await page.goto('./');

    const closing = page.locator('section[aria-labelledby="home-closing-title"]');
    await expect(closing.getByRole('heading', { level: 2 })).toHaveText(
      'Try it on your next sprint.',
    );
    await expect(closing.getByText(/Free for up to\s+10 members\./u)).toBeVisible();
    await expect(closing.getByRole('link', { name: 'Start in the browser' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/signup`,
    );
    await expect(closing.locator('cw-home-desktop-call a')).toHaveAttribute(
      'href',
      '/en/#download',
    );
  });
});

test('the header links to the FAQ', async ({ page }) => {
  await page.goto('./');

  await expect(
    page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'FAQ' }),
  ).toHaveAttribute('href', '/en/#faq');
});

/**
 * Function openAt
 *
 * @description
 * The open state of the ten questions when only those at the given indexes are open.
 *
 * @param {number[]} indexes - Indexes of the open questions.
 * @returns {boolean[]} One flag per question, in page order.
 */
function openAt(...indexes: number[]): boolean[] {
  return Array.from({ length: 10 }, (_, index) => indexes.includes(index));
}

/**
 * Function allOpenBut
 *
 * @description
 * The open state of the ten questions when only those at the given indexes are closed.
 *
 * @param {number[]} indexes - Indexes of the closed questions.
 * @returns {boolean[]} One flag per question, in page order.
 */
function allOpenBut(...indexes: number[]): boolean[] {
  return openAt(...indexes).map((open) => !open);
}

/**
 * Function faqCollapsed
 *
 * @description
 * Waits until the FAQ has hydrated with the page and closed the answers below the viewport, as it does
 * when the page opens at the top.
 *
 * @param {Page} page - The Playwright page, at the top of the home page.
 * @returns {Promise<void>} Resolves once the last answer is closed.
 */
async function faqCollapsed(page: Page): Promise<void> {
  await expect(page.locator('#home-faq-cancel h3 > button')).toHaveAttribute(
    'aria-expanded',
    'false',
  );
}

test('once hydrated, the FAQ keeps the first answer open and closes the others', async ({
  page,
}) => {
  await page.goto('./');
  await faqCollapsed(page);

  const triggers = page.locator('section#faq cw-accordion-item h3 > button');
  await expect(triggers).toHaveCount(10);
  for (const [index, open] of openAt(0).entries()) {
    await expect(triggers.nth(index)).toHaveAttribute('aria-expanded', String(open));
  }
});

test('closing the answers below the viewport shifts nothing on screen', async ({ page }) => {
  await page.addInitScript(() => {
    const store = window as unknown as { shiftedFrom?: Node[] };
    store.shiftedFrom = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        hadRecentInput: boolean;
        sources: { node: Node | null }[];
      })[]) {
        if (entry.hadRecentInput) continue;
        for (const source of entry.sources) {
          if (source.node !== null) store.shiftedFrom?.push(source.node);
        }
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('./');
  await faqCollapsed(page);
  await page.waitForTimeout(500);

  expect(
    await page.evaluate(() => {
      const faq: Element | null = document.querySelector('section#faq');
      const nodes: Node[] = (window as unknown as { shiftedFrom?: Node[] }).shiftedFrom ?? [];
      return nodes.filter(
        (node: Node) =>
          faq !== null &&
          (faq.contains(node) ||
            (faq.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0),
      ).length;
    }),
    'no layout shift on screen comes from the FAQ or the content after it',
  ).toBe(0);
});

test('a question opens its answer, closes the open one, and closes on a second click', async ({
  page,
}) => {
  await page.goto('./');
  await faqCollapsed(page);
  const faq = page.locator('section#faq');
  const imports = faq.getByRole('button', { name: 'Can I import my existing projects?' });
  const first = faq.getByRole('button', { name: 'Is the Free plan really free?' });
  const answer = faq.locator('#home-faq-import cw-accordion-content');

  await imports.click();
  await expect(imports).toHaveAttribute('aria-expanded', 'true');
  await expect(answer).toHaveAttribute('data-state', 'open');
  await expect(
    faq.getByRole('region', { name: 'Can I import my existing projects?' }),
  ).toContainText('up to 5,000 tasks per import');
  await expect(first).toHaveAttribute('aria-expanded', 'false');
  // Once the closing animation settles, a closed answer is hidden until found, not inert, so
  // find-in-page and text fragments still reach it.
  await expect(faq.locator('#home-faq-free-plan cw-accordion-content')).toHaveAttribute(
    'hidden',
    'until-found',
  );
  await expect(faq.locator('#home-faq-free-plan cw-accordion-content')).not.toHaveAttribute(
    'inert',
  );
  await expect(imports.locator('ng-icon')).toHaveClass(/\brotate-180\b/u);

  await imports.click();
  await expect(imports).toHaveAttribute('aria-expanded', 'false');
  await expect(answer).toHaveAttribute('data-state', 'closed');
  await expect(answer).toHaveAttribute('hidden', 'until-found');
  await expect(answer).not.toHaveAttribute('inert');
});

test('the arrow keys move between questions and Enter opens one', async ({ page }) => {
  await page.goto('./');
  await faqCollapsed(page);
  const faq = page.locator('section#faq');
  const first = faq.getByRole('button', { name: 'Is the Free plan really free?' });
  const seats = faq.getByRole('button', { name: 'How are members counted?' });

  await first.focus();
  await page.keyboard.press('Enter');
  await expect(first).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('ArrowDown');
  await expect(seats).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(seats).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('End');
  await expect(faq.getByRole('button', { name: 'Can I stop whenever I want?' })).toBeFocused();
});

test('a text fragment lands on its answer, which stays open once the FAQ hydrates', async ({
  page,
}) => {
  await page.goto('./#:~:text=only%20the%20action%20concerned');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);

  await expect(page.locator('#home-faq-limits h3 > button')).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(page.locator('#home-faq-answer-limits')).toBeInViewport();
  await expect(page.locator('#home-faq-limits cw-accordion-content')).not.toHaveAttribute('inert');
  await expect(page.locator('#home-faq-limits cw-accordion-content')).not.toHaveAttribute('hidden');
});

test('after hydration, a text fragment finds a closed answer, opens it and leaves the others', async ({
  page,
}) => {
  await page.goto('./');
  await faqCollapsed(page);
  const limits = page.locator('#home-faq-limits');
  await expect(limits.locator('cw-accordion-content')).toHaveAttribute('hidden', 'until-found');
  await expect(limits.locator('h3 > button')).toHaveAttribute('aria-expanded', 'false');

  await page.evaluate(() => {
    location.hash = ':~:text=only%20the%20action%20concerned';
  });

  await expect(limits.locator('h3 > button')).toHaveAttribute('aria-expanded', 'true');
  await expect(limits.locator('cw-accordion-content')).not.toHaveAttribute('hidden');
  await expect(page.locator('#home-faq-answer-limits')).toBeInViewport();
  await expect(page.locator('#home-faq-free-plan h3 > button')).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await page.waitForTimeout(500);
  await expect(limits.locator('h3 > button')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#home-faq-answer-limits')).toBeInViewport();
});

test('a link to a question keeps its answer open once the FAQ hydrates', async ({ page }) => {
  await page.goto('./#home-faq-cancel');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);

  await expect(page.locator('#home-faq-cancel h3 > button')).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(page.locator('#home-faq-answer-cancel')).toBeInViewport();
});

test('a click on a question before the scripts run is replayed once', async ({ page }) => {
  await expectClickBeforeScriptsReplayed(page, {
    path: './',
    control: '#home-faq-seats h3 > button',
    attribute: 'aria-expanded',
    value: 'false',
  });
});

// Clicks made before the scripts run, on question indexes, and the open answers they leave: the
// prerendered page starts with every answer open.
const QUEUED_CLICKS: readonly { clicks: readonly number[]; open: readonly boolean[] }[] = [
  { clicks: [1], open: allOpenBut(1) },
  { clicks: [1, 1], open: openAt(1) },
  { clicks: [1, 1, 1], open: openAt() },
  { clicks: [2, 4], open: allOpenBut(2, 4) },
];

for (const { clicks, open } of QUEUED_CLICKS) {
  test(`clicks queued before the scripts run are replayed in order (${clicks.join(', ')})`, async ({
    page,
  }) => {
    const scripts = await holdScripts(page);
    await page.goto('./', { waitUntil: 'commit' });
    const questions = page.locator('section#faq cw-accordion-item h3 > button');
    await expect(questions).toHaveCount(10);
    await page.waitForFunction(
      () => (window as unknown as { _ejsas?: Record<string, unknown> })._ejsas !== undefined,
    );

    for (const index of clicks) await questions.nth(index).click();
    scripts.release();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    for (const [index, expected] of open.entries()) {
      await expect(questions.nth(index)).toHaveAttribute('aria-expanded', String(expected));
    }
  });
}

test('a click on a question while the FAQ code downloads is applied once it runs', async ({
  page,
}) => {
  const chunk = await holdComponentChunk(page, 'cw-home-faq-accordion');
  await page.goto('./', { waitUntil: 'commit' });
  await chunk.requested;
  const limits = page.locator('#home-faq-limits h3 > button');
  await limits.scrollIntoViewIfNeeded();
  await expect(limits).toHaveAttribute('aria-expanded', 'true');

  await limits.click();
  chunk.release();

  await expect(limits).toHaveAttribute('aria-expanded', 'false');
  await page.waitForTimeout(500);
  await expect(limits).toHaveAttribute('aria-expanded', 'false');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the answers and the caret change without transition', async ({ page }) => {
    await page.goto('./');
    const faq = page.locator('section#faq');

    await expect(faq.locator('cw-accordion-content').first()).toHaveCSS(
      'transition-property',
      'none',
    );
    await expect(faq.locator('cw-accordion-item h3 > button ng-icon').first()).toHaveCSS(
      'transition-property',
      'none',
    );
  });
});
