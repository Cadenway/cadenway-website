import { expect, type Page, test } from '@playwright/test';

/**
 * Opens the accessibility settings from the footer once the page is hydrated.
 *
 * @param page - The page under test.
 */
async function openSettings(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Accessibility settings' }).click();
  await expect(page.getByRole('dialog', { name: 'Accessibility settings' })).toBeVisible();
}

test('the panel code and brick styles load only when the visitor opens the settings', async ({
  page,
}) => {
  const files: string[] = [];
  page.on('response', (response) => {
    if (/\.(?:js|css)$/u.test(response.url())) files.push(new URL(response.url()).pathname);
  });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const before: number = files.length;
  expect(files).not.toContain('/en/lazy-bricks.css');

  await page.getByRole('button', { name: 'Accessibility settings' }).click();
  const dialog = page.getByRole('dialog', { name: 'Accessibility settings' });
  await expect(dialog).toBeVisible();
  expect(files.slice(before).some((file) => file.endsWith('.js'))).toBe(true);
  expect(files.slice(before)).toContain('/en/lazy-bricks.css');
  const viewport = page.viewportSize();
  await expect
    .poll(async () => {
      const box = await dialog.boundingBox();
      const width: number = viewport?.width ?? 0;
      return Math.abs((box?.x ?? 0) + (box?.width ?? 0) / 2 - width / 2);
    })
    .toBeLessThanOrEqual(1);
  const box = await dialog.boundingBox();
  expect(box?.width ?? 0).toBeLessThan((viewport?.width ?? 0) / 2);
  expect(box?.y ?? -1).toBeGreaterThan(0);
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThan(viewport?.height ?? 0);
});

test('each setting applies at once and every setting comes back before any script on reload', async ({
  page,
}) => {
  await page.goto('./help');
  await openSettings(page);
  const dialog = page.getByRole('dialog', { name: 'Accessibility settings' });
  const root = page.locator('html');
  const baseSize: string = await page
    .locator('h1')
    .evaluate((heading) => getComputedStyle(heading).fontSize);

  await dialog.getByRole('radio', { name: '130%' }).click();
  for (const name of [
    /^Increase contrast/u,
    /^Reduce motion/u,
    /^Underline links/u,
    /^Increase text spacing/u,
    /^Readable font/u,
    /^Stronger focus indicator/u,
  ]) {
    await dialog.getByRole('switch', { name }).click();
    await expect(dialog.getByRole('switch', { name })).toHaveAttribute('aria-checked', 'true');
  }
  await expect(root).toHaveAttribute('data-text-size', '130');
  await expect(root).toHaveAttribute('data-contrast', 'more');
  await expect(root).toHaveAttribute('data-reduced-motion', '');
  await expect(root).toHaveAttribute('data-underline-links', '');
  await expect(root).toHaveAttribute('data-text-spacing', '');
  await expect(root).toHaveAttribute('data-readable-font', '');
  await expect(root).toHaveAttribute('data-focus', 'strong');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Accessibility settings' })).toBeFocused();

  await page.route('**/*.js', (route) => route.abort());
  await page.reload();
  await expect(root).toHaveAttribute('data-text-size', '130');
  await expect(root).toHaveAttribute('data-focus', 'strong');
  const heading = page.locator('h1');
  const style = await heading.evaluate((element) => {
    const computed: CSSStyleDeclaration = getComputedStyle(element);
    return {
      fontSize: Number.parseFloat(computed.fontSize),
      letterSpacing: Number.parseFloat(computed.letterSpacing),
      fontFamily: computed.fontFamily,
    };
  });
  expect(style.fontSize).toBeCloseTo(Number.parseFloat(baseSize) * 1.3, 0);
  expect(style.letterSpacing).toBeCloseTo(style.fontSize * 0.12, 0);
  expect(style.fontFamily).toContain('Verdana');
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Help' });
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
});

test('the settings follow WCAG 1.4.12 text spacing and stop the motion', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'cadenway-accessibility',
      JSON.stringify({ textSpacing: true, reducedMotion: true, contrast: true }),
    );
  });
  await page.goto('./privacy');

  const paragraph = page.getByRole('main').locator('p:not(:last-child)').first();
  const spacing = await paragraph.evaluate((element) => {
    const computed: CSSStyleDeclaration = getComputedStyle(element);
    const size: number = Number.parseFloat(computed.fontSize);
    return {
      lineHeight: Number.parseFloat(computed.lineHeight) / size,
      wordSpacing: Number.parseFloat(computed.wordSpacing) / size,
      paragraph: Number.parseFloat(computed.marginBlockEnd) / size,
    };
  });
  expect(spacing.lineHeight).toBeCloseTo(1.5, 1);
  expect(spacing.wordSpacing).toBeCloseTo(0.16, 2);
  expect(spacing.paragraph).toBeCloseTo(2, 1);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  const muted: string = await page.evaluate(() => {
    const probe: HTMLSpanElement = document.createElement('span');
    probe.className = 'text-muted-foreground';
    document.body.append(probe);
    const color: string = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  expect(muted).toBe(await page.locator('body').evaluate((body) => getComputedStyle(body).color));
});

