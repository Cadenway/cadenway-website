import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { expectClickBeforeScriptsReplayed } from './hydration';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

// The web application origin of the site under test: a local stack by default, the environment's
// value (WEBAPP_ORIGIN of the container) when E2E_BASE_URL points at one.
const webappOrigin = process.env['E2E_WEBAPP_ORIGIN'] ?? 'http://app.cadenway.localhost';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French FAQ is prerendered with every answer and a help link within /fr/', async ({
    page,
  }) => {
    await page.goto('./');

    const faq = page.locator('section#faq');
    await expect(faq.getByRole('heading', { level: 2 })).toHaveText(fr('home.faq.title'));
    const more = fr('home.faq.more');
    for (const { marker, href } of [
      { marker: 'LINK', href: '/fr/help' },
      { marker: 'LINK_1', href: '/fr/help#contact' },
    ]) {
      const name =
        new RegExp(`\\{\\$START_${marker}\\}(.*?)\\{\\$CLOSE_LINK\\}`, 'u').exec(more)?.[1] ??
        `missing ${marker}`;
      await expect(faq.getByRole('link', { name })).toHaveAttribute('href', href);
    }

    await expect(faq.locator('cw-accordion-item h3 > button')).toHaveText([
      fr('home.faq.free-plan.question').replace(
        '{$INTERPOLATION}',
        fr('home.plan-catalog.free.name'),
      ),
      fr('home.faq.seats.question'),
      fr('home.faq.import.question'),
      fr('home.faq.limits.question'),
      fr('home.faq.desktop.question'),
      fr('home.faq.billing-interval.question'),
      fr('home.faq.export.question'),
      fr('home.faq.switching.question'),
      fr('home.faq.hosting.question'),
      fr('home.faq.cancel.question'),
    ]);
    const answers = faq.locator('[id^="home-faq-answer-"]');
    await expect(answers.nth(0)).toHaveText(
      fr('home.faq.free-plan.answer')
        .replace('{$INTERPOLATION}', '10')
        .replace('{$INTERPOLATION_1}', '5'),
    );
    await expect(answers.nth(2)).toHaveText(fr('home.faq.import.answer'));
    await expect(answers.nth(3)).toHaveText(fr('home.faq.limits.answer'));
    await expect(answers).toHaveCount(10);
    for (const answer of await answers.all()) await expect(answer).toBeVisible();
  });

  test('the French final call reads the free member limit and links within /fr/', async ({
    page,
  }) => {
    await page.goto('./');

    const closing = page.locator('section[aria-labelledby="home-closing-title"]');
    await expect(closing.getByRole('heading', { level: 2 })).toHaveText(fr('home.closing.title'));
    await expect(closing.locator('p')).toHaveText(
      fr('home.closing.lede').replace('{$INTERPOLATION}', '10'),
    );
    await expect(closing.getByRole('link', { name: fr('home.hero.browser') })).toHaveAttribute(
      'href',
      `${webappOrigin}/fr/signup`,
    );
    await expect(closing.locator('cw-home-desktop-call a')).toHaveAttribute(
      'href',
      '/fr/#download',
    );
  });
});

test('a French question opens its answer and closes the open one', async ({ page }) => {
  await page.goto('./');
  const faq = page.locator('section#faq');
  await expect(faq.locator('#home-faq-cancel h3 > button')).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  const seats = faq.getByRole('button', { name: fr('home.faq.seats.question') });

  await seats.click();
  await expect(seats).toHaveAttribute('aria-expanded', 'true');
  await expect(faq.locator('#home-faq-answer-seats')).toHaveText(
    fr('home.faq.seats.answer').replace('{$INTERPOLATION}', fr('home.plan-catalog.team.name')),
  );
  await expect(faq.locator('#home-faq-free-plan cw-accordion-content')).toHaveAttribute(
    'hidden',
    'until-found',
  );
  await expect(faq.locator('#home-faq-free-plan cw-accordion-content')).not.toHaveAttribute(
    'inert',
  );
});

test('a click on a French question before the scripts run is replayed once', async ({ page }) => {
  await expectClickBeforeScriptsReplayed(page, {
    path: './',
    control: '#home-faq-seats h3 > button',
    attribute: 'aria-expanded',
    value: 'false',
  });
});
