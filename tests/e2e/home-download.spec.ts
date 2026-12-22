import { expect, type Page, type Route, test } from '@playwright/test';

import {
  answerNoDesktopUpdate,
  DESKTOP_RELEASE_BASE,
  desktopManifest,
  expectInstallersToFit,
} from './desktop-feed';

const LATEST = 'https://github.com/Cadenway/cadenway-desktop/releases/latest';
const BASE = DESKTOP_RELEASE_BASE;

/**
 * Function stubFeed
 *
 * @description
 * Answers the update feed's requests, whatever its origin, with a body and the CORS header the
 * feed must send, after the given gate resolves; every request is recorded.
 *
 * @param {Page} page - The Playwright page, before it navigates.
 * @param {{ status?: number; body?: unknown; gate?: Promise<void> }} answer - Status (200 by
 *   default), JSON body, and a promise the answer waits for.
 * @returns {Promise<string[]>} The addresses requested, filled as requests arrive.
 */
async function stubFeed(
  page: Page,
  answer: { status?: number; body?: unknown; gate?: Promise<void> },
): Promise<string[]> {
  const requested: string[] = [];
  await page.route('**/desktop/update.json', async (route: Route): Promise<void> => {
    requested.push(route.request().url());
    await answer.gate;
    await route.fulfill({
      status: answer.status ?? 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: answer.body === undefined ? '' : JSON.stringify(answer.body),
    });
  });
  return requested;
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered Download section links every installer to the latest release', async ({
    page,
  }) => {
    await page.goto('./');
    const section = page.locator('section#download');

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'Cadenway on your computer.',
    );
    await expect(section).toContainText('Your workspace in its own window');
    await expect(section.getByRole('heading', { level: 3 })).toHaveText([
      'System notifications',
      'Unread badge',
      'Global shortcut',
      'macOS',
      'Windows',
      'Linux',
    ]);
    const links = section.locator('a[data-installer]');
    await expect(links).toHaveCount(7);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', LATEST);
    }
    await expect(
      section.getByRole('link', {
        name: 'Intel Mac, macOS disk image (.dmg), from the latest release on GitHub',
      }),
    ).toBeVisible();
    await expect(section.locator('[data-download-version]')).toContainText(
      'The buttons open the latest release on GitHub.',
    );
  });
});

test('once in view, the section links the installers of the version the feed offers', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || /NG0\d{3}/u.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const origins = new Set<string>();
  page.on('request', (request) => {
    origins.add(new URL(request.url()).origin);
  });
  const requested = await stubFeed(page, { body: desktopManifest() });

  await page.goto('./');
  await page.waitForLoadState('networkidle');
  expect(requested, 'the feed is not read before the section is in view').toEqual([]);
  const section = page.locator('section#download');
  await section.scrollIntoViewIfNeeded();

  const windows = section.getByRole('link', {
    name: 'Download for Windows, installer (.exe), version 1.2.0',
  });
  await expect(windows).toHaveAttribute(
    'href',
    `${BASE}cadenway-desktop-production-1.2.0-windows-x86_64-setup.exe`,
  );
  await expect(section.locator('a[data-installer="linux-x86_64-deb"]')).toHaveAttribute(
    'href',
    `${BASE}cadenway-desktop-production-1.2.0-linux-x86_64.deb`,
  );
  await expect(section.locator('a[data-installer="macos-x86_64-dmg"]')).toHaveAttribute(
    'href',
    `${BASE}cadenway-desktop-production-1.2.0-macos-x86_64.dmg`,
  );
  const version = section.locator('[data-download-version]');
  await expect(version).toContainText('Version 1.2.0');
  await expect(version.getByRole('link', { name: 'Release notes' })).toHaveAttribute(
    'href',
    'https://github.com/Cadenway/cadenway-desktop/releases/tag/v1.2.0',
  );
  await expect(version.getByRole('link', { name: 'SHA-256 checksums' })).toHaveAttribute(
    'href',
    `${BASE}SHA256SUMS`,
  );
  expect(requested).toHaveLength(1);
  expect(new URL(requested[0] ?? '').pathname).toBe('/desktop/update.json');
  const site = new URL(page.url()).origin;
  expect(
    [...origins].filter((origin) => origin !== site),
    'the feed is the only request to another origin',
  ).toEqual([new URL(requested[0] ?? '').origin]);
  expect(errors).toEqual([]);
});

