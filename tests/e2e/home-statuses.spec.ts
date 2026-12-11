import { expect, test } from '@playwright/test';

import { holdScripts } from './hydration';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the statuses section is prerendered with the task and the ten statuses', async ({
    page,
  }) => {
    await page.goto('./');

    const section = page.locator('section#statuses');
    await expect(
      section.getByRole('heading', {
        level: 2,
        name: 'A status that says where the task really stands.',
      }),
    ).toBeVisible();
    await expect(section.getByText('Rate-limit API tokens')).toBeVisible();
    await expect(section.getByText('CAD-479')).toBeVisible();
    await expect(section.getByText('Someone is working on it')).toBeVisible();
    await expect(
      section.getByRole('group', { name: 'Not started' }).getByRole('button'),
    ).toHaveText(['Triage', 'Backlog', 'To do']);
    await expect(
      section.getByRole('group', { name: 'In progress' }).getByRole('button'),
    ).toHaveText(['In progress', 'In review', 'In testing', 'Waiting', 'Blocked']);
    await expect(section.getByRole('group', { name: 'Closed' }).getByRole('button')).toHaveText([
      'Done',
      'Canceled',
    ]);
    await expect(section.getByRole('button', { name: 'Urgent' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(section.getByText('Pick a status: the task changes beside it.')).toBeVisible();
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: 'Statuses' }),
    ).toHaveAttribute('href', '/en/#statuses');
  });
});

test('a status pressed before hydration is applied once the pickers hydrate', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.waitForLoadState('networkidle');

  const section = page.locator('section#statuses');
  const done = section.getByRole('button', { name: 'Done', exact: true });
  await done.evaluate((button: Element) => {
    (window as unknown as { prerenderedDone?: Element }).prerenderedDone = button;
  });

  const scripts = await holdScripts(page);
  await done.click();
  // The pickers share their code with the sections above (the hero window loads the status icon),
  // so the click may hydrate them without a new chunk; while one is held, nothing applies yet.
  if (scripts.held() > 0) {
    await expect(section.locator('[aria-live="polite"]')).toHaveText('In progress');
  }
  scripts.release();

  await expect(section.locator('[aria-live="polite"]')).toHaveText('Done');
  await expect(done).toHaveAttribute('aria-pressed', 'true');
  await expect(section.getByRole('button', { name: 'In progress', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(section.getByText('Delivered and approved')).toBeVisible();
  await expect(section.getByText('You moved the task to Done, just now')).toBeVisible();
  expect(
    await done.evaluate(
      (button: Element) =>
        button === (window as unknown as { prerenderedDone?: Element }).prerenderedDone,
    ),
    'the prerendered button is kept',
  ).toBe(true);
  expect(errors).toEqual([]);
});

test('the priority and status pickers work from the keyboard after hydration', async ({ page }) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const section = page.locator('section#statuses');

  await section.getByRole('button', { name: 'Low' }).focus();
  await page.keyboard.press('Enter');
  await expect(section.getByRole('button', { name: 'Low' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(section.getByRole('button', { name: 'Urgent' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );

  await section.getByRole('button', { name: 'Waiting' }).focus();
  await page.keyboard.press('Space');
  await expect(section.locator('[aria-live="polite"]')).toHaveText('Waiting');
  await expect(section.getByText('Waiting for an outside answer')).toBeVisible();
});

test('the chosen priority stands apart by its border, not only by its fill', async ({ page }) => {
  await page.goto('./');
  const section = page.locator('section#statuses');
  const pressed = section.locator('button[aria-pressed="true"]').filter({ hasText: 'Urgent' });
  const other = section.getByRole('button', { name: 'Low' });

  const color = (button: typeof pressed): Promise<{ border: string; text: string }> =>
    button.evaluate((element: Element) => {
      const style = getComputedStyle(element);
      return { border: style.borderTopColor, text: style.color };
    });
  const chosen = await color(pressed);
  await other.hover();
  const hovered = await color(other);

  expect(chosen.border).toBe(chosen.text);
  expect(hovered.border).not.toBe(chosen.border);
});
