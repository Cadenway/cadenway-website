import { expect, test } from '@playwright/test';

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered shell carries the header, the skip link and the footer', async ({
    page,
  }) => {
    await page.goto('./help');

    const banner = page.getByRole('banner');
    await expect(banner.getByRole('link', { name: 'Cadenway, home' })).toHaveAttribute(
      'href',
      '/en/',
    );
    await expect(banner.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      `${webappOrigin}/en/login`,
    );
    await expect(banner.getByRole('link', { name: 'Download' })).toHaveAttribute(
      'href',
      '/en/#download',
    );
    const sections = banner.getByRole('navigation', { name: 'Sections' }).getByRole('link');
    await expect(sections).toHaveText(['Product', 'Onboarding', 'Desktop app', 'Pricing', 'FAQ']);
    for (const [index, anchor] of ['views', 'onboarding', 'download', 'pricing', 'faq'].entries()) {
      await expect(sections.nth(index)).toHaveAttribute('href', `/en/#${anchor}`);
    }
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '/en/help#main',
    );
    await expect(page.getByRole('main')).toHaveCount(1);
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('heading')).toHaveText([
      'Product',
      'Switch from',
      'Resources',
      'Legal',
    ]);
    await expect(footer.getByRole('link', { name: 'Linear' })).toHaveAttribute(
      'href',
      '/en/#compare',
    );
    await expect(footer.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '/en/help');
    await expect(footer.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/en/privacy',
    );
    await expect(footer.getByRole('link', { name: 'Terms of use' })).toHaveAttribute(
      'href',
      '/en/terms',
    );
  });
});

test('the skip link moves focus to the main content of the same page', async ({ page }) => {
  await page.goto('./privacy');
  await page.waitForLoadState('networkidle');

  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/privacy#main$/u);
  await expect(page.getByRole('main')).toBeFocused();
});

test('the skip link keeps the query of the address', async ({ page }) => {
  await page.goto('./privacy?ref=newsletter');
  await page.waitForLoadState('networkidle');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/privacy\?ref=newsletter#main$/u);
  await expect(page.getByRole('main')).toBeFocused();
});

test('the skip link brings the start of the content under the header', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 500 });
  await page.goto('./privacy');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => {
    window.scrollTo({ top: 300, behavior: 'instant' });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });

  await page.locator('a[data-skip-link]').focus();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('main')).toBeFocused();
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.round(document.getElementById('main')?.getBoundingClientRect().top ?? -1),
      ),
    )
    .toBe(60);
});

test('before the scripts run, the skip link stays in the page with its query', async ({ page }) => {
  let release: () => void = () => undefined;
  const held: Promise<void> = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/main(?:-[^/]*)?\.js$/u, async (route) => {
    await held;
    await route.continue();
  });
  let documents = 0;
  page.on('request', (request) => {
    if (request.resourceType() === 'document') documents += 1;
  });
  await page.goto('./privacy?ref=newsletter', { waitUntil: 'commit' });
  await expect(page.locator('a[data-skip-link]')).toBeAttached();
  await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeDisabled();

  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/privacy\?ref=newsletter#main$/u);
  await expect(page.getByRole('main')).toBeFocused();
  expect(documents).toBe(1);
  release();
});

test('after a step back, a link to the page shown still moves the focus', async ({ page }) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).click();
  await expect(page).toHaveURL(/\/privacy$/u);
  await page.goBack();
  await expect(page).toHaveURL(/\/help$/u);

  await page.getByRole('contentinfo').getByRole('link', { name: 'Help' }).focus();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('main')).toBeFocused();
});

test('after the skip link, a link to the page shown moves the focus to main', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 400 });
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/help#main$/u);

  await page.getByRole('contentinfo').getByRole('link', { name: 'Help' }).focus();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/help$/u);
  await expect(page.getByRole('main')).toBeFocused();
});

test('a link that drops the query of the page shown moves the focus', async ({ page }) => {
  await page.goto('./help?ref=newsletter');
  await page.waitForLoadState('networkidle');

  await page.getByRole('contentinfo').getByRole('link', { name: 'Help' }).focus();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/help$/u);
  await expect(page.getByRole('main')).toBeFocused();
});

test('a link to the page already shown moves the focus to its content', async ({ page }) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');

  await page.getByRole('contentinfo').getByRole('link', { name: 'Help' }).focus();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('main')).toBeFocused();
});

test('from another page, a header link leads to the home page and its section', async ({
  page,
}) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');

  await page.getByRole('banner').getByRole('link', { name: 'Pricing' }).click();

  await expect(page).toHaveURL(/\/en\/#pricing$/u);
  await expect(page.locator('#pricing')).toBeAttached();
});

