import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { BrowserEnvironment } from '@core/browser';
import { afterEach, describe, expect, it } from 'vitest';

import { HomeDownloadLinks } from './download-links.component';

/**
 * Constant FEED
 *
 * @description
 * Feed address of the local stack, the page's default.
 *
 * @type {string}
 */
const FEED: string = 'http://updates.cadenway.localhost/desktop/update.json';

/**
 * Constant BASE
 *
 * @description
 * Download prefix of version 1.2.0.
 *
 * @type {string}
 */
const BASE: string = 'https://github.com/Cadenway/cadenway-desktop/releases/download/v1.2.0/';

/**
 * Constant LATEST
 *
 * @description
 * The latest release page on GitHub.
 *
 * @type {string}
 */
const LATEST: string = 'https://github.com/Cadenway/cadenway-desktop/releases/latest';

/**
 * Constant MANIFEST
 *
 * @description
 * A production manifest of version 1.2.0.
 *
 * @type {Readonly<Record<string, unknown>>}
 */
const MANIFEST: Readonly<Record<string, unknown>> = {
  version: '1.2.0',
  platforms: {
    'darwin-aarch64': {
      signature: 'c2ln',
      url: `${BASE}cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz`,
    },
    'darwin-x86_64': {
      signature: 'c2ln',
      url: `${BASE}cadenway-desktop-production-1.2.0-macos-x86_64.app.tar.gz`,
    },
    'windows-x86_64': {
      signature: 'c2ln',
      url: `${BASE}cadenway-desktop-production-1.2.0-windows-x86_64-setup.exe`,
    },
    'linux-x86_64': {
      signature: 'c2ln',
      url: `${BASE}cadenway-desktop-production-1.2.0-linux-x86_64.AppImage`,
    },
  },
};

/**
 * Interface FakeNavigator
 *
 * @description
 * The navigator members the section reads.
 */
interface FakeNavigator {
  // #region Properties
  /**
   * Property userAgent
   *
   * @description
   * The user agent string.
   *
   * @type {string}
   * @readonly
   */
  readonly userAgent: string;

  /**
   * Property maxTouchPoints
   *
   * @description
   * Touch points.
   *
   * @type {number}
   * @readonly
   */
  readonly maxTouchPoints: number;

  /**
   * Property userAgentData
   *
   * @description
   * Client hints, when given.
   *
   * @type {{ platform: string; getHighEntropyValues?: () => Promise<{ architecture?: string }> } | undefined}
   * @readonly
   */
  readonly userAgentData?: {
    platform: string;
    getHighEntropyValues?: () => Promise<{ architecture?: string }>;
  };
  // #endregion
}

/**
 * Function linksFor
 *
 * @description
 * Renders the links in a browser whose navigator is given, or as the prerender does.
 *
 * @param {FakeNavigator | null} navigator - The browser's navigator, or null for prerender.
 * @returns {Promise<ComponentFixture<HomeDownloadLinks>>} The rendered fixture.
 */
async function linksFor(
  navigator: FakeNavigator | null,
): Promise<ComponentFixture<HomeDownloadLinks>> {
  TestBed.configureTestingModule({
    providers: [
      { provide: PLATFORM_ID, useValue: navigator === null ? 'server' : 'browser' },
      {
        provide: BrowserEnvironment,
        useValue: {
          isBrowser: navigator !== null,
          window: navigator === null ? null : { navigator },
        },
      },
      provideHttpClient(),
      provideHttpClientTesting(),
    ],
  });
  const fixture: ComponentFixture<HomeDownloadLinks> = TestBed.createComponent(HomeDownloadLinks);
  await settle(fixture);
  return fixture;
}

/**
 * Function settle
 *
 * @description
 * Lets pending promises (the feed's answer, the client hints) resolve, then renders the result.
 *
 * @param {ComponentFixture<HomeDownloadLinks>} fixture - The fixture.
 * @returns {Promise<void>} Resolves once rendered.
 */
async function settle(fixture: ComponentFixture<HomeDownloadLinks>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise<void>((resolve: () => void) => {
    setTimeout(resolve, 0);
  });
  fixture.detectChanges();
}

/**
 * Interface ShownLink
 *
 * @description
 * A download button as the page shows it.
 */
interface ShownLink {
  // #region Properties
  /**
   * Property href
   *
   * @description
   * Its address.
   *
   * @type {string | null}
   * @readonly
   */
  readonly href: string | null;

  /**
   * Property name
   *
   * @description
   * Its accessible name.
   *
   * @type {string | null}
   * @readonly
   */
  readonly name: string | null;

