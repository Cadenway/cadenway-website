import { expect, test } from '@playwright/test';

import { expectPagesToHydrate } from './hydration';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test('the help page hydrates', async ({ page }) => {
  await expectPagesToHydrate(page, ['./help']);
});

test('the search narrows the questions, says how many, and clears', async ({ page }) => {
  await page.goto('./help');
  const search = page.getByRole('searchbox', { name: 'Search the help' });
  const questions = page.locator('[cwAccordionTrigger]');

  await expect(questions).toHaveCount(8);
  await expect(page.locator('#help-search-count')).toHaveText('8 questions');

  await search.fill('session');
  await expect(questions).toHaveText(['How do I see and close my open sessions?']);
  await expect(page.locator('#help-search-count')).toHaveText('1 question of 8');

  await search.fill('kubernetes');
  await expect(page.getByText('No question matches “kubernetes”')).toBeVisible();
  await page.getByRole('button', { name: 'Clear the search' }).click();
  await expect(questions).toHaveCount(8);
  await expect(search).toBeFocused();
});

test('an answer links to the web application screen it names', async ({ page }) => {
  await page.goto('./help');
  await page.getByRole('button', { name: 'I forgot my password: what do I do?' }).click();

  await expect(page.getByRole('link', { name: 'Reset my password' })).toHaveAttribute(
    'href',
    `${webappOrigin}/en/forgot`,
  );
});

test('the support answer and the privacy policy lead to the contact form', async ({ page }) => {
  await page.goto('./help');
  await page.getByRole('button', { name: 'How do I contact support?' }).click();
  await page.getByRole('button', { name: 'Write to support' }).click();
  await expect(page.getByRole('textbox', { name: 'Your email address' })).toBeFocused();

  await page.goto('./privacy');
  await page.getByRole('main').getByRole('link', { name: 'Contact support' }).click();
  await expect(page).toHaveURL(/\/help#contact$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Contact support' })).toBeInViewport();
});

test('the contact form checks its fields, sends once and confirms', async ({ page }) => {
  const requests: { body: unknown; key: string | undefined }[] = [];
  await page.route('**/v1/contact-submissions', async (route) => {
    requests.push({
      body: route.request().postDataJSON(),
      key: route.request().headers()['idempotency-key'],
    });
    await route.fulfill({ status: 202, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.goto('./help#contact');

  await page.getByRole('button', { name: 'Send the message' }).click();
  await expect(
    page.getByText('Enter a valid address, for example camille.martin@example.com.'),
  ).toBeVisible();
  await expect(page.getByText('Choose a subject.')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your email address' })).toBeFocused();

  await page.getByRole('textbox', { name: 'Your email address' }).fill('camille@example.com');
  await page.getByRole('combobox', { name: 'Subject' }).click();
  await page.getByRole('option', { name: 'Personal data' }).click();
  await page
    .getByRole('textbox', { name: 'Message' })
    .fill('Please export the data of my account.');
  await page.getByRole('button', { name: 'Send the message' }).click();

  await expect(page.getByRole('status')).toContainText('Message sent');
  await expect(page.getByRole('status')).toContainText(
    'Subject: Personal data. The Cadenway support team will answer you at camille@example.com.',
  );
  expect(requests).toHaveLength(1);
  expect(requests[0]?.body).toEqual({
    email: 'camille@example.com',
    subject: 'data',
    message: 'Please export the data of my account.',
  });
  expect(requests[0]?.key).toMatch(
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u,
  );
});

test('a refused message stays in the form with the reason', async ({ page }) => {
  await page.route('**/v1/contact-submissions', (route) =>
    route.fulfill({
      status: 429,
      headers: { 'access-control-allow-origin': '*', 'retry-after': '60' },
    }),
  );
  await page.goto('./help#contact');
  await page.getByRole('textbox', { name: 'Your email address' }).fill('camille@example.com');
  await page.getByRole('combobox', { name: 'Subject' }).click();
  await page.getByRole('option', { name: 'Other question' }).click();
  await page.getByRole('textbox', { name: 'Message' }).fill('A question that is long enough.');
  await page.getByRole('button', { name: 'Send the message' }).click();

  await expect(page.getByRole('alert')).toContainText('Too many messages in a short time');
  await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue(
    'A question that is long enough.',
  );
});