test('the Reduce motion setting stops the motion of the page at once, and withdrawing it restores it', async ({
  page,
}) => {
  await page.goto('./');
  const root = page.locator('html');
  await expect(root).toHaveCSS('scroll-behavior', 'smooth');
  await openSettings(page);
  const motion = page
    .getByRole('dialog', { name: 'Accessibility settings' })
    .getByRole('switch', { name: /^Reduce motion/u });

  await motion.click();
  await page.keyboard.press('Escape');
  await expect(root).toHaveCSS('scroll-behavior', 'auto');
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              (animation) =>
                animation.playState === 'running' &&
                animation.effect?.getTiming().iterations === Infinity,
            ).length,
      ),
    )
    .toBe(0);

  await openSettings(page);
  await motion.click();
  await page.keyboard.press('Escape');
  await expect(root).toHaveCSS('scroll-behavior', 'smooth');
});

test('reset returns the site to its design', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded') !== null) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('cadenway-accessibility', JSON.stringify({ textSize: 115 }));
  });
  await page.goto('./');
  await openSettings(page);
  const dialog = page.getByRole('dialog', { name: 'Accessibility settings' });
  await expect(dialog.getByRole('radio', { name: '115%' })).toHaveAttribute('aria-checked', 'true');

  await dialog.getByRole('button', { name: 'Reset' }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-text-size');
  await expect(dialog.getByRole('radio', { name: '100%' })).toHaveAttribute('aria-checked', 'true');
  await expect(dialog.getByRole('button', { name: 'Reset' })).toBeDisabled();
  expect(await page.evaluate(() => localStorage.getItem('cadenway-accessibility'))).toBeNull();
});

test('Done closes the settings, keeps them and returns the focus to the button', async ({
  page,
}) => {
  await page.goto('./');
  await openSettings(page);
  const dialog = page.getByRole('dialog', { name: 'Accessibility settings' });
  await expect(dialog.getByRole('heading', { level: 3 })).toHaveText([
    'Text size',
    'Reading',
    'Display',
    'Motion',
  ]);

  await dialog.getByRole('switch', { name: /^Underline links/u }).click();
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-underline-links', '');
  await expect(page.getByRole('button', { name: 'Accessibility settings' })).toBeFocused();
});

