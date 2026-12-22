import { expect, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';
import { expectClickReplayedOnHydration, holdScripts } from './hydration';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.beforeEach(async ({ page }) => {
  await answerNoDesktopUpdate(page);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered pricing section shows yearly prices for 12 members', async ({ page }) => {
    await page.goto('./');

    const section = page.locator('section#pricing');
    await expect(section).toHaveAttribute('aria-labelledby', 'home-pricing-title');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'One price per member, no paid add-ons.',
    );
    await expect(
      section.getByText(
        'Free for up to 10 members, with no time limit. Beyond that, one price per member, every view included.',
      ),
    ).toBeVisible();

    const billing = section.getByRole('radiogroup', { name: 'Billing period' });
    await expect(billing.getByRole('radio', { name: 'Monthly' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    await expect(billing.getByRole('radio', { name: /Yearly/u })).toHaveAttribute(
      'aria-checked',
      'true',
    );

    await expect(section.getByText('2 months free with yearly billing')).toBeVisible();

    const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');
    await expect(team.locator('b')).toHaveText('€5');
    await expect(team.getByText('per member per month')).toBeVisible();
    await expect(team.getByRole('spinbutton', { name: 'Members' })).toHaveValue('12');
    await expect(team.locator('#home-pricing-seats-total')).toHaveText(
      '12 members · €720 per year',
    );
    await expect(section.getByText('Prices exclude tax.')).toBeVisible();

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
      '/en/help#contact',
    );
  });

  test('the prerendered comparison sets Cadenway against Linear and ClickUp, row by row', async ({
    page,
  }) => {
    await page.goto('./');

    const comparison = page.locator('#compare');
    const title = 'Cadenway compared with Linear and ClickUp';
    await expect(comparison.getByRole('heading', { level: 3 })).toHaveText(title);
    const table = comparison.getByRole('table', { name: title });
    await expect(table.getByRole('columnheader')).toHaveText([
      'Feature',
      'Cadenway',
      'Linear',
      'ClickUp',
    ]);
    await expect(table.getByRole('row')).toHaveCount(12);
    await expect(table.locator('[scope="rowgroup"]')).toHaveCount(0);
    await expect(
      table.locator('img, svg:not([aria-hidden="true"] svg, [aria-hidden="true"])'),
    ).toHaveCount(0);
    // Read by accessible name: each cell also holds its product's name, for the enlarged text only.
    for (const { criterion, values } of [
      {
        criterion: /^Storage on the free plan/u,
        values: ['Yes: 5 GB', 'Partly: Not published, 10 MB per file', 'Partly: 60 MB'],
      },
      {
        criterion: /^Audit log/u,
        values: ['Yes: Every plan (2 years on Enterprise)', 'Yes: Enterprise', 'Yes: Enterprise'],
      },
    ]) {
      const cells = table.getByRole('row', { name: criterion }).getByRole('cell');
      for (const [index, value] of values.entries()) {
        await expect(cells.nth(index)).toHaveAccessibleName(value);
      }
    }
  });

  test('the plan cards list what sets each plan apart, with green check marks', async ({
    page,
  }) => {
    await page.goto('./');

    const free = page.locator('article[aria-labelledby="home-pricing-plan-free"]');
    await expect(free.locator('li')).toHaveText([
      '10 members',
      '5 GB of storage',
      'Every view, with Gantt and Workload',
      'Documents and wikis',
      'Onboarding journeys per project',
      'Time in each status',
      'Work in progress limit per column',
      'Audit log',
    ]);
    const check = free.locator('li ng-icon').first();
    const jade = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--jade').trim(),
    );
    expect(jade).not.toBe('');
    await expect(check).toHaveClass(/\btext-jade\b/u);
    const color = await check.evaluate((element: Element) => getComputedStyle(element).color);
    const muted = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--muted-foreground)';
      document.body.append(probe);
      const value = getComputedStyle(probe).color;
      probe.remove();
      return value;
    });
    expect(color).not.toBe(muted);
  });

  test('the header and footer lead to the pricing and comparison anchors', async ({ page }) => {
    await page.goto('./');

    await expect(
      page.getByRole('navigation', { name: 'Sections' }).first().getByRole('link', {
        name: 'Pricing',
      }),
    ).toHaveAttribute('href', '/en/#pricing');
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('link', { name: 'Pricing' })).toHaveAttribute(
      'href',
      '/en/#pricing',
    );
    await expect(footer.getByRole('link', { name: 'Comparison' })).toHaveAttribute(
      'href',
      '/en/#compare',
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

  await section.getByRole('radio', { name: 'Monthly' }).click();
  await expect(section.getByRole('radio', { name: 'Monthly' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(team.locator('b')).toHaveText('€6');
  await expect(total).toHaveText('12 members · €72 per month');

  await team.getByRole('button', { name: 'Add a member' }).click();
  await expect(field).toHaveValue('13');
  await expect(total).toHaveText('13 members · €78 per month');
  await field.press('ArrowDown');
  await field.press('ArrowDown');
  await expect(field).toHaveValue('11');
  await expect(total).toHaveText('11 members · €66 per month');

  await field.fill('1');
  await field.press('Enter');
  await expect(total).toHaveText('1 member · €6 per month');

  await field.fill('9999');
  await field.press('Enter');
  await expect(field).toHaveValue('5000');
  await expect(total).toHaveText('5,000 members · €30,000 per month');

  await section.getByRole('radio', { name: /Yearly/u }).click();
  await expect(total).toHaveText('5,000 members · €300,000 per year');
});

test('on a phone, the comparison shows its first rows until asked for all, without scrolling sideways', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#compare');
  const comparison = page.locator('#compare');
  const rows = comparison.getByRole('table').getByRole('rowheader').filter({ visible: true });
  const unfold = comparison.getByRole('button', { name: 'Show all 11 criteria' });

  await expect(rows).toHaveCount(5);
  await expect(unfold).toHaveAttribute('aria-expanded', 'false');
  await unfold.click();

  const fold = comparison.getByRole('button', { name: 'Collapse the comparison' });
  await expect(fold).toHaveAttribute('aria-expanded', 'true');
  await expect(rows).toHaveCount(11);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);

  await fold.scrollIntoViewIfNeeded();
  const top = async (): Promise<number> => (await fold.or(unfold).boundingBox())?.y ?? 0;
  const before: number = await top();
  await fold.click();
  await expect(rows).toHaveCount(5);
  await expect
    .poll(async () => Math.abs((await top()) - before), 'the button stays under the finger')
    .toBeLessThanOrEqual(2);
});

for (const { name, settings } of [
  { name: 'at the largest text size', settings: { textSize: 130 } },
  { name: 'with the readable font', settings: { readableFont: true } },
]) {
  test(`on a phone ${name}, each comparison cell shows its product under the criterion`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.addInitScript((stored: string) => {
      localStorage.setItem('cadenway-accessibility', stored);
    }, JSON.stringify(settings));
    await page.goto('./#compare');

    const row = page.getByRole('row', { name: /^Storage on the free plan/u });
    const cells = row.getByRole('cell');
    for (const [index, product] of ['Cadenway', 'Linear', 'ClickUp'].entries()) {
      await expect(cells.nth(index).getByText(product, { exact: true })).toBeVisible();
    }
    // Measured in one step, as the page may still be scrolling to its anchor.
    const places = await row.evaluate((element: Element) =>
      Array.from(element.querySelectorAll('td'), (cell) => {
        const { left, top } = cell.getBoundingClientRect();
        return { left, below: top - element.getBoundingClientRect().top };
      }),
    );
    expect(new Set(places.map(({ left }) => left)).size).toBe(1);
    expect(places[1]?.below ?? 0).toBeGreaterThan(places[0]?.below ?? 0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
  });
}

test('members typed before the plans hydrate are priced once they do', async ({ page }) => {
  await page.goto('./#pricing');
  await page.waitForLoadState('networkidle');
  const team = page.locator('article[aria-labelledby="home-pricing-plan-team"]');
  const field = team.getByRole('spinbutton', { name: 'Members' });

  const scripts = await holdScripts(page);
  await field.fill('40');
  scripts.release();
  await page.waitForLoadState('networkidle');

  await expect(field).toHaveValue('40');
  await expect(team.locator('#home-pricing-seats-total')).toHaveText(
    '40 members · €2,400 per year',
  );
});

test('an arrow key on the billing switch before the plans hydrate selects Monthly and reprices', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const section = page.locator('section#pricing');
  const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');
  const monthly = section.getByRole('radio', { name: 'Monthly' });
  const yearly = section.getByRole('radio', { name: /Yearly/u });

  await yearly.focus();
  const scripts = await holdScripts(page);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(scripts.held, 'the key press requests the deferred chunk').toBeGreaterThan(0);
  await expect(yearly).toHaveAttribute('aria-checked', 'true');
  await expect(monthly).toHaveAttribute('aria-checked', 'false');
  scripts.release();
  await page.waitForLoadState('networkidle');

  await expect(monthly).toHaveAttribute('aria-checked', 'true');
  await expect(yearly).toHaveAttribute('aria-checked', 'false');
  await expect(monthly).toBeFocused();
  await expect(team.locator('b')).toHaveText('€6');
  await expect(team.locator('#home-pricing-seats-total')).toHaveText('12 members · €72 per month');
  expect(errors).toEqual([]);
});

