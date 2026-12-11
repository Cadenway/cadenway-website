import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { expectPagesToHydrate } from './hydration';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test('the French help page hydrates', async ({ page }) => {
  await expectPagesToHydrate(page, ['./help']);
});

test('the French help searches accents aside and links to the French web application', async ({
  page,
}) => {
  await page.goto('./help');
  const questions = page.locator('[cwAccordionTrigger]');
  await expect(questions).toHaveCount(8);

  await page.getByRole('searchbox', { name: fr('legal.help.search.label') }).fill('REINITIALISER');
  await expect(questions).toHaveText([fr('legal.help.faq.password.question')]);

  await questions.first().click();
  await expect(
    page.getByRole('link', { name: fr('legal.help.faq.password.link') }),
  ).toHaveAttribute('href', `${webappOrigin}/fr/forgot`);
});

test('the French contact form confirms in French', async ({ page }) => {
  await page.route('**/v1/contact-submissions', (route) =>
    route.fulfill({ status: 202, headers: { 'access-control-allow-origin': '*' } }),
  );
  await page.goto('./help#contact');
  await page
    .getByRole('textbox', { name: fr('legal.contact.email.label') })
    .fill('camille@example.com');
  await page.getByRole('combobox', { name: fr('legal.contact.subject.label') }).click();
  await page.getByRole('option', { name: fr('legal.contact.subject.login') }).click();
  await page
    .getByRole('textbox', { name: fr('legal.contact.message.label') })
    .fill('I can no longer sign in to my account.');
  await page.getByRole('button', { name: fr('legal.contact.submit') }).click();

  await expect(page.getByRole('status')).toContainText(fr('legal.contact.sent.title'));
});