  /**
   * Property solid
   *
   * @description
   * Whether it is drawn as the suggested (default variant) button.
   *
   * @type {boolean}
   * @readonly
   */
  readonly solid: boolean;
  // #endregion
}

/**
 * Function links
 *
 * @description
 * The download buttons, by installer.
 *
 * @param {ComponentFixture<HomeDownloadLinks>} fixture - The rendered fixture.
 * @returns {Partial<Record<string, ShownLink>>} Each button as shown.
 */
function links(fixture: ComponentFixture<HomeDownloadLinks>): Partial<Record<string, ShownLink>> {
  const host: HTMLElement = fixture.nativeElement as HTMLElement;
  return Object.fromEntries(
    Array.from(
      host.querySelectorAll<HTMLAnchorElement>('a[data-installer]'),
      (link: HTMLAnchorElement): [string, ShownLink] => [
        link.dataset['installer'] ?? '',
        {
          href: link.getAttribute('href'),
          name: link.getAttribute('aria-label'),
          solid: link.getAttribute('data-variant') === 'default',
        },
      ],
    ),
  );
}

/**
 * Function solidInstallers
 *
 * @description
 * Installers drawn as suggested buttons, in page order.
 *
 * @param {ComponentFixture<HomeDownloadLinks>} fixture - The rendered fixture.
 * @returns {string[]} Their keys.
 */
function solidInstallers(fixture: ComponentFixture<HomeDownloadLinks>): string[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>(
      'a[data-installer][data-variant="default"]',
    ),
    (link: HTMLAnchorElement): string => link.dataset['installer'] ?? '',
  );
}

/**
 * Function versionLine
 *
 * @description
 * Text of the version line, spaces collapsed.
 *
 * @param {ComponentFixture<HomeDownloadLinks>} fixture - The rendered fixture.
 * @returns {string} The text.
 */
function versionLine(fixture: ComponentFixture<HomeDownloadLinks>): string {
  return (
    (fixture.nativeElement as HTMLElement)
      .querySelector('[data-download-version]')
      ?.textContent.replace(/\s+/gu, ' ')
      .trim() ?? ''
  );
}

/**
 * Constant MAC
 *
 * @description
 * Safari on a Mac: no client hints.
 *
 * @type {FakeNavigator}
 */
const MAC: FakeNavigator = {
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  maxTouchPoints: 0,
};