test('an arrow key on the billing switch before the page boots selects Monthly and reprices', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const scripts = await holdScripts(page);
  await page.goto('./', { waitUntil: 'commit' });
  const section = page.locator('section#pricing');
  const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');
  const monthly = section.getByRole('radio', { name: 'Monthly' });
  const yearly = section.getByRole('radio', { name: /Yearly/u });
  await expect(yearly).toBeVisible();

  await yearly.focus();
  await page.keyboard.press('ArrowLeft');
  expect(scripts.held(), 'the application has not booted yet').toBeGreaterThan(0);
  await expect(yearly).toHaveAttribute('aria-checked', 'true');
  scripts.release();
  await page.waitForLoadState('networkidle');

  await expect(monthly).toHaveAttribute('aria-checked', 'true');
  await expect(yearly).toHaveAttribute('aria-checked', 'false');
  await expect(monthly).toBeFocused();
  await expect(team.locator('b')).toHaveText('€6');
  await expect(team.locator('#home-pricing-seats-total')).toHaveText('12 members · €72 per month');
  expect(errors).toEqual([]);
});

test('a click on Yearly after an arrow key before the page boots leaves the selection, focus and tab stop on Yearly', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const scripts = await holdScripts(page);
  await page.goto('./', { waitUntil: 'commit' });
  const section = page.locator('section#pricing');
  const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');
  const monthly = section.getByRole('radio', { name: 'Monthly' });
  const yearly = section.getByRole('radio', { name: /Yearly/u });
  await expect(yearly).toBeVisible();

  await yearly.focus();
  await page.keyboard.press('ArrowLeft');
  await yearly.click();
  expect(scripts.held(), 'the application has not booted yet').toBeGreaterThan(0);
  scripts.release();
  await page.waitForLoadState('networkidle');

  await expect(yearly).toHaveAttribute('aria-checked', 'true');
  await expect(monthly).toHaveAttribute('aria-checked', 'false');
  await expect(yearly).toBeFocused();
  await expect(yearly).toHaveAttribute('tabindex', '0');
  await expect(monthly).toHaveAttribute('tabindex', '-1');
  await expect(team.locator('b')).toHaveText('€5');
  expect(errors).toEqual([]);
});