test('the header link of the section on screen is the current one', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const current = page.getByRole('banner').locator('a[aria-current="location"]:visible');
  await expect(current).toHaveCount(0);

  for (const [section, label] of [
    ['views', 'Product'],
    ['task', 'Product'],
    ['platform', 'Product'],
    ['onboarding', 'Onboarding'],
    ['download', 'Desktop app'],
    ['import', 'Desktop app'],
    ['pricing', 'Pricing'],
    ['security', 'Pricing'],
    ['faq', 'FAQ'],
    ['news', 'FAQ'],
  ] as const) {
    await page.evaluate((id: string) => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }, section);
    await expect(current, `with #${section} on screen`).toHaveText(label);
  }
});

test('the header stays at the top of the viewport while the page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 400 });
  await page.goto('./help');
  await page.waitForLoadState('networkidle');

  await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  expect((await page.getByRole('banner').boundingBox())?.y).toBe(0);
});

test('a footer link to another page moves the focus to its content', async ({ page }) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');

  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).focus();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/privacy$/u);
  await expect(page.getByRole('main')).toBeFocused();
});

test('the focus follows a link between the home page and a legal page', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await page.getByRole('contentinfo').getByRole('link', { name: 'Help' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/help$/u);
  await expect(page.getByRole('main')).toBeFocused();

  await page.getByRole('banner').getByRole('link', { name: 'Cadenway, home' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/$/u);
  await expect(page.getByRole('main')).toBeFocused();
});

test('without a stored choice, the theme follows the system preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.emulateMedia({ colorScheme: 'dark' });

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
});

test('the theme follows a change made in another tab', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto('./help');
  await second.goto('./help');
  await first.waitForLoadState('networkidle');
  await second.waitForLoadState('networkidle');

  await first.getByRole('button', { name: 'Switch to dark theme' }).click();

  await expect(second.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(second.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
});

test('the theme toggle switches to dark and the choice applies before any script on reload', async ({
  page,
}) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

  await page.route('**/*.js', (route) => route.abort());
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

/**
 * Records, in the page, each view transition the site starts and the reveal it animates, so a test
 * can tell an animated theme switch from an instant one.
 */
function recordThemeTransitions(): void {
  const calls = { transitions: 0, reveals: [] as string[] };
  Object.assign(window, { themeTransitions: calls });
  const start = document.startViewTransition.bind(document);
  document.startViewTransition = ((update: ViewTransitionUpdateCallback) => {
    calls.transitions += 1;
    return start(update);
  }) as typeof document.startViewTransition;
  const animate = Object.getOwnPropertyDescriptor(Element.prototype, 'animate')
    ?.value as Element['animate'];
  Element.prototype.animate = function (
    this: Element,
    keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
    options?: number | KeyframeAnimationOptions,
  ): Animation {
    const clipPath = (keyframes as PropertyIndexedKeyframes | null)?.['clipPath'];
    if (typeof options === 'object' && options.pseudoElement === '::view-transition-new(root)') {
      calls.reveals.push(Array.isArray(clipPath) ? String(clipPath[0]) : '');
    }
    return animate.call(this, keyframes, options);
  };
}

test('the theme toggle reveals the dark theme from the toggle, without an error', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.addInitScript(recordThemeTransitions);
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const toggle = page.getByRole('button', { name: 'Switch to dark theme' });
  await toggle.scrollIntoViewIfNeeded();
  const box = await toggle.boundingBox();

  await toggle.click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-cw-theme-transition');
  const calls = await page.evaluate(
    () =>
      (window as unknown as { themeTransitions: { transitions: number; reveals: string[] } })
        .themeTransitions,
  );
  expect(calls.transitions).toBe(1);
  expect(calls.reveals).toHaveLength(1);
  const origin = /^circle\(0% at (?<x>[\d.]+)px (?<y>[\d.]+)px\)$/u.exec(calls.reveals[0] ?? '');
  expect(Number(origin?.groups?.['x'])).toBeCloseTo((box?.x ?? 0) + (box?.width ?? 0) / 2, 0);
  expect(Number(origin?.groups?.['y'])).toBeCloseTo((box?.y ?? 0) + (box?.height ?? 0) / 2, 0);
  expect(errors).toEqual([]);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the theme switches at once, without a view transition', async ({ page }) => {
    await page.addInitScript(recordThemeTransitions);
    await page.goto('./');
    await page.waitForLoadState('networkidle');

    const shown = await page
      .getByRole('button', { name: 'Switch to dark theme' })
      .evaluate((toggle: HTMLElement) => {
        toggle.click();
        return document.documentElement.getAttribute('data-theme');
      });

    expect(shown).toBe('dark');
    expect(
      await page.evaluate(
        () =>
          (window as unknown as { themeTransitions: { transitions: number } }).themeTransitions
            .transitions,
      ),
    ).toBe(0);
  });
});