describe('HomeDownloadLinks', () => {
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    TestBed.resetTestingModule();
  });

  it('prerenders every button towards the latest release, without reading the feed', async () => {
    const fixture: ComponentFixture<HomeDownloadLinks> = await linksFor(null);
    TestBed.inject(HttpTestingController).expectNone(FEED);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(
      Array.from(host.querySelectorAll('h3'), (heading) => heading.textContent.trim()),
    ).toEqual(['macOS', 'Windows', 'Linux']);
    expect(host.querySelector('[data-current]')).toBeNull();
    expect(links(fixture)).toEqual({
      'macos-aarch64-dmg': {
        href: LATEST,
        name: 'Mac with Apple silicon, macOS disk image (.dmg), from the latest release on GitHub',
        solid: true,
      },
      'macos-x86_64-dmg': {
        href: LATEST,
        name: 'Intel Mac, macOS disk image (.dmg), from the latest release on GitHub',
        solid: false,
      },
      'windows-x86_64-exe': {
        href: LATEST,
        name: 'Download for Windows, installer (.exe), from the latest release on GitHub',
        solid: true,
      },
      'windows-x86_64-msi': {
        href: LATEST,
        name: '.msi, Windows Installer package for managed deployments, without automatic updates, from the latest release on GitHub',
        solid: false,
      },
      'linux-x86_64-appimage': {
        href: LATEST,
        name: 'AppImage, Linux application for most distributions, automatic updates, from the latest release on GitHub',
        solid: false,
      },
      'linux-x86_64-deb': {
        href: LATEST,
        name: '.deb, Linux package for Debian and Ubuntu, from the latest release on GitHub',
        solid: false,
      },
      'linux-x86_64-rpm': {
        href: LATEST,
        name: '.rpm, Linux package for Fedora and openSUSE, from the latest release on GitHub',
        solid: false,
      },
    });
    expect(versionLine(fixture)).toBe(
      'The buttons open the latest release on GitHub. · All versions',
    );
    expect(host.querySelector('[data-download-version] a')?.getAttribute('href')).toBe(
      'https://github.com/Cadenway/cadenway-desktop/releases',
    );
    expect(host.querySelector('.site-reveal')).not.toBeNull();
  });

  it('is busy while the feed is read, then links each installer of the offered version', async () => {
    const fixture: ComponentFixture<HomeDownloadLinks> = await linksFor(MAC);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const grid: Element | null = host.querySelector('[data-download-cards]');

    expect(grid?.getAttribute('aria-busy')).toBe('true');
    expect(versionLine(fixture)).toBe('Looking for the latest version…');
    TestBed.inject(HttpTestingController).expectOne(FEED).flush(MANIFEST);
    await settle(fixture);

    expect(grid?.hasAttribute('aria-busy')).toBe(false);
    const ready: Partial<Record<string, ShownLink>> = links(fixture);
    expect(ready['macos-aarch64-dmg']).toEqual({
      href: `${BASE}cadenway-desktop-production-1.2.0-macos-aarch64.dmg`,
      name: 'Mac with Apple silicon, macOS disk image (.dmg), version 1.2.0',
      solid: true,
    });
    expect(ready['windows-x86_64-msi']?.href).toBe(
      `${BASE}cadenway-desktop-production-1.2.0-windows-x86_64.msi`,
    );
    expect(ready['linux-x86_64-rpm']?.href).toBe(
      `${BASE}cadenway-desktop-production-1.2.0-linux-x86_64.rpm`,
    );
    expect(versionLine(fixture)).toBe('Version 1.2.0 · Release notes · SHA-256 checksums');
    expect(
      Array.from(host.querySelectorAll('[data-download-version] a'), (link) =>
        link.getAttribute('href'),
      ),
    ).toEqual([
      'https://github.com/Cadenway/cadenway-desktop/releases/tag/v1.2.0',
      `${BASE}SHA256SUMS`,
    ]);
  });

  it('keeps the latest release links when the feed cannot be read', async () => {
    const fixture: ComponentFixture<HomeDownloadLinks> = await linksFor(MAC);
    TestBed.inject(HttpTestingController).expectOne(FEED).error(new ProgressEvent('error'));
    await settle(fixture);

    expect(links(fixture)['windows-x86_64-exe']?.href).toBe(LATEST);
    expect(versionLine(fixture)).toBe(
      'The buttons open the latest release on GitHub. · All versions',
    );
    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('[data-download-cards]')
        ?.hasAttribute('aria-busy'),
    ).toBe(false);
  });

  it('marks a Mac and suggests the Apple silicon image when the browser does not tell the processor', async () => {
    const fixture: ComponentFixture<HomeDownloadLinks> = await linksFor(MAC);
    TestBed.inject(HttpTestingController)
      .expectOne(FEED)
      .flush(null, { status: 204, statusText: 'No Content' });
    await settle(fixture);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('[data-current]')?.getAttribute('data-system')).toBe('macos');
    expect(host.querySelector('[data-current]')?.textContent).toContain('Your system');
    expect(solidInstallers(fixture)).toEqual(['macos-aarch64-dmg']);
  });

  it('suggests the Intel image when the browser tells an Intel Mac', async () => {
    const fixture: ComponentFixture<HomeDownloadLinks> = await linksFor({
      ...MAC,
      userAgentData: {
        platform: 'macOS',
        getHighEntropyValues: () => Promise.resolve({ architecture: 'x86' }),
      },
    });
    TestBed.inject(HttpTestingController).expectOne(FEED).flush(MANIFEST);
    await settle(fixture);

    expect(solidInstallers(fixture)).toEqual(['macos-x86_64-dmg']);
  });

  it('suggests the AppImage on Linux and only marks that card', async () => {
    const fixture: ComponentFixture<HomeDownloadLinks> = await linksFor({
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0',
      maxTouchPoints: 0,
    });
    TestBed.inject(HttpTestingController).expectOne(FEED).flush(MANIFEST);
    await settle(fixture);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(
      Array.from(host.querySelectorAll('[data-current]'), (card) =>
        card.getAttribute('data-system'),
      ),
    ).toEqual(['linux']);
    expect(solidInstallers(fixture)).toEqual(['linux-x86_64-appimage']);
  });

  it('marks no card on a phone and keeps the default suggestions', async () => {
    const fixture: ComponentFixture<HomeDownloadLinks> = await linksFor({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      maxTouchPoints: 5,
    });
    TestBed.inject(HttpTestingController).expectOne(FEED).flush(MANIFEST);
    await settle(fixture);

    expect((fixture.nativeElement as HTMLElement).querySelector('[data-current]')).toBeNull();
    expect(solidInstallers(fixture)).toEqual(['macos-aarch64-dmg', 'windows-x86_64-exe']);
  });
});