test('an arrow key pressed before the page boots reprices without taking the focus back from the members field', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const scripts = await holdScripts(page);
  await page.goto('./', { waitUntil: 'commit' });
  const section = page.locator('section#pricing');
  const team = section.locator('article[aria-labelledby="home-pricing-plan-team"]');
  const monthly = section.getByRole('radio', { name: 'Monthly' });
  const yearly = section.getByRole('radio', { name: /Yearly/u });
  const members = team.getByRole('spinbutton', { name: 'Members' });
  await expect(yearly).toBeVisible();

  await yearly.focus();
  await page.keyboard.press('ArrowLeft');
  await members.focus();
  expect(scripts.held(), 'the application has not booted yet').toBeGreaterThan(0);
  scripts.release();
  await page.waitForLoadState('networkidle');

  await expect(monthly).toHaveAttribute('aria-checked', 'true');
  await expect(team.locator('b')).toHaveText('€6');
  await expect(team.locator('#home-pricing-seats-total')).toHaveText('12 members · €72 per month');
  await expect(members).toBeFocused();
  expect(errors).toEqual([]);
});

test('a click on Monthly before the plans hydrate is replayed once', async ({ page }) => {
  await expectClickReplayedOnHydration(page, {
    path: './#pricing',
    control: '#pricing [role="radiogroup"] button:first-child',
    attribute: 'aria-checked',
    value: 'true',
  });
});

test('a tap on "Show all 11 criteria" before the comparison hydrates is replayed once', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expectClickReplayedOnHydration(page, {
    path: './#compare',
    control: '#compare button[aria-expanded]',
    attribute: 'aria-expanded',
    value: 'true',
  });
});