test('under the site Reduce motion setting the theme switches at once', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('cadenway-accessibility', JSON.stringify({ reducedMotion: true }));
  });
  await page.addInitScript(recordThemeTransitions);
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  const shown = await page
    .getByRole('button', { name: 'Switch to dark theme' })
    .evaluate((toggle: HTMLElement) => {
      toggle.click();
      return document.documentElement.getAttribute('data-theme');
    });

  expect(shown).toBe('dark');
  expect(
    await page.evaluate(
      () =>
        (window as unknown as { themeTransitions: { transitions: number } }).themeTransitions
          .transitions,
    ),
  ).toBe(0);
});

test.describe('with a dark system preference', () => {
  test.use({ colorScheme: 'dark' });

  test('the site follows it until the visitor chooses', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the Download button stays in the header with the menu closed', async ({ page }) => {
    await page.goto('./help');

    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Download' }).first(),
    ).toBeVisible();
  });

  test('a press beside the menu closes it and gives the focus back to its button', async ({
    page,
  }) => {
    await page.goto('./help');
    await page.waitForLoadState('networkidle');
    const menu = page.getByRole('banner').locator('details');

    await menu.locator('summary').click();
    await expect(menu).toHaveAttribute('open', '');
    await page.mouse.click(195, 820);

    await expect(menu).not.toHaveAttribute('open');
    await expect(menu.locator('summary')).toBeFocused();
    await expect(page).toHaveURL(/\/en\/help$/u);
  });

  test('a menu link closes the menu and shows its section', async ({ page }) => {
    await page.goto('./help');
    await page.waitForLoadState('networkidle');
    const menu = page.getByRole('banner').locator('details');

    await menu.locator('summary').click();
    await menu.getByRole('link', { name: 'FAQ' }).click();

    await expect(page).toHaveURL(/\/en\/#faq$/u);
    await expect(menu).not.toHaveAttribute('open');
    await expect(page.locator('#faq')).toBeAttached();
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  });

  test('the menu opens, locks the page scroll and closes on Escape', async ({ page }) => {
    await page.goto('./help');
    await page.waitForLoadState('networkidle');
    const banner = page.getByRole('banner');
    const menu = banner.locator('details');
    const summary = menu.locator('summary');

    await summary.click();
    await expect(menu).toHaveAttribute('open', '');
    await expect(banner.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');

    await page.keyboard.press('Escape');
    await expect(menu).not.toHaveAttribute('open');
    await expect(summary).toBeFocused();
    await expect(banner.getByRole('link', { name: 'Sign in' })).toBeHidden();
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  });

  test('the menu closes when the keyboard focus leaves it', async ({ page }) => {
    await page.goto('./help');
    await page.waitForLoadState('networkidle');
    const menu = page.getByRole('banner').locator('details');

    await menu.locator('summary').click();
    await menu.getByRole('link', { name: 'Download the app' }).focus();
    await page.keyboard.press('Tab');

    await expect(menu).not.toHaveAttribute('open');
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  });

  test('a menu opened before hydration stays open once hydrated', async ({ page }) => {
    let release: () => void = () => undefined;
    const held: Promise<void> = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(/\/main(?:-[^/]*)?\.js$/u, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('./help', { waitUntil: 'commit' });
    const menu = page.getByRole('banner').locator('details');
    await expect(menu.locator('summary')).toBeVisible();

    await menu.locator('summary').click();
    await expect(menu).toHaveAttribute('open', '');
    release();
    await page.waitForLoadState('networkidle');

    await expect(menu).toHaveAttribute('open', '');
    await expect(menu.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
  });

  test('with a larger default font, the header still fits and keeps the menu', async ({ page }) => {
    const browser = await page.context().newCDPSession(page);
    await browser.send('Page.enable');
    await browser.send('Page.setFontSizes', { fontSizes: { standard: 20 } });
    await page.goto('./help');
    const summary = page.getByRole('banner').locator('summary');

    await expect(summary).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe(
      '20px',
    );
    const box = await summary.boundingBox();
    expect((box?.x ?? Infinity) + (box?.width ?? 0)).toBeLessThanOrEqual(390);
  });

  test('the open menu scrolls inside a short viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 200 });
    await page.goto('./help');
    await page.waitForLoadState('networkidle');
    const menu = page.getByRole('banner').locator('details');

    await menu.locator('summary').click();
    const signIn = menu.getByRole('link', { name: 'Sign in' });
    await signIn.scrollIntoViewIfNeeded();

    await expect(signIn).toBeInViewport();
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the menu still opens and leads to sign-in', async ({ page }) => {
      await page.goto('./help');
      const banner = page.getByRole('banner');

      await banner.locator('summary').click();
      await expect(banner.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
        'href',
        `${webappOrigin}/en/login`,
      );
      await expect(banner.getByRole('link', { name: 'Sign in' })).toBeVisible();
    });
  });
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`no page scrolls horizontally at ${String(width)} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['./', './help', './privacy']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${path} at ${String(width)} px`,
      ).toBeLessThanOrEqual(width);
    }
  });
}
