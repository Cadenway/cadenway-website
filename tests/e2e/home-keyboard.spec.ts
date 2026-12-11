import { expect, test, type Locator } from '@playwright/test';

import { holdScripts } from './hydration';

/**
 * Function shortcutRows
 *
 * @description
 * Reads the shortcut list of the keyboard section: for each row, the action then each key cap.
 *
 * @param {Locator} section - The keyboard section.
 * @returns {Promise<string[][]>} One array per row, the action first.
 */
async function shortcutRows(section: Locator): Promise<string[][]> {
  return section
    .getByRole('listitem')
    .evaluateAll((rows: Element[]) =>
      rows.map((row: Element) => [
        row.querySelector(':scope > span')?.textContent.trim() ?? '',
        ...Array.from(row.querySelectorAll('kbd kbd'), (key: Element) => key.textContent.trim()),
      ]),
    );
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the keyboard section is prerendered with the palette and the shortcuts', async ({
    page,
  }) => {
    await page.goto('./');

    const section = page.locator('section#keyboard');
    await expect(
      section.getByRole('heading', { level: 2, name: 'Ctrl K, three letters, Enter.' }),
    ).toBeVisible();
    expect(await shortcutRows(section)).toEqual([
      ['Command palette and search', 'Ctrl', 'K'],
      ['Create a task', 'N'],
      ['Insert a block in a document', '/'],
      ['Context menu of a row', 'Shift', 'F10'],
      ['Move through the Sheet', '↑', '↓'],
      ['Show all shortcuts', '?'],
    ]);
    const palette = section.locator('[aria-hidden="true"][inert]');
    await expect(palette).toContainText('Create a task in Sprint 14');
    await expect(palette.locator('kbd').first()).toHaveText('Esc');
  });
});

test('the palette caret blinks only while motion is allowed', async ({ page }) => {
  const caret = page.locator('section#keyboard [inert] [class*="animate-caret-blink"]');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./');
  await expect(caret).toHaveCSS('animation-name', 'caret-blink');
  await expect(caret).toHaveCSS('animation-iteration-count', '4');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(caret).toHaveCSS('animation-name', 'none');
});

test('the keyboard section keeps its prerendered DOM after hydration', async ({ page }) => {
  const scripts = await holdScripts(page);
  await page.goto('./', { waitUntil: 'commit' });
  const heading = page.locator('#home-keyboard-heading');
  await heading.waitFor({ state: 'attached' });
  await heading.evaluate((element: Element) => {
    (window as unknown as { prerenderedKeyboard?: Element }).prerenderedKeyboard = element;
  });
  scripts.release();
  await page.waitForLoadState('networkidle');

  expect(
    await heading.evaluate(
      (element: Element) =>
        element === (window as unknown as { prerenderedKeyboard?: Element }).prerenderedKeyboard,
    ),
  ).toBe(true);
});
