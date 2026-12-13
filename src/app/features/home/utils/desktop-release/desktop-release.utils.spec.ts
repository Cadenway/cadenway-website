import { describe, expect, it } from 'vitest';

import {
  DESKTOP_INSTALLERS,
  DESKTOP_LATEST_RELEASE_URL,
  desktopRelease,
  installerAssetName,
  isDesktopEnvironment,
  type DesktopInstaller,
  type DesktopRelease,
} from './desktop-release.utils';

/**
 * Constant BASE
 *
 * @description
 * Download prefix of the release the sample manifest offers.
 *
 * @type {string}
 */
const BASE: string = 'https://github.com/Cadenway/cadenway-desktop/releases/download/v1.2.0/';

/**
 * Function manifest
 *
 * @description
 * A manifest as the release workflow writes it (`update-<environment>.json`), with overrides.
 *
 * @param {Record<string, unknown>} overrides - Top-level fields to replace.
 * @param {string} environment - Environment of the packages.
 * @returns {Record<string, unknown>} The manifest.
 */
function manifest(
  overrides: Record<string, unknown> = {},
  environment: string = 'production',
): Record<string, unknown> {
  const name: (asset: string) => string = (asset: string): string =>
    `${BASE}cadenway-desktop-${environment}-1.2.0-${asset}`;
  return {
    version: '1.2.0',
    pub_date: '2026-12-01T10:00:00Z',
    platforms: {
      'darwin-aarch64': { signature: 'c2ln', url: name('macos-aarch64.app.tar.gz') },
      'darwin-x86_64': { signature: 'c2ln', url: name('macos-x86_64.app.tar.gz') },
      'windows-x86_64': { signature: 'c2ln', url: name('windows-x86_64-setup.exe') },
      'linux-x86_64': { signature: 'c2ln', url: name('linux-x86_64.AppImage') },
    },
    ...overrides,
  };
}

/**
 * Function withPlatform
 *
 * @description
 * The sample manifest with one platform entry replaced.
 *
 * @param {string} platform - Key of the entry.
 * @param {unknown} entry - The new entry.
 * @returns {Record<string, unknown>} The manifest.
 */
function withPlatform(platform: string, entry: unknown): Record<string, unknown> {
  const base: Record<string, unknown> = manifest();
  return {
    ...base,
    platforms: { ...(base['platforms'] as Record<string, unknown>), [platform]: entry },
  };
}

describe('installerAssetName', () => {
  it('names every installer as the desktop release does', () => {
    expect(
      DESKTOP_INSTALLERS.map((installer: DesktopInstaller) =>
        installerAssetName('production', '1.2.0', installer),
      ),
    ).toEqual([
      'cadenway-desktop-production-1.2.0-macos-aarch64.dmg',
      'cadenway-desktop-production-1.2.0-macos-x86_64.dmg',
      'cadenway-desktop-production-1.2.0-windows-x86_64-setup.exe',
      'cadenway-desktop-production-1.2.0-windows-x86_64.msi',
      'cadenway-desktop-production-1.2.0-linux-x86_64.AppImage',
      'cadenway-desktop-production-1.2.0-linux-x86_64.deb',
      'cadenway-desktop-production-1.2.0-linux-x86_64.rpm',
    ]);
  });
});

describe('isDesktopEnvironment', () => {
  it.each([
    ['staging', true],
    ['production', true],
    ['prod', false],
    ['local', false],
    ['Production', false],
    ['', false],
  ])('tells whether %s names a desktop environment', (value: string, expected: boolean) => {
    expect(isDesktopEnvironment(value)).toBe(expected);
  });
});