test('the settings work from the keyboard alone', async ({ page }) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  const trigger = page.getByRole('button', { name: 'Accessibility settings' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Accessibility settings' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(':focus')).toHaveCount(1);

  await dialog.getByRole('radio', { name: '100%' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('radio', { name: '115%' })).toBeFocused();
  const contrast = dialog.getByRole('switch', { name: /^Increase contrast/u });
  await contrast.focus();
  await page.keyboard.press('Space');
  await expect(contrast).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'more');

  await dialog.getByRole('button', { name: 'Done' }).focus();
  await page.keyboard.press('Tab');
  await expect(dialog.locator(':focus')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

for (const theme of ['light', 'dark'] as const) {
  for (const contrast of [false, true]) {
    test(`with increased contrast ${contrast ? 'on' : 'off'} in the ${theme} theme, each switch thumb and track stand out at 3:1`, async ({
      page,
    }) => {
      await page.addInitScript(
        ([value, more]: [string, boolean]) => {
          localStorage.setItem('cadenway-theme', value);
          localStorage.setItem(
            'cadenway-accessibility',
            JSON.stringify(more ? { contrast: true } : { underlineLinks: true }),
          );
        },
        [theme, contrast] as [string, boolean],
      );
      await page.goto('./help');
      await openSettings(page);
      const dialog = page.getByRole('dialog', { name: 'Accessibility settings' });

      for (const [name, checked] of [
        [/^Increase contrast/u, String(contrast)],
        [/^Underline links/u, String(!contrast)],
      ] as const) {
        const toggle = dialog.getByRole('switch', { name });
        await expect(toggle).toHaveAttribute('aria-checked', checked);
        const ratios: { thumb: number; panel: number } = await toggle.evaluate(
          (track: HTMLElement) => {
            const canvas: HTMLCanvasElement = document.createElement('canvas');
            canvas.width = 1;
            canvas.height = 1;
            const context: CanvasRenderingContext2D | null = canvas.getContext('2d');
            const luminance = (colors: string[]): number => {
              if (context === null) return Number.NaN;
              context.clearRect(0, 0, 1, 1);
              for (const color of colors) {
                context.fillStyle = color;
                context.fillRect(0, 0, 1, 1);
              }
              const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data;
              const linear = (channel: number): number => {
                const value: number = channel / 255;
                return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
              };
              return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
            };
            const ratio = (first: number, second: number): number =>
              (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
            let surface: Element | null = track.parentElement;
            let panel = 'rgb(255, 255, 255)';
            while (surface !== null) {
              const color: string = getComputedStyle(surface).backgroundColor;
              if (color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') {
                panel = color;
                break;
              }
              surface = surface.parentElement;
            }
            const thumb: Element | null = track.querySelector('span[data-state]');
            const trackLuminance: number = luminance([
              panel,
              getComputedStyle(track).backgroundColor,
            ]);
            const thumbLuminance: number = luminance([
              panel,
              thumb === null ? '' : getComputedStyle(thumb).backgroundColor,
            ]);
            return {
              thumb: ratio(trackLuminance, thumbLuminance),
              panel: ratio(trackLuminance, luminance([panel])),
            };
          },
        );
        expect(ratios.thumb, 'thumb against track').toBeGreaterThanOrEqual(3);
        expect(ratios.panel, 'track against the panel').toBeGreaterThanOrEqual(3);
      }
    });
  }
}

for (const theme of ['light', 'dark'] as const) {
  test(`on a phone in the ${theme} theme, the panel fits and the page never scrolls sideways`, async ({
    page,
  }) => {
    await page.addInitScript((value: string) => {
      localStorage.setItem('cadenway-theme', value);
      localStorage.setItem('cadenway-accessibility', JSON.stringify({ textSize: 130 }));
    }, theme);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('./');
    await openSettings(page);

    const box = await page.getByRole('dialog', { name: 'Accessibility settings' }).boundingBox();
    expect((box?.x ?? -1) >= 0 && (box?.x ?? 0) + (box?.width ?? 0) <= 375).toBe(true);
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      375,
    );
  });
}

for (const [width, textSize] of [
  [360, 100],
  [375, 100],
  [390, 100],
  [414, 100],
  [375, 115],
  [375, 130],
  [320, 130],
  [1024, 115],
  [1024, 130],
  [1120, 115],
  [1216, 130],
] as const) {
  test(`at ${String(width)} px with text at ${String(textSize)}%, the header and footer keep their controls in view`, async ({
    page,
  }) => {
    await page.addInitScript((size: number) => {
      localStorage.setItem('cadenway-accessibility', JSON.stringify({ textSize: size }));
    }, textSize);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./');
    await page.waitForLoadState('networkidle');

    const banner = page.getByRole('banner');
    await expect(banner.locator('summary')).toBeVisible();
    const footer = page.getByRole('contentinfo');
    for (const name of ['Accessibility settings', 'Switch to dark theme']) {
      const box = await footer.getByRole('button', { name }).boundingBox();
      expect((box?.x ?? Infinity) + (box?.width ?? 0), name).toBeLessThanOrEqual(width);
    }
    const rightmost: number = await banner.evaluate((header) =>
      Math.max(
        ...Array.from(header.querySelectorAll('a, button, summary'))
          .map((control) => control.getBoundingClientRect())
          .filter((box) => box.width > 0 && box.top < 80)
          .map((box) => box.right),
      ),
    );
    expect(rightmost).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}

test('widening past the enlarged-text breakpoint closes the open menu and frees the page scroll', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('cadenway-accessibility', JSON.stringify({ textSize: 115 }));
  });
  await page.setViewportSize({ width: 1120, height: 800 });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const menu = page.getByRole('banner').locator('details');
  await menu.locator('summary').click();
  await expect(menu).toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');

  await page.setViewportSize({ width: 1440, height: 800 });
  await expect(menu).not.toHaveAttribute('open');
  await expect(menu.locator('summary')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('at 320 px with text at 130%, the menu actions stack and show their whole labels', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('cadenway-accessibility', JSON.stringify({ textSize: 130 }));
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const menu = page.getByRole('banner').locator('details');
  await menu.locator('summary').click();

  const actions = [
    menu.getByRole('link', { name: 'Sign in' }),
    menu.getByRole('link', { name: 'Download the app' }),
  ];
  const [signIn, download] = await Promise.all(actions.map((action) => action.boundingBox()));
  expect(download?.y ?? 0).toBeGreaterThan((signIn?.y ?? 0) + (signIn?.height ?? 0) - 1);
  for (const action of actions) {
    expect(await action.evaluate((link) => link.scrollWidth <= link.clientWidth)).toBe(true);
    const box = await action.boundingBox();
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
  }
});

test('when the settings code fails to load, an alert offers to reload the page', async ({
  page,
}) => {
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  let aborted = false;
  await page.route(/\/chunk-[^/]+\.js$/u, async (route) => {
    if (aborted) return route.continue();
    aborted = true;
    return route.abort();
  });

  await page.getByRole('button', { name: 'Accessibility settings' }).click();
  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'The accessibility settings could not load' });
  await expect(alert).toBeVisible();
  expect(aborted).toBe(true);
  await expect(page.getByRole('dialog', { name: 'Accessibility settings' })).toHaveCount(0);
  await expect(alert.getByRole('button', { name: 'Reload the page' })).toBeVisible();
});

test('a stylesheet that stalls past the bound shows the alert, and a later press opens the settings', async ({
  page,
}) => {
  test.setTimeout(40_000);
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/lazy-bricks.css', async (route) => {
    await released;
    await route.continue();
  });
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  const button = page.getByRole('button', { name: 'Accessibility settings' });
  const dialog = page.getByRole('dialog', { name: 'Accessibility settings' });
  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'The accessibility settings could not load' });

  await button.click();
  await expect(alert).toBeVisible({ timeout: 12_000 });
  await expect(dialog).toHaveCount(0);

  release();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.querySelector<HTMLLinkElement>('link[href="lazy-bricks.css"]')?.sheet !== null,
      ),
    )
    .toBe(true);
  await button.click();
  await expect(dialog).toBeVisible();
  await expect(alert).toHaveCount(0);
});

