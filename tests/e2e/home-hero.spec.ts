import { devices, expect, test } from '@playwright/test';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered hero carries its copy, links, fine print and the described board', async ({
    page,
  }) => {
    await page.goto('./');

    const hero = page.locator('section#top');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(
      'Know where every task stands, without having to ask.',
    );
    await expect(hero).toHaveAttribute('aria-labelledby', 'home-hero-title');
    await expect(
      hero.getByText(
        'Tasks, sprints, docs and goals in one place. When a status changes, the whole team sees it at once.',
      ),
    ).toBeVisible();
    await expect(hero.getByRole('link', { name: /^Import/u })).toHaveAttribute(
      'href',
      '/en/#import',
    );
    await expect(hero.getByRole('link', { name: 'Download the app' })).toHaveAttribute(
      'href',
      '/en/#download',
    );
    await expect(hero.getByRole('link', { name: 'Start in the browser' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/signup`,
    );
    await expect(hero.getByText('Free for up to 10 members')).toBeVisible();
    await expect(hero.getByRole('link', { name: 'Other platforms' })).toHaveAttribute(
      'href',
      '/en/#download',
    );
    await expect(
      hero.getByText(/Sprint 14 of the Atelier Nord team in the Board view/u),
    ).toBeAttached();
    const drawing = hero.locator('cw-home-drawing');
    await expect(drawing).toBeVisible();
    await expect(drawing).toHaveAttribute('aria-hidden', 'true');
    await expect(drawing).toHaveAttribute('inert', '');
  });
});

for (const { system, device, call } of [
  { system: 'Windows', device: devices['Desktop Chrome'], call: 'Download for Windows' },
  {
    system: 'macOS',
    device: {
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
    },
    call: 'Download for macOS',
  },
  { system: 'a phone', device: devices['iPhone 13'], call: 'Download the app' },
]) {
  test.describe(`on ${system}`, () => {
    test.use({ userAgent: device.userAgent });

    test('the hero and the final call name what the visitor can download', async ({ page }) => {
      await page.goto('./');

      for (const section of ['#top', '#start']) {
        await expect(page.locator(`section${section} cw-home-desktop-call a`)).toHaveText(call);
      }
    });
  });
}

test('the Other platforms link lands on the Download section', async ({ page }) => {
  await page.goto('./');

  await page.locator('section#top').getByRole('link', { name: 'Other platforms' }).click();

  await expect(page).toHaveURL(/\/en\/#download$/u);
  await expect(page.locator('#home-download-heading')).toBeInViewport();
});

test('the board lies back in perspective on a wide screen and is flat on a phone', async ({
  page,
}) => {
  await page.goto('./');
  const board = page.locator('section#top .site-tilt');
  await expect(board).not.toHaveCSS('transform', 'none');

  await page.setViewportSize({ width: 390, height: 844 });

  await expect(board).toHaveCSS('transform', 'none');
  await expect(board).toHaveCSS('animation-name', 'none');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('nothing in the hero moves', async ({ page }) => {
    await page.goto('./');

    await expect(page.locator('section#top .site-tilt')).toHaveCSS('animation-name', 'none');
    expect(
      await page
        .locator('section#top')
        .evaluate((hero: Element) => hero.getAnimations({ subtree: true }).length),
    ).toBe(0);
  });
});
