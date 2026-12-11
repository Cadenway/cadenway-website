import { expect, test } from '@playwright/test';

import { expectClickReplayedOnHydration } from './hydration';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered FAQ carries every answer, the closed ones hidden until found', async ({
    page,
  }) => {
    await page.goto('./');

    const faq = page.locator('section#faq');
    await expect(faq).toHaveAttribute('aria-labelledby', 'home-faq-title');
    await expect(faq.getByRole('heading', { level: 2 })).toHaveText('Frequently asked questions');
    await expect(faq.getByRole('link', { name: 'Read the help' })).toHaveAttribute('href', '/help');

    const questions = faq.locator('h3 > button');
    await expect(questions).toHaveText([
      'Is the Free plan really free?',
      'How are members counted?',
      'Can I import my existing projects?',
      'What happens if we reach a limit?',
      'Monthly or yearly, what’s the difference?',
      'Can I stop whenever I want?',
    ]);
    await expect(questions.first()).toHaveAttribute('aria-expanded', 'true');
    await expect(faq.getByRole('region', { name: 'Is the Free plan really free?' })).toContainText(
      'up to 10 members and 5 GB of storage',
    );

    const answers = faq.locator('[role="region"]');
    await expect(answers).toHaveCount(6);
    await expect(answers.nth(0)).not.toHaveAttribute('hidden');
    for (const index of [1, 2, 3, 4, 5]) {
      await expect(answers.nth(index)).toHaveAttribute('hidden', 'until-found');
    }
    await expect(answers.nth(4)).toContainText(
      'Yearly billing comes to €5 per member per month instead of €6, that is two months free.',
    );
    await expect(answers.nth(2)).toContainText('comments and checklists come along from Trello');
  });

  test('a visitor without JavaScript reads every FAQ answer', async ({ page }) => {
    await page.goto('./');

    const answers = page.locator('section#faq [role="region"]');
    for (const index of [0, 1, 2, 3, 4, 5]) await expect(answers.nth(index)).toBeVisible();
    await expect(answers.nth(5)).toContainText('your tasks remain exportable as CSV');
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
      '/#compare',
    );
  });
});

test('the header links to the FAQ', async ({ page }) => {
  await page.goto('./');

  await expect(
    page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'FAQ' }),
  ).toHaveAttribute('href', '/#faq');
});

test('a question opens its answer, closes the open one, and closes on a second click', async ({
  page,
}) => {
  await page.goto('./');
  const faq = page.locator('section#faq');
  const first = faq.getByRole('button', { name: 'Is the Free plan really free?' });
  const imports = faq.getByRole('button', { name: 'Can I import my existing projects?' });
  const answer = faq.getByRole('region', { name: 'Can I import my existing projects?' });

  await imports.click();
  await expect(imports).toHaveAttribute('aria-expanded', 'true');
  await expect(answer).toBeVisible();
  await expect(answer).toContainText('up to 5,000 tasks per import');
  await expect(first).toHaveAttribute('aria-expanded', 'false');

  await imports.click();
  await expect(imports).toHaveAttribute('aria-expanded', 'false');
  await expect(answer).toHaveAttribute('hidden', 'until-found');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the plus icon turns without transition', async ({ page }) => {
    await page.goto('./');
    const icon = page.locator('section#faq h3 > button ng-icon').first();

    await expect(icon).toHaveCSS('transition-property', 'none');
  });
});

test('a click on a question before the accordion hydrates is replayed once', async ({ page }) => {
  await expectClickReplayedOnHydration(page, {
    path: './#faq',
    control: 'button[aria-controls="home-faq-answer-seats"]',
    attribute: 'aria-expanded',
    value: 'true',
  });
});
