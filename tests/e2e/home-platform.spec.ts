import { expect, test } from '@playwright/test';

const rowTitles = [
  'Documents',
  'Goals',
  'Inbox',
  'Automations',
  'Dashboards and reports',
  'GitHub and GitLab',
];

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered platform section shows its copy, its six rows and its links', async ({
    page,
  }) => {
    await page.goto('./');
    const section = page.locator('section#platform');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'The rest of the work, right beside the tasks.',
    );
    await expect(section.getByRole('heading', { level: 3 })).toHaveText(rowTitles);
    await expect(section).toContainText('Nobody has to copy a task from one tool to another.');
    await expect(section.locator('[data-snippet="documents"]')).toContainText(
      'gets an alert at 80%.',
    );
    await expect(section.locator('[data-snippet="git"]')).toContainText(
      'Merging #128 moved the task to Done.',
    );
    await expect(
      section.locator('[data-snippet="git"] ng-icon[name="svglGitlab"] svg'),
    ).toHaveCount(1);
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Platform' }).first(),
    ).toHaveAttribute('href', '/en/#platform');
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: 'Documents and goals' }),
    ).toHaveAttribute('href', '/en/#platform');
  });
});

test('the platform section stays prerendered after hydration and keeps its snippets hidden', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const section = page.locator('section#platform');

  await expect(section.getByRole('heading', { level: 3 })).toHaveText(rowTitles);
  await expect(section.locator('[data-snippet][aria-hidden="true"]')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('the Platform link of the header reaches the platform section and becomes current', async ({
  page,
}) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const platform = page.getByRole('banner').getByRole('link', { name: 'Platform' }).first();

  await platform.click();

  await expect(page).toHaveURL(/\/#platform$/u);
  await expect(page.locator('section#platform')).toBeInViewport();
  await expect(platform).toHaveAttribute('aria-current', 'location');
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the documents snippet drops its block menu', async ({ page }) => {
    await page.goto('./');
    const documents = page.locator('[data-snippet="documents"]');

    await expect(documents).toContainText('Spec: the quotas page');
    await expect(documents.getByText('Code block')).toBeHidden();
  });
});
