import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';
import { expectClickReplayedOnHydration } from './hydration';

test.beforeEach(async ({ page }) => {
  await answerNoDesktopUpdate(page);
});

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

// The line beside the seat field, which starts with the number of members for screen readers.
const yearlyTotal = (seats: string, amount: string): string =>
  `${seats} ${fr('home.pricing.seats.unit')} · ${fr('home.pricing.seats.per-year').replace('{$TOTAL}', amount)}`;

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French pricing section is prerendered with French amounts', async ({ page }) => {
    await page.goto('./');

    const section = page.locator('section#pricing');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(fr('home.pricing.heading'));
    await expect(
      section.getByText(fr('home.pricing.intro').replace('{$INTERPOLATION}', '10')),
    ).toBeVisible();
    const billing = section.getByRole('radiogroup', { name: fr('home.pricing.billing') });
    await expect(
      billing.getByRole('radio', { name: fr('home.pricing.billing.monthly') }),
    ).toHaveAttribute('aria-checked', 'false');

    const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');
    await expect(team.locator('b')).toHaveText(euros('5'));
    await expect(team.locator('#home-pricing-seats-total')).toHaveText(
      yearlyTotal('12', euros('720')),
    );
    await expect(section.getByRole('link', { name: fr('home.pricing.free.cta') })).toHaveAttribute(
      'href',
      `${webappOrigin}/fr/signup`,
    );
    await expect(
      section.getByRole('link', { name: fr('home.pricing.enterprise.cta') }),
    ).toHaveAttribute('href', '/fr/help#contact');

    const table = page
      .locator('#compare')
      .getByRole('table', { name: fr('home.pricing.compare.title') });
    await expect(page.locator('#compare h3')).toHaveText(fr('home.pricing.compare.title'));
    await expect(section.getByText(fr('home.pricing.tax'))).toBeVisible();
    const cells = table
      .getByRole('row', { name: new RegExp(`^${fr('home.pricing.compare.free-storage')}`, 'u') })
      .getByRole('cell');
    for (const [index, value] of [
      `${fr('home.pricing.compare.mark.yes')} ${fr('home.pricing.unit.gigabytes').replace('{$AMOUNT}', '5')}`,
      `${fr('home.pricing.compare.mark.partial')} ${fr('home.pricing.compare.free-storage.linear').replace('{$NBSP}', '\u00a0')}`,
      `${fr('home.pricing.compare.mark.partial')} ${fr('home.pricing.compare.free-storage.clickup')}`,
    ].entries()) {
      await expect(cells.nth(index)).toHaveAccessibleName(value);
    }

    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('link', { name: fr('site.footer.compare') })).toHaveAttribute(
      'href',
      '/fr/#compare',
    );
  });
});

test('the French seat calculator writes its total in French', async ({ page }) => {
  await page.goto('./#pricing');
  const section = page.locator('section#pricing');
  const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');

  await section.getByRole('radio', { name: fr('home.pricing.billing.monthly') }).click();
  await team.getByRole('button', { name: fr('home.pricing.seats.add') }).click();
  await expect(team.getByRole('spinbutton', { name: fr('home.pricing.seats') })).toHaveValue('13');
  await expect(team.locator('#home-pricing-seats-total')).toHaveText(
    `13 ${fr('home.pricing.seats.unit')} · ${fr('home.pricing.seats.per-month').replace('{$TOTAL}', euros('78'))}`,
  );
});

test('a click on the French Monthly button before the plans hydrate is replayed once', async ({
  page,
}) => {
  await expectClickReplayedOnHydration(page, {
    path: './#pricing',
    control: '#pricing [role="radiogroup"] button:first-child',
    attribute: 'aria-checked',
    value: 'true',
  });
});
