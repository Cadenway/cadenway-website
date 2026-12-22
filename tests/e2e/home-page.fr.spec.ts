import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { answerNoDesktopUpdate } from './desktop-feed';
import { scrollToEnd, sidewaysOverflow } from './page-scroll';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

// French runs longer than English: the narrowest phone is where its labels would not fit.
test('on a narrow phone, the French page fits its width and the task steps hold their names', async ({
  page,
}) => {
  await answerNoDesktopUpdate(page);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  await scrollToEnd(page);
  expect(await sidewaysOverflow(page)).toBe(0);

  const steps = page.locator('section#task ol button');
  await expect(steps).toHaveCount(4);
  await steps.first().click();
  await expect(page.locator('section#task ol + p')).toHaveText(fr('home.task.todo.event'));
  for (const step of await steps.all()) {
    expect(
      await step.evaluate((button: Element) => {
        const box: DOMRect = button.getBoundingClientRect();
        const label: Range = document.createRange();
        label.selectNodeContents(button);
        const text: DOMRect = label.getBoundingClientRect();
        return text.left >= box.left - 1 && text.right <= box.right + 1;
      }),
      await step.innerText(),
    ).toBe(true);
  }
});