describe('desktopRelease', () => {
  it('builds the installer addresses of the offered version from the release names', () => {
    const release: DesktopRelease | null = desktopRelease(
      manifest({ notes: 'Fixes.' }),
      'production',
    );

    expect(release?.version).toBe('1.2.0');
    expect(release?.environment).toBe('production');
    expect(Object.fromEntries(release?.installers ?? [])).toEqual({
      'macos-aarch64-dmg': `${BASE}cadenway-desktop-production-1.2.0-macos-aarch64.dmg`,
      'macos-x86_64-dmg': `${BASE}cadenway-desktop-production-1.2.0-macos-x86_64.dmg`,
      'windows-x86_64-exe': `${BASE}cadenway-desktop-production-1.2.0-windows-x86_64-setup.exe`,
      'windows-x86_64-msi': `${BASE}cadenway-desktop-production-1.2.0-windows-x86_64.msi`,
      'linux-x86_64-appimage': `${BASE}cadenway-desktop-production-1.2.0-linux-x86_64.AppImage`,
      'linux-x86_64-deb': `${BASE}cadenway-desktop-production-1.2.0-linux-x86_64.deb`,
      'linux-x86_64-rpm': `${BASE}cadenway-desktop-production-1.2.0-linux-x86_64.rpm`,
    });
    expect(release?.notesUrl).toBe(
      'https://github.com/Cadenway/cadenway-desktop/releases/tag/v1.2.0',
    );
    expect(release?.checksumsUrl).toBe(`${BASE}SHA256SUMS`);
  });

  it('offers the staging installers of a staging feed on a staging page', () => {
    const release: DesktopRelease | null = desktopRelease(manifest({}, 'staging'), 'staging');

    expect(release?.environment).toBe('staging');
    expect(release?.installers.get('windows-x86_64-msi')).toBe(
      `${BASE}cadenway-desktop-staging-1.2.0-windows-x86_64.msi`,
    );
  });

  it('refuses a complete staging manifest served to a production page', () => {
    expect(desktopRelease(manifest({}, 'staging'), 'production')).toBeNull();
  });

  it('refuses a complete production manifest served to a staging page', () => {
    expect(desktopRelease(manifest(), 'staging')).toBeNull();
  });

  it.each(['darwin-aarch64', 'darwin-x86_64', 'windows-x86_64', 'linux-x86_64'])(
    'refuses a manifest without the %s package',
    (platform: string) => {
      const platforms: Record<string, unknown> = Object.fromEntries(
        Object.entries(manifest()['platforms'] as Record<string, unknown>).filter(
          ([key]: [string, unknown]): boolean => key !== platform,
        ),
      );

      expect(desktopRelease(manifest({ platforms }), 'production')).toBeNull();
    },
  );

  it('refuses a manifest of platforms it does not know only', () => {
    expect(
      desktopRelease(
        manifest({
          platforms: {
            'linux-aarch64': {
              signature: 'c2ln',
              url: `${BASE}cadenway-desktop-production-1.2.0-linux-aarch64.AppImage`,
            },
            'windows-aarch64': {
              signature: 'c2ln',
              url: `${BASE}cadenway-desktop-production-1.2.0-windows-aarch64-setup.exe`,
            },
          },
        }),
        'production',
      ),
    ).toBeNull();
  });

  it('ignores an extra platform whose package belongs to the release', () => {
    const release: DesktopRelease | null = desktopRelease(
      withPlatform('linux-aarch64', {
        signature: 'c2ln',
        url: `${BASE}cadenway-desktop-production-1.2.0-linux-aarch64.AppImage`,
      }),
      'production',
    );

    expect(release?.installers).toEqual(desktopRelease(manifest(), 'production')?.installers);
  });

  it.each([
    ['without a package name', `${BASE}cadenway-desktop-production-1.2.0-`],
    ['of another environment', `${BASE}cadenway-desktop-staging-1.2.0-linux-aarch64.AppImage`],
    [
      'on another host',
      'https://example.com/Cadenway/cadenway-desktop/releases/download/v1.2.0/cadenway-desktop-production-1.2.0-linux-aarch64.AppImage',
    ],
    [
      'over plain http',
      `${BASE.replace('https:', 'http:')}cadenway-desktop-production-1.2.0-linux-aarch64.AppImage`,
    ],
    ['of another name', `${BASE}installer.exe`],
  ])('refuses the manifest for an extra platform %s', (_case: string, url: string) => {
    expect(
      desktopRelease(withPlatform('linux-aarch64', { signature: 'c2ln', url }), 'production'),
    ).toBeNull();
  });

  it.each([
    ['null', null],
    ['an array', [manifest()]],
    ['a string', '1.2.0'],
    ['no version', manifest({ version: undefined })],
    ['a numeric version', manifest({ version: 1 })],
    ['a prerelease', manifest({ version: '1.2.0-rc.1' })],
    ['a v prefix', manifest({ version: 'v1.2.0' })],
    ['a leading zero', manifest({ version: '01.2.0' })],
    ['two parts', manifest({ version: '1.2' })],
    ['notes that are not text', manifest({ notes: 3 })],
    ['a date that is not text', manifest({ pub_date: 3 })],
    ['no platforms', manifest({ platforms: undefined })],
    ['platforms as an array', manifest({ platforms: [] })],
    ['an empty platforms object', manifest({ platforms: {} })],
  ])('refuses a manifest with %s', (_case: string, value: unknown) => {
    expect(desktopRelease(value, 'production')).toBeNull();
  });

  it.each([
    ['an entry that is not an object', 'https://example.com'],
    ['no signature', { url: `${BASE}cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz` }],
    [
      'an empty signature',
      { signature: ' ', url: `${BASE}cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz` },
    ],
    ['no url', { signature: 'c2ln' }],
    [
      'plain http',
      {
        signature: 'c2ln',
        url: `${BASE.replace('https:', 'http:')}cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz`,
      },
    ],
    [
      'another host',
      {
        signature: 'c2ln',
        url: 'https://example.com/Cadenway/cadenway-desktop/releases/download/v1.2.0/cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz',
      },
    ],
    [
      'another repository',
      {
        signature: 'c2ln',
        url: 'https://github.com/Other/cadenway-desktop/releases/download/v1.2.0/cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz',
      },
    ],
    [
      'another version',
      {
        signature: 'c2ln',
        url: 'https://github.com/Cadenway/cadenway-desktop/releases/download/v1.1.0/cadenway-desktop-production-1.1.0-macos-aarch64.app.tar.gz',
      },
    ],
    [
      'a path below the release',
      {
        signature: 'c2ln',
        url: `${BASE}x/cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz`,
      },
    ],
    [
      'a dot segment',
      {
        signature: 'c2ln',
        url: `${BASE}../v9.9.9/cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz`,
      },
    ],
    [
      'a query',
      {
        signature: 'c2ln',
        url: `${BASE}cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz?x=1`,
      },
    ],
    [
      'a fragment',
      {
        signature: 'c2ln',
        url: `${BASE}cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz#x`,
      },
    ],
    [
      'credentials',
      {
        signature: 'c2ln',
        url: 'https://user@github.com/Cadenway/cadenway-desktop/releases/download/v1.2.0/cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz',
      },
    ],
    [
      'another package for the platform',
      { signature: 'c2ln', url: `${BASE}cadenway-desktop-production-1.2.0-macos-aarch64.dmg` },
    ],
    [
      'an unknown environment',
      {
        signature: 'c2ln',
        url: `${BASE}cadenway-desktop-preview-1.2.0-macos-aarch64.app.tar.gz`,
      },
    ],
    [
      'another environment than the page expects',
      {
        signature: 'c2ln',
        url: `${BASE}cadenway-desktop-staging-1.2.0-macos-aarch64.app.tar.gz`,
      },
    ],
    ['the bare release prefix', { signature: 'c2ln', url: BASE }],
  ])('refuses a darwin-aarch64 entry with %s', (_case: string, entry: unknown) => {
    expect(desktopRelease(withPlatform('darwin-aarch64', entry), 'production')).toBeNull();
  });

  it('falls back to the latest release page on GitHub', () => {
    expect(DESKTOP_LATEST_RELEASE_URL).toBe(
      'https://github.com/Cadenway/cadenway-desktop/releases/latest',
    );
  });
});
