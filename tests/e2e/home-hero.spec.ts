import { expect, test } from '@playwright/test';

import { expectEarlyClickAppliedOnce } from './hydration';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered hero carries its copy, links, fine print and the window at rest', async ({
    page,
  }) => {
    await page.goto('./');

    const hero = page.locator('section#top');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(
      'Know where every task stands, without having to ask.',
    );
    await expect(hero).toHaveAttribute('aria-labelledby', 'home-hero-title');
    await expect(hero.getByText('When someone changes a status, everyone sees it')).toBeVisible();
    await expect(hero.getByRole('link', { name: 'Create a free workspace' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/signup`,
    );
    await expect(hero.getByRole('link', { name: 'See the product' })).toHaveAttribute(
      'href',
      '/en/#views',
    );
    await expect(
      hero.getByText(
        'Free up to 10 members. Then €5 per member per month billed annually, or €6 billed monthly.',
      ),
    ).toBeVisible();
    const figure = hero.locator('figure');
    await expect(figure.locator('figcaption')).toHaveText(
      'App preview: Inès, Hugo and Camille change statuses in sprint 14, and the list updates live.',
    );
    await expect(figure.getByRole('button', { name: 'Pause' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(figure.getByText('Redesign the SSO sign-in screen')).toBeVisible();
  });
});

test('the window replays a teammate change, and the pause button stops it', async ({ page }) => {
  await page.goto('./');
  const figure = page.locator('section#top figure');

  await expect(figure.getByText('Inès Roux').first()).toBeVisible({ timeout: 8_000 });
  await expect(figure.getByText('moved CAD-475 to In testing')).toBeVisible({ timeout: 8_000 });

  const pause = figure.getByRole('button', { name: 'Pause' });
  await pause.click();
  const resume = figure.getByRole('button', { name: 'Resume the animation' });
  await expect(resume).toHaveAttribute('aria-pressed', 'true');
  const frozen = await figure.innerText();
  await page.waitForTimeout(2_600);
  expect(await figure.innerText()).toBe(frozen);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the window shows its settled state, paused, and its button can resume it', async ({
    page,
  }) => {
    await page.goto('./');
    const figure = page.locator('section#top figure');

    await expect(figure.getByText('moved CAD-488 to In progress')).toBeVisible();
    await expect(figure.getByText('3 min ago')).toHaveCount(3);
    const resume = figure.getByRole('button', { name: 'Resume the animation' });
    await expect(resume).toHaveAttribute('aria-pressed', 'true');

    await resume.click();
    await expect(figure.getByRole('button', { name: 'Pause' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(figure.getByText('3 min ago')).toHaveCount(0, { timeout: 8_000 });
  });
});

test('a click on the pause button before the window hydrates is applied once, and the window stays still', async ({
  page,
}) => {
  await expectEarlyClickAppliedOnce(page, {
    path: './',
    component: 'cw-home-live-window',
    control: 'figure button[aria-pressed]',
    attribute: 'aria-pressed',
    value: 'true',
  });

  const live = page.locator('cw-home-live-window');
  const frame = await live.innerText();
  await page.waitForTimeout(2_700);
  expect(await live.innerText(), 'the paused window does not advance').toBe(frame);

  await page.locator('figure button[aria-pressed="true"]').click();
  await expect
    .poll(() => live.innerText(), { timeout: 8_000, message: 'the resumed window advances' })
    .not.toBe(frame);
});

test('the phone-sized window keeps its height while the list regroups', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('./');
  const figure = page.locator('section#top figure');
  const list = page.locator('cw-home-live-window > div').first();
  const height = (): Promise<number> =>
    figure.evaluate((element: Element) => element.getBoundingClientRect().height);

  await expect(list.locator(':scope > div')).toHaveCount(3);
  const before = await height();
  await expect(list.locator(':scope > div')).toHaveCount(4, { timeout: 10_000 });
  expect(await height()).toBe(before);
});