test('a feed without a valid manifest keeps the latest release links, without moving the layout', async ({
  page,
}) => {
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = await stubFeed(page, { body: { version: 'latest', platforms: {} }, gate });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const section = page.locator('section#download');
  await section.scrollIntoViewIfNeeded();
  await expect.poll(() => requested.length, 'the section in view reads the feed').toBe(1);

  const cards = section.locator('[data-download-cards]');
  await expect(cards).toHaveAttribute('aria-busy', 'true');
  await expect(section.locator('[data-download-version]')).toHaveText(
    'Looking for the latest version…',
  );
  const loading = await section.boundingBox();
  release();

  await expect(cards).not.toHaveAttribute('aria-busy', 'true');
  await expect(section.locator('[data-download-version]')).toContainText(
    'The buttons open the latest release on GitHub.',
  );
  await expect(section.locator('a[data-installer="windows-x86_64-msi"]')).toHaveAttribute(
    'href',
    LATEST,
  );
  expect((await section.boundingBox())?.height).toBe(loading?.height);
});

test('an unreachable feed keeps the latest release links', async ({ page }) => {
  await page.route('**/desktop/update.json', (route: Route) => route.abort('connectionrefused'));
  await page.goto('./');
  const section = page.locator('section#download');
  await section.scrollIntoViewIfNeeded();

  await expect(section.locator('[data-download-version]')).toContainText(
    'The buttons open the latest release on GitHub.',
  );
  await expect(section.locator('a[data-installer="macos-aarch64-dmg"]')).toHaveAttribute(
    'href',
    LATEST,
  );
});

test('a complete staging manifest on a production page keeps the latest release links', async ({
  page,
}) => {
  const requested = await stubFeed(page, { body: desktopManifest('staging') });
  await page.goto('./');
  await expect(page.locator('meta[name="cw-desktop-environment"]')).toHaveAttribute(
    'content',
    'production',
  );
  const section = page.locator('section#download');
  await section.scrollIntoViewIfNeeded();
  await expect.poll(() => requested.length, 'the section in view reads the feed').toBe(1);

  await expect(section.locator('[data-download-version]')).toContainText(
    'The buttons open the latest release on GitHub.',
  );
  const links = section.locator('a[data-installer]');
  await expect(links).toHaveCount(7);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute('href', LATEST);
  }
});

test('back on the home page through the router, the feed is read only once the section is in view', async ({
  page,
}) => {
  const requested = await stubFeed(page, { body: desktopManifest() });
  await page.goto('./help');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => {
    (window as unknown as { sameDocument?: boolean }).sameDocument = true;
  });

  await page.getByRole('banner').getByRole('link', { name: 'Cadenway, home' }).click();
  await expect(page.locator('section#download')).toBeAttached();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 1_000)));
  expect(
    await page.evaluate(() => (window as unknown as { sameDocument?: boolean }).sameDocument),
    'the router rendered the home page in the same document',
  ).toBe(true);
  expect(requested, 'the feed is not read on idle, before the section is in view').toEqual([]);
  await expect(page.locator('section#download a[data-installer]')).toHaveCount(0);

  const section = page.locator('section#download');
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator('a[data-installer="windows-x86_64-exe"]')).toHaveAttribute(
    'href',
    `${BASE}cadenway-desktop-production-1.2.0-windows-x86_64-setup.exe`,
  );
  expect(requested).toHaveLength(1);
});

test('the installers take the place kept for them', async ({ page }) => {
  await answerNoDesktopUpdate(page);
  await expectInstallersToFit(page);
});
