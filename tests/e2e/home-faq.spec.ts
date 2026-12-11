import { expect, test } from '@playwright/test';

import { expectClickReplayedOnHydration } from './hydration';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered FAQ carries every answer, the first one open', async ({ page }) => {
    await page.goto('./');

    const faq = page.locator('section#faq');
    await expect(faq).toHaveAttribute('aria-labelledby', 'home-faq-title');
    await expect(faq.getByRole('heading', { level: 2 })).toHaveText('Frequently asked questions');
    await expect(faq.getByRole('link', { name: 'Read the help' })).toHaveAttribute(
      'href',
      '/en/help',
    );

    const questions = faq.locator('cw-accordion-item h3 > button');
    await expect(questions).toHaveText([
      'Is the Free plan really free?',
      'How are members counted?',
      'Can I import my existing projects?',
      'What happens if we reach a limit?',
      'Monthly or yearly, what’s the difference?',
      'Can I stop whenever I want?',
    ]);
    await expect(questions.first()).toHaveAttribute('aria-expanded', 'true');
    const contents = faq.locator('cw-accordion-content');
    await expect(contents).toHaveCount(6);
    await expect(contents.first()).not.toHaveAttribute('inert');
    for (const index of [1, 2, 3, 4, 5]) {
      await expect(questions.nth(index)).toHaveAttribute('aria-expanded', 'false');
      await expect(contents.nth(index)).toHaveAttribute('inert', '');
    }
    await expect(faq.locator('#home-faq-answer-free-plan')).toBeVisible();
    await expect(faq.locator('#home-faq-answer-free-plan')).toContainText(
      'up to 10 members and 5 GB of storage',
    );
    await expect(faq.locator('#home-faq-answer-billing-interval')).toContainText(
      'Yearly billing comes to €5 per member per month instead of €6, that is two months free.',
    );
    await expect(faq.locator('#home-faq-answer-import')).toContainText(
      'comments and checklists come along from Trello',
    );
  });

  test('the prerendered final call links to sign-up and to the plan comparison', async ({
    page,
  }) => {
    await page.goto('./');

    const closing = page.locator('section[aria-labelledby="home-closing-title"]');
    await expect(closing.getByRole('heading', { level: 2 })).toHaveText(
      'Try it on your next sprint.',
    );
    await expect(closing.getByText('Free up to 10 members.')).toBeVisible();
    await expect(closing.getByRole('link', { name: 'Create a free workspace' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/signup`,
    );
    await expect(closing.getByRole('link', { name: 'Compare plans' })).toHaveAttribute(
      'href',
      '/en/#compare',
    );
  });
});

test('the header links to the FAQ', async ({ page }) => {
  await page.goto('./');

  await expect(
    page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'FAQ' }),
  ).toHaveAttribute('href', '/en/#faq');
});

test('a question opens its answer, closes the open one, and closes on a second click', async ({
  page,
}) => {
  await page.goto('./');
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
  await expect(faq.locator('#home-faq-free-plan cw-accordion-content')).toHaveAttribute(
    'inert',
    '',
  );
  await expect(imports.locator('ng-icon')).toHaveClass(/\brotate-180\b/u);

  await imports.click();
  await expect(imports).toHaveAttribute('aria-expanded', 'false');
  await expect(answer).toHaveAttribute('inert', '');
});

test('the arrow keys move between questions and Enter opens one', async ({ page }) => {
  await page.goto('./');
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

test('a click on a question before the FAQ hydrates is replayed once', async ({ page }) => {
  await expectClickReplayedOnHydration(page, {
    path: './#faq',
    control: '#home-faq-seats h3 > button',
    attribute: 'aria-expanded',
    value: 'true',
  });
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
