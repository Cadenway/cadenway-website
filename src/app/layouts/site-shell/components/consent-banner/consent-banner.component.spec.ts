import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_VERSION,
} from '@core/browser';
import {
  CONSENT_CATEGORIES,
  CONSENT_STORAGE_KEY,
  type ConsentCategory,
  SiteConsent,
} from '@core/consent';
import { ConsentBanner } from './consent-banner.component';

/**
 * Constant CATEGORIES
 *
 * @description
 * Two non-essential categories the tests declare, standing in for future trackers.
 *
 * @type {readonly ConsentCategory[]}
 */
const CATEGORIES: readonly ConsentCategory[] = [
  { id: 'analytics', label: 'audience measurement', description: 'Counts visits.' },
  { id: 'video', label: 'embedded videos', description: 'Plays videos.' },
];

/**
 * Function bannerWith
 *
 * @description
 * Renders the banner for declared categories, the consent synced in the browser.
 *
 * @param {readonly ConsentCategory[]} categories - The declared non-essential categories.
 * @returns {Promise<ComponentFixture<ConsentBanner>>} The settled banner fixture.
 */
async function bannerWith(
  categories: readonly ConsentCategory[],
): Promise<ComponentFixture<ConsentBanner>> {
  TestBed.configureTestingModule({
    providers: [{ provide: CONSENT_CATEGORIES, useValue: categories }],
  });
  TestBed.inject(SiteConsent).sync();
  const fixture: ComponentFixture<ConsentBanner> = TestBed.createComponent(ConsentBanner);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function buttons
 *
 * @description
 * The banner's buttons.
 *
 * @param {ComponentFixture<ConsentBanner>} fixture - The banner fixture.
 * @returns {HTMLButtonElement[]} The buttons, in order.
 */
function buttons(fixture: ComponentFixture<ConsentBanner>): HTMLButtonElement[] {
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));
}

/**
 * Function loadBrickStyles
 *
 * @description
 * Fires the load of the lazy bricks' stylesheet, which the test DOM never fetches, then lets the
 * panel waiting for it open.
 *
 * @returns {Promise<void>} Settles once the waiting code has run.
 */
async function loadBrickStyles(): Promise<void> {
  document.documentElement.style.setProperty(
    LAZY_BRICK_STYLES_SENTINEL,
    String(LAZY_BRICK_STYLES_VERSION),
  );
  for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
    link.dispatchEvent(new Event('load'));
  }
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });
}

/**
 * Function immediateLocks
 *
 * @description
 * Installs a Web Locks API stand-in on the test navigator that grants each request at once, as
 * every browser the site targets offers the API. The suite's `afterEach` removes it.
 */
function immediateLocks(): void {
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: (_name: string, callback: () => unknown): Promise<unknown> =>
        Promise.resolve(callback()),
    },
  });
}

describe('ConsentBanner', () => {
  beforeEach(() => {
    immediateLocks();
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'locks');
    for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
      link.remove();
    }
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('names the declared categories in a region labeled by its heading', async () => {
    const fixture: ComponentFixture<ConsentBanner> = await bannerWith(CATEGORIES);
    const region: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      'section[aria-labelledby]',
    );

    expect(
      document.getElementById(region?.getAttribute('aria-labelledby') ?? '')?.textContent.trim(),
    ).toBe('Cookies on Cadenway');
    expect(region?.textContent).toContain(
      'optional cookies for audience measurement and embedded videos.',
    );
  });

  it('offers Reject all, Accept all and Customize with the same weight', async () => {
    const fixture: ComponentFixture<ConsentBanner> = await bannerWith(CATEGORIES);
    const all: HTMLButtonElement[] = buttons(fixture);

    expect(all.map((button: HTMLButtonElement) => button.textContent.trim())).toEqual([
      'Reject all',
      'Accept all',
      'Customize',
    ]);
    expect(new Set(all.map((button: HTMLButtonElement) => button.className)).size).toBe(1);
  });

  it('offers no Accept all and says why in a browser without Web Locks', async () => {
    Reflect.deleteProperty(navigator, 'locks');
    const fixture: ComponentFixture<ConsentBanner> = await bannerWith(CATEGORIES);

    expect(buttons(fixture).map((button: HTMLButtonElement) => button.textContent.trim())).toEqual([
      'Reject all',
      'Customize',
    ]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'This browser cannot store this choice safely, so optional cookies stay off.',
    );
  });

  it('records a refusal of every category', async () => {
    const fixture: ComponentFixture<ConsentBanner> = await bannerWith(CATEGORIES);
    const consent: SiteConsent = TestBed.inject(SiteConsent);

    buttons(fixture)[0]?.click();
    expect(consent.bannerVisible()).toBe(false);
    expect(consent.granted('analytics')()).toBe(false);
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
      choices: { analytics: false, video: false },
    });
  });

  it('records an acceptance of every category', async () => {
    const fixture: ComponentFixture<ConsentBanner> = await bannerWith(CATEGORIES);
    const consent: SiteConsent = TestBed.inject(SiteConsent);

    buttons(fixture)[1]?.click();
    expect(consent.granted('analytics')()).toBe(true);
    expect(consent.granted('video')()).toBe(true);
  });

  it('opens the preferences without answering', async () => {
    const fixture: ComponentFixture<ConsentBanner> = await bannerWith(CATEGORIES);
    const consent: SiteConsent = TestBed.inject(SiteConsent);

    buttons(fixture)[2]?.click();
    await fixture.whenStable();
    expect(buttons(fixture)[2]?.getAttribute('aria-busy')).toBe('true');
    consent.preferencesOpening.markCodeReady();
    await loadBrickStyles();
    expect(consent.preferencesOpen()).toBe(true);
    expect(consent.answered()).toBe(false);
  });

  it('informs without asking while no category is declared', async () => {
    const fixture: ComponentFixture<ConsentBanner> = await bannerWith([]);
    const consent: SiteConsent = TestBed.inject(SiteConsent);

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No tracker is used.');
    expect(buttons(fixture).map((button: HTMLButtonElement) => button.textContent.trim())).toEqual([
      'Details',
      'OK',
    ]);
    buttons(fixture)[1]?.click();
    expect(consent.answered()).toBe(true);
  });
});
