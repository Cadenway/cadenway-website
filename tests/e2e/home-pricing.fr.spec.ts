import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { expectEarlyClickAppliedOnce } from './hydration';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

// Angular's French currency format puts a no-break space before the euro sign; the amounts
// checked here have no thousands separator.
const euros = (amount: string): string => `${amount}\u00a0€`;

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French pricing section is prerendered with French amounts', async ({ page }) => {
    await page.goto('./');

    const section = page.locator('section#pricing');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(fr('home.pricing.title'));
    await expect(
      section.getByText(
        fr('home.pricing.lede')
          .replace('{$FREE_PLAN}', 'Starter')
          .replace('{$SEATS}', '10')
          .replace('{$TEAM_PLAN}', 'Team'),
      ),
    ).toBeVisible();
    const billing = section.getByRole('group', { name: fr('home.pricing.billing') });
    await expect(
      billing.getByRole('button', { name: fr('home.pricing.billing.monthly') }),
    ).toHaveAttribute('aria-pressed', 'false');

    const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');
    await expect(team.locator('b')).toHaveText(euros('5'));
    await expect(
      team.getByText(fr('home.pricing.team.billed-yearly').replace('{$PRICE}', euros('60'))),
    ).toBeVisible();
    await expect(team.locator('#home-pricing-seats-total')).toHaveText(
      fr('home.pricing.seats.total-yearly')
        .replace('{$SEATS}', '12')
        .replace('{$YEARLY_TOTAL}', euros('720'))
        .replace('{$MONTHLY_TOTAL}', euros('60')),
    );
    await expect(section.getByRole('link', { name: fr('home.pricing.free.cta') })).toHaveAttribute(
      'href',
      `${webappOrigin}/fr/signup`,
    );
    await expect(
      section.getByRole('link', { name: fr('home.pricing.enterprise.cta') }),
    ).toHaveAttribute('href', '/fr/help');

    const table = page
      .locator('#security')
      .getByRole('table', { name: fr('home.pricing.compare.table') });
    await expect(
      table.getByRole('row', { name: new RegExp(`^${fr('home.pricing.compare.api-calls')}`, 'u') }),
    ).toContainText('10 000');
    await expect(
      table.getByRole('row', { name: new RegExp(`^${fr('home.pricing.compare.storage')}`, 'u') }),
    ).toContainText(fr('home.pricing.unit.terabytes').replace('{$AMOUNT}', '1'));
    await expect(page.getByText(fr('home.pricing.note'))).toBeVisible();

    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('link', { name: fr('site.footer.security') })).toHaveAttribute(
      'href',
      '/fr/#security',
    );
  });
});

test('the French seat calculator writes its total in French', async ({ page }) => {
  await page.goto('./#pricing');
  const section = page.locator('section#pricing');
  const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');

  await section.getByRole('button', { name: fr('home.pricing.billing.monthly') }).click();
  await team.getByRole('button', { name: fr('home.pricing.seats.add') }).click();
  await expect(team.locator('#home-pricing-seats-total')).toHaveText(
    fr('home.pricing.seats.total-monthly')
      .replace('{$SEATS}', '13')
      .replace('{$MONTHLY_TOTAL}', euros('78')),
  );
});

test('a click on the French Monthly button before the plans hydrate is replayed once', async ({
  page,
}) => {
  await expectEarlyClickAppliedOnce(page, {
    path: './',
    component: 'cw-home-pricing-plans',
    control: '[role="group"] button:first-child',
    attribute: 'aria-pressed',
    value: 'true',
  });
});
