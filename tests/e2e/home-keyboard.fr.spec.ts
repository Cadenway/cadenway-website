import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test, type Locator } from '@playwright/test';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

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

  test('the French keyboard section names its keys in French', async ({ page }) => {
    await page.goto('./');

    const section = page.locator('section#keyboard');
    await expect(
      section.getByRole('heading', { level: 2, name: fr('home.keyboard.title') }),
    ).toBeVisible();
    expect(await shortcutRows(section)).toEqual([
      [fr('home.keyboard.shortcut.palette'), 'Ctrl', 'K'],
      [fr('home.keyboard.shortcut.create-task'), 'N'],
      [fr('home.keyboard.shortcut.insert-block'), '/'],
      [fr('home.keyboard.shortcut.row-menu'), fr('home.keyboard.key.shift'), 'F10'],
      [fr('home.keyboard.shortcut.sheet'), '↑', '↓'],
      [fr('home.keyboard.shortcut.all'), '?'],
    ]);
    const palette = section.locator('[aria-hidden="true"][inert]');
    await expect(palette.locator('kbd').first()).toHaveText(fr('home.keyboard.key.escape'));
    await expect(palette).toContainText(fr('home.keyboard.key.enter'));
    await expect(palette).toContainText(fr('home.keyboard.palette.create-task'));
  });
});
