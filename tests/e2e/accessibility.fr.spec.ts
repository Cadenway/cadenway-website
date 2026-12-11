import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

test('the French accessibility settings speak French and apply at once', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: fr('site.header.accessibility') }).click();
  const dialog = page.getByRole('dialog', { name: fr('site.accessibility.title') });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(fr('site.accessibility.text-size'))).toBeVisible();
  const large: string = new Intl.NumberFormat('fr', { style: 'percent' }).format(1.15);
  await dialog.getByRole('radio', { name: large }).click();
  await dialog
    .getByRole('switch', { name: new RegExp(`^${fr('site.accessibility.underline')}`, 'u') })
    .click();

  await expect(page.locator('html')).toHaveAttribute('data-text-size', '115');
  await expect(page.locator('html')).toHaveAttribute('data-underline-links', '');
  await expect(dialog.getByRole('button', { name: fr('site.accessibility.reset') })).toBeEnabled();
});

test('at 320 px with text at 130%, the French menu actions stack and show their whole labels', async ({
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

  for (const id of ['site.header.sign-in', 'site.header.create-workspace']) {
    const action = menu.getByRole('link', { name: fr(id) });
    await expect(action).toBeVisible();
    expect(await action.evaluate((link) => link.scrollWidth <= link.clientWidth)).toBe(true);
    const box = await action.boundingBox();
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
  }
});

for (const [width, textSize] of [
  [390, 100],
  [360, 100],
  [390, 130],
  [360, 130],
  [480, 130],
  [640, 130],
  [1216, 130],
] as const) {
  test(`at ${String(width)} px with text at ${String(textSize)}%, readable font and text spacing, the French header keeps every control in view`, async ({
    page,
  }) => {
    await page.addInitScript((size: number) => {
      localStorage.setItem(
        'cadenway-accessibility',
        JSON.stringify({ textSize: size, readableFont: true, textSpacing: true }),
      );
    }, textSize);
    await page.setViewportSize({ width, height: 844 });
    await page.goto('./help');
    await page.waitForLoadState('networkidle');

    const banner = page.getByRole('banner');
    const menu = banner.locator('summary');
    await expect(menu).toBeVisible();
    const boxes: { left: number; right: number }[] = await banner.evaluate((header) =>
      Array.from(header.querySelectorAll('a, button, summary'))
        .map((control) => control.getBoundingClientRect())
        .filter((box) => box.width > 0 && box.top < 120)
        .map((box) => ({ left: box.left, right: box.right })),
    );
    expect(boxes.length).toBeGreaterThan(0);
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
    }
    const summary = await menu.boundingBox();
    expect((summary?.x ?? -1) >= 0 && (summary?.x ?? 0) + (summary?.width ?? 0) <= width).toBe(
      true,
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}

for (const width of [320, 360, 390] as const) {
  test(`at ${String(width)} px with text at 130%, readable font and text spacing, the French home page never scrolls sideways`, async ({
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
