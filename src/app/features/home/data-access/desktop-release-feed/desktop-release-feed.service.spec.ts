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
 * Constant MANIFEST
 *
 * @description
 * A production manifest of version 1.2.0 with one platform.
 *
 * @type {Readonly<Record<string, unknown>>}
 */
const MANIFEST: Readonly<Record<string, unknown>> = {
  version: '1.2.0',
  pub_date: '2026-12-01T10:00:00Z',
  platforms: {
    'darwin-aarch64': {
      signature: 'c2ln',
      url: 'https://github.com/Cadenway/cadenway-desktop/releases/download/v1.2.0/cadenway-desktop-production-1.2.0-macos-aarch64.app.tar.gz',
    },
  },
};

/**
 * Function feedFor
 *
 * @description
 * Configures the feed reader on a page that declares a feed origin.
 *
 * @param {string | null} origin - Content of the `cw-updates-origin` tag, or null for no tag.
 * @param {string} platform - `browser`, or `server` for prerender.
 * @returns {DesktopReleaseFeed} The reader.
 */
function feedFor(origin: string | null, platform: string = 'browser'): DesktopReleaseFeed {
  const page: Document = document.implementation.createHTMLDocument('');
  if (origin !== null) {
    const tag: HTMLMetaElement = page.createElement('meta');
    tag.name = 'cw-updates-origin';
    tag.content = origin;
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