test('a stylesheet request that never answers is replaced by a fresh one on the next press', async ({
  page,
}) => {
  test.setTimeout(40_000);
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested: string[] = [];
  await page.route(/\/lazy-bricks\.css(?:\?.*)?$/u, async (route) => {
    requested.push(new URL(route.request().url()).search);
    if (requested.length > 1) return route.continue();
    await released;
    return route.continue();
  });
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  const button = page.getByRole('button', { name: 'Accessibility settings' });
  const dialog = page.getByRole('dialog', { name: 'Accessibility settings' });
  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'The accessibility settings could not load' });

  await button.click();
  await expect(alert).toBeVisible({ timeout: 12_000 });
  await button.click();
  await expect(dialog).toBeVisible();
  await expect(alert).toHaveCount(0);
  expect(requested).toEqual(['', '?retry=1']);
  release();
});

test('a code chunk that stalls past the deadline shows the alert, and arriving late opens nothing', async ({
  page,
}) => {
  test.setTimeout(40_000);
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  let held = false;
  await page.route(/\/chunk-[^/]+\.js$/u, async (route) => {
    if (held) return route.continue();
    held = true;
    await released;
    return route.continue();
  });
  const button = page.getByRole('button', { name: 'Accessibility settings' });
  const dialog = page.getByRole('dialog', { name: 'Accessibility settings' });
  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'The accessibility settings could not load' });

  await button.click();
  await expect(button).toHaveAttribute('aria-busy', 'true');
  await expect(alert).toBeVisible({ timeout: 12_000 });
  await expect(button).not.toHaveAttribute('aria-busy');
  expect(held).toBe(true);

  release();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  await expect(dialog).toHaveCount(0);
  await button.click();
  await expect(dialog).toBeVisible();
  await expect(alert).toHaveCount(0);
});

test('an opening still loading when the visitor changes pages never opens on the new page', async ({
  page,
}) => {
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/lazy-bricks.css', async (route) => {
    await released;
    await route.continue();
  });
  await page.goto('./help');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: 'Accessibility settings' }).click();
  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).click();
  await expect(page).toHaveURL(/\/en\/privacy$/u);
  release();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(
    page.getByRole('alert').filter({ hasText: 'The accessibility settings could not load' }),
  ).toHaveCount(0);
});

test('a stylesheet of another deployment counts as failed, and the next press fetches it again', async ({
  page,
}) => {
  let stale = true;
  await page.route('**/lazy-bricks.css', async (route) => {
    if (!stale) return route.continue();
    stale = false;
    return route.fulfill({ contentType: 'text/css', body: ':root { --cw-lazy-bricks: 0; }' });
  });
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  const button = page.getByRole('button', { name: 'Accessibility settings' });

  await button.click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'The accessibility settings could not load' }),
  ).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Accessibility settings' })).toHaveCount(0);

  await button.click();
  await expect(page.getByRole('dialog', { name: 'Accessibility settings' })).toBeVisible();
});

for (const width of [320, 360, 390] as const) {
  test(`at ${String(width)} px with text at 130%, readable font and text spacing, the English home page never scrolls sideways`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        'cadenway-accessibility',
        JSON.stringify({ textSize: 130, readableFont: true, textSpacing: true }),
      );
    });
    await page.setViewportSize({ width, height: 844 });
    await page.goto('./');
    await page.waitForLoadState('networkidle');

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}
