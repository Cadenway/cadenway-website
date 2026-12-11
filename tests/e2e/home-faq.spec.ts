import { expect, test } from '@playwright/test';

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

    const questions = faq.locator('details > summary');
    await expect(questions).toHaveText([
      'Is the Free plan really free?',
      'How are members counted?',
      'Can I import my existing projects?',
      'What happens if we reach a limit?',
      'Monthly or yearly, what’s the difference?',
      'Can I stop whenever I want?',
    ]);
    const answers = faq.locator('details > div');
    await expect(answers).toHaveCount(6);
    await expect(answers.nth(0)).toBeVisible();
    await expect(answers.nth(0)).toContainText('up to 10 members and 5 GB of storage');
    for (const index of [1, 2, 3, 4, 5]) await expect(answers.nth(index)).toBeHidden();
    await expect(answers.nth(4)).toContainText(
      'Yearly billing comes to €5 per member per month instead of €6, that is two months free.',
    );
    await expect(answers.nth(2)).toContainText('comments and checklists come along from Trello');
  });

  test('a visitor without JavaScript opens an answer and the open one closes', async ({ page }) => {
    await page.goto('./');
    const faq = page.locator('section#faq');

    await faq.locator('summary', { hasText: 'Can I stop whenever I want?' }).click();
    await expect(faq.locator('details#home-faq-cancel > div')).toContainText(
      'your tasks remain exportable as CSV',
    );
    await expect(faq.locator('details#home-faq-cancel')).toHaveAttribute('open', '');
    await expect(faq.locator('details#home-faq-free-plan')).not.toHaveAttribute('open');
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
  const imports = faq.locator('summary', { hasText: 'Can I import my existing projects?' });
  const answer = faq.locator('details#home-faq-import > div');

  await imports.click();
  await expect(answer).toBeVisible();
  await expect(answer).toContainText('up to 5,000 tasks per import');
  await expect(faq.locator('details#home-faq-free-plan > div')).toBeHidden();
  await expect(faq.locator('details#home-faq-import ng-icon')).toHaveCSS('rotate', '45deg');

  await imports.click();
  await expect(answer).toBeHidden();
});

test('a text fragment opens the question that holds it', async ({ page }) => {
  await page.goto('./#:~:text=only%20the%20action%20concerned');

  await expect(page.locator('details#home-faq-limits > div')).toBeVisible();
  await expect(page.locator('details#home-faq-limits')).toHaveAttribute('open', '');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the plus icon turns without transition', async ({ page }) => {
    await page.goto('./');
    const icon = page.locator('section#faq summary ng-icon').first();

    await expect(icon).toHaveCSS('transition-property', 'none');
  });
});
