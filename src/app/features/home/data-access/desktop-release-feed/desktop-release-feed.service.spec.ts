import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  type TestRequest,
} from '@angular/common/http/testing';
import { DOCUMENT, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { DesktopRelease } from '../../utils/desktop-release/desktop-release.utils';
import {
  DESKTOP_FEED_DEADLINE_MS,
  DesktopReleaseFeed,
  UPDATES_ORIGIN_DEFAULT,
} from './desktop-release-feed.service';

/**
 * Constant FEED
 *
 * @description
 * The feed address of a production page.
 *
 * @type {string}
 */
const FEED: string = 'https://updates.cadenway.com/desktop/update.json';

/**
 * Function manifestOf
 *
 * @description
 * A manifest of version 1.2.0 as the release workflow writes it for an environment.
 *
 * @param {string} environment - Environment of the packages.
 * @returns {Readonly<Record<string, unknown>>} The manifest.
 */
function manifestOf(environment: string): Readonly<Record<string, unknown>> {
  const entry: (asset: string) => Readonly<Record<string, string>> = (
    asset: string,
  ): Readonly<Record<string, string>> => ({
    signature: 'c2ln',
    url: `https://github.com/Cadenway/cadenway-desktop/releases/download/v1.2.0/cadenway-desktop-${environment}-1.2.0-${asset}`,
  });
  return {
    version: '1.2.0',
    pub_date: '2026-12-01T10:00:00Z',
    platforms: {
      'darwin-aarch64': entry('macos-aarch64.app.tar.gz'),
      'darwin-x86_64': entry('macos-x86_64.app.tar.gz'),
      'windows-x86_64': entry('windows-x86_64-setup.exe'),
      'linux-x86_64': entry('linux-x86_64.AppImage'),
    },
  };
}

/**
 * Constant MANIFEST
 *
 * @description
 * A production manifest of version 1.2.0.
 *
 * @type {Readonly<Record<string, unknown>>}
 */
const MANIFEST: Readonly<Record<string, unknown>> = manifestOf('production');

/**
 * Function feedFor
 *
 * @description
 * Configures the feed reader on a page that declares a feed origin and, optionally, the
 * environment of its desktop builds.
 *
 * @param {string | null} origin - Content of the `cw-updates-origin` tag, or null for no tag.
 * @param {string} platform - `browser`, or `server` for prerender.
 * @param {string | null} environment - Content of the `cw-desktop-environment` tag, or null for
 *   no tag.
 * @returns {DesktopReleaseFeed} The reader.
 */
function feedFor(
  origin: string | null,
  platform: string = 'browser',
  environment: string | null = null,
): DesktopReleaseFeed {
  const page: Document = document.implementation.createHTMLDocument('');
  for (const [name, content] of [
    ['cw-updates-origin', origin],
    ['cw-desktop-environment', environment],
  ] as const) {
    if (content === null) continue;
    const tag: HTMLMetaElement = page.createElement('meta');
    tag.name = name;
    tag.content = content;
    page.head.appendChild(tag);
  }
  TestBed.configureTestingModule({
    providers: [
      { provide: DOCUMENT, useValue: page },
      { provide: PLATFORM_ID, useValue: platform },
      provideHttpClient(),
      provideHttpClientTesting(),
    ],
  });
  return TestBed.inject(DesktopReleaseFeed);
}

describe('DesktopReleaseFeed', () => {
  afterEach(() => {
    vi.useRealTimers();
    TestBed.inject(HttpTestingController).verify();
    TestBed.resetTestingModule();
  });

  it.each([
    ['https://updates.cadenway.com', FEED],
    ['https://updates.cadenway.com/', FEED],
    [
      'http://updates.cadenway.localhost:8080',
      'http://updates.cadenway.localhost:8080/desktop/update.json',
    ],
    [null, `${UPDATES_ORIGIN_DEFAULT}/desktop/update.json`],
    ['', `${UPDATES_ORIGIN_DEFAULT}/desktop/update.json`],
    ['javascript:alert(1)', `${UPDATES_ORIGIN_DEFAULT}/desktop/update.json`],
    ['https://user:secret@updates.cadenway.com', `${UPDATES_ORIGIN_DEFAULT}/desktop/update.json`],
    ['https://updates.cadenway.com/other', `${UPDATES_ORIGIN_DEFAULT}/desktop/update.json`],
    ['https://updates.cadenway.com/?x=1', `${UPDATES_ORIGIN_DEFAULT}/desktop/update.json`],
  ])('reads the feed of the origin named %s', (origin: string | null, expected: string) => {
    expect(feedFor(origin).feedAddress()).toBe(expected);
  });

  it('reads and checks the manifest, without credentials', async () => {
    const pending: Promise<DesktopRelease | null> = feedFor(
      'https://updates.cadenway.com',
    ).latest();
    const request: TestRequest = TestBed.inject(HttpTestingController).expectOne(FEED);

    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(false);
    expect(request.request.headers.keys()).toEqual([]);
    request.flush(MANIFEST);

    const release: DesktopRelease | null = await pending;
    expect(release?.version).toBe('1.2.0');
    expect(release?.installers.get('macos-x86_64-dmg')).toBe(
      'https://github.com/Cadenway/cadenway-desktop/releases/download/v1.2.0/cadenway-desktop-production-1.2.0-macos-x86_64.dmg',
    );
  });

  it.each([
    ['no manifest (204)', null, { status: 204, statusText: 'No Content' }],
    ['an error status', 'missing', { status: 404, statusText: 'Not Found' }],
    ['a server error', 'down', { status: 503, statusText: 'Service Unavailable' }],
    [
      'an invalid manifest',
      { version: 'latest', platforms: {} },
      { status: 200, statusText: 'OK' },
    ],
  ])(
    'gives no release for %s',
    async (_case: string, body: unknown, init: { status: number; statusText: string }) => {
      const pending: Promise<DesktopRelease | null> = feedFor(
        'https://updates.cadenway.com',
      ).latest();
      TestBed.inject(HttpTestingController)
        .expectOne(FEED)
        .flush(body as string | object | null, init);

      expect(await pending).toBeNull();
    },
  );

  it.each([
    ['production', 'production', '1.2.0'],
    [null, 'production', '1.2.0'],
    ['prod', 'production', '1.2.0'],
    ['staging', 'staging', '1.2.0'],
    ['staging', 'production', undefined],
    ['production', 'staging', undefined],
    [null, 'staging', undefined],
  ])(
    'on a page whose environment is %s, reads a %s manifest as version %s',
    async (page: string | null, packages: string, version: string | undefined) => {
      const pending: Promise<DesktopRelease | null> = feedFor(
        'https://updates.cadenway.com',
        'browser',
        page,
      ).latest();
      TestBed.inject(HttpTestingController).expectOne(FEED).flush(manifestOf(packages));

      expect((await pending)?.version).toBe(version);
    },
  );

  it('gives no release when the request fails, as a CORS refusal or no network does', async () => {
    const pending: Promise<DesktopRelease | null> = feedFor(
      'https://updates.cadenway.com',
    ).latest();
    TestBed.inject(HttpTestingController).expectOne(FEED).error(new ProgressEvent('error'));

    expect(await pending).toBeNull();
  });

  it('gives up after the deadline and cancels the request', async () => {
    vi.useFakeTimers();
    const pending: Promise<DesktopRelease | null> = feedFor(
      'https://updates.cadenway.com',
    ).latest();
    const request: TestRequest = TestBed.inject(HttpTestingController).expectOne(FEED);

    await vi.advanceTimersByTimeAsync(DESKTOP_FEED_DEADLINE_MS);

    expect(await pending).toBeNull();
    expect(request.cancelled).toBe(true);
  });

  it('sends nothing during prerender', async () => {
    expect(await feedFor('https://updates.cadenway.com', 'server').latest()).toBeNull();
    TestBed.inject(HttpTestingController).expectNone(FEED);
  });
});
