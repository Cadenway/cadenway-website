import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, type Route, test } from '@playwright/test';

import {
  answerNoDesktopUpdate,
  DESKTOP_RELEASE_BASE,
  desktopManifest,
  expectInstallersToFit,
} from './desktop-feed';

// The French wording is read from the catalog that holds it, so no French text lives in the specs.
const catalog = JSON.parse(
  readFileSync(resolve(__dirname, '../../src/locale/messages.fr.json'), 'utf8'),
) as { translations: Record<string, string> };
const fr = (id: string): string => catalog.translations[id] ?? `missing ${id}`;

const BASE = DESKTOP_RELEASE_BASE;

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the French Download section is prerendered with its copy', async ({ page }) => {
    await page.goto('./');
    const section = page.locator('section#download');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      fr('home.download.heading'),
    );
    await expect(section).toContainText(fr('home.download.lede'));
    await expect(section).toContainText(fr('home.download.linux.detail'));
    await expect(section).toContainText(fr('home.download.beta'));
    await expect(
      section.getByRole('link', { name: fr('home.download.windows.download') }),
    ).toHaveAttribute('href', 'https://github.com/Cadenway/cadenway-desktop/releases/latest');
    await expect(section.locator('[data-download-version]')).toContainText(
      fr('home.download.fallback'),
    );
  });
});

test('the French section names the offered version', async ({ page }) => {
  await page.route('**/desktop/update.json', (route: Route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(desktopManifest()),
    }),
  );
  await page.goto('./');
  const section = page.locator('section#download');
  await section.scrollIntoViewIfNeeded();

  const version = section.locator('[data-download-version]');
  await expect(version).toContainText(
    fr('home.download.version').replace('{$INTERPOLATION}', '1.2.0'),
  );
  await expect(version).toContainText(fr('home.download.notes'));
  await expect(version).toContainText(fr('home.download.checksums'));
  await expect(section.locator('a[data-installer="linux-x86_64-rpm"]')).toHaveAttribute(
    'href',
    `${BASE}cadenway-desktop-production-1.2.0-linux-x86_64.rpm`,
  );
});

// The French texts are longer than the English ones: both must fill the same number of lines.
test('the French installers take the place kept for them', async ({ page }) => {
  await answerNoDesktopUpdate(page);
  await expectInstallersToFit(page);
});
