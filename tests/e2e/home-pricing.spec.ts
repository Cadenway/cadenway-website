import { expect, test } from '@playwright/test';

import { expectEarlyClickAppliedOnce } from './hydration';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered pricing section shows yearly prices for 12 members', async ({ page }) => {
    await page.goto('./');

    const section = page.locator('section#pricing');
    await expect(section).toHaveAttribute('aria-labelledby', 'home-pricing-title');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('Pricing');
    await expect(
      section.getByText('Starter is free for up to 10 members, with no time limit.'),
    ).toBeVisible();

    const billing = section.getByRole('group', { name: 'Billing' });
    await expect(billing.getByRole('button', { name: 'Monthly' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(billing.getByRole('button', { name: /Yearly/u })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');
    await expect(team.locator('b')).toHaveText('€5');
    await expect(team.getByText('Billed €60 per member per year.')).toBeVisible();
    await expect(team.getByRole('spinbutton', { name: 'Members' })).toHaveValue('12');
    await expect(team.locator('#home-pricing-seats-total')).toHaveText(
      '12 members: €720 per year, i.e. €60 per month.',
    );

    await expect(section.getByRole('link', { name: 'Create a workspace' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/signup`,
    );
    await expect(section.getByRole('link', { name: 'Upgrade to Team' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/signup`,
    );
    await expect(section.getByRole('link', { name: 'Contact the team' })).toHaveAttribute(
      'href',
      '/help',
    );
  });

  test('the prerendered comparison is a table with named cells and the price note', async ({
    page,
  }) => {
    await page.goto('./');

    const comparison = page.locator('#security');
    await expect(comparison.getByRole('heading', { level: 3 })).toHaveText('Compare plans');
    await expect(comparison.getByRole('region', { name: 'Compare plans' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    const table = comparison.getByRole('table', { name: 'Plan comparison' });
    await expect(table.getByRole('columnheader')).toHaveText([
      'Feature',
      'Starter',
      'Team',
      'Enterprise',
    ]);
    await expect(table.getByRole('row', { name: /^API calls per month/u })).toContainText(
      '500,000',
    );
    await expect(
      table.getByRole('row', { name: /^Migration assistance/u }).getByRole('cell'),
    ).toHaveText([/Not included$/u, /Not included$/u, 'Included']);
    await expect(
      page.getByText(
        'Prices exclude tax. Seats adjust on demand and are prorated. Guests, limited to the lists you share with them, do not count.',
      ),
    ).toBeVisible();
    await expect(page.locator('section#pricing')).not.toContainText('$');
  });

  test('the header and footer lead to the pricing and security anchors', async ({ page }) => {
    await page.goto('./');

    await expect(
      page.getByRole('navigation', { name: 'Sections' }).first().getByRole('link', {
        name: 'Pricing',
      }),
    ).toHaveAttribute('href', '/#pricing');
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('link', { name: 'Pricing' })).toHaveAttribute(
      'href',
      '/#pricing',
    );
    await expect(footer.getByRole('link', { name: 'Security' })).toHaveAttribute(
      'href',
      '/#security',
    );
  });
});

test('the billing switch and the seat calculator update the Team price and total', async ({
  page,
}) => {
  await page.goto('./#pricing');
  const section = page.locator('section#pricing');
  const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');
  const total = team.locator('#home-pricing-seats-total');
  const field = team.getByRole('spinbutton', { name: 'Members' });

  await section.getByRole('button', { name: 'Monthly' }).click();
  await expect(section.getByRole('button', { name: 'Monthly' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(team.locator('b')).toHaveText('€6');
  await expect(total).toHaveText('12 members: €72 per month.');

  await team.getByRole('button', { name: 'Add a member' }).click();
  await expect(total).toHaveText('13 members: €78 per month.');
  await field.press('ArrowDown');
  await field.press('ArrowDown');
  await expect(total).toHaveText('11 members: €66 per month.');

  await field.fill('9999');
  await field.press('Enter');
  await expect(field).toHaveValue('5000');
  await expect(total).toHaveText('5,000 members: €30,000 per month.');

  await section.getByRole('button', { name: /Yearly/u }).click();
  await expect(total).toHaveText('5,000 members: €300,000 per year, i.e. €25,000 per month.');
});

test('the comparison scrolls inside its focusable region on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#security');
  const region = page.locator('#security').getByRole('region', { name: 'Compare plans' });

  expect(
    await region.evaluate((element: Element) => element.scrollWidth > element.clientWidth),
  ).toBe(true);
  await region.focus();
  await expect(region).toBeFocused();
});

test('a click on Monthly before the plans hydrate is replayed once', async ({ page }) => {
  await expectEarlyClickAppliedOnce(page, {
    path: './',
    component: 'cw-home-pricing-plans',
    control: '[role="group"] button:first-child',
    attribute: 'aria-pressed',
    value: 'true',
  });
});
