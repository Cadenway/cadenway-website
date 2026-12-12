import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_VERSION,
} from '@core/browser';
import {
  CONSENT_CATEGORIES,
  CONSENT_POLICY_VERSION,
  CONSENT_STORAGE_KEY,
  type ConsentCategory,
  NECESSARY_STORAGE_ITEMS,
  SiteConsent,
} from '@core/consent';
import { ConsentPreferences } from './consent-preferences.component';

/**
 * Constant ANALYTICS
 *
 * @description
 * A non-essential category the tests declare, standing in for a future tracker.
 *
 * @type {ConsentCategory}
 */
const ANALYTICS: ConsentCategory = {
  id: 'analytics',
  label: 'Audience measurement',
  description: 'Counts visits anonymously.',
};

/**
 * Constant VIDEOS
 *
 * @description
 * A second non-essential category, for answers that differ between categories.
 *
 * @type {ConsentCategory}
 */
const VIDEOS: ConsentCategory = {
  id: 'videos',
  label: 'Embedded videos',
  description: 'Plays videos from another site.',
};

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
 * Function openPreferences
 *
 * @description
 * Renders the preferences for declared categories and opens them as the footer link does.
 *
 * @param {readonly ConsentCategory[]} categories - The declared non-essential categories.
 * @returns {Promise<ComponentFixture<ConsentPreferences>>} The settled fixture.
 */
async function openPreferences(
  categories: readonly ConsentCategory[],
): Promise<ComponentFixture<ConsentPreferences>> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'privacy', children: [] }]),
      { provide: CONSENT_CATEGORIES, useValue: categories },
    ],
  });
  const consent: SiteConsent = TestBed.inject(SiteConsent);
  consent.sync();
  const opened: Promise<boolean> = consent.openPreferences();
  const fixture: ComponentFixture<ConsentPreferences> = TestBed.createComponent(ConsentPreferences);
  await loadBrickStyles();
  await opened;
  await fixture.whenStable();
  return fixture;
}

/**
 * Function dialog
 *
 * @description
 * The open dialog, rendered in the overlay container of the document.
 *
 * @returns {HTMLElement} The dialog element.
 */
function dialog(): HTMLElement {
  const element: HTMLElement | null = document.querySelector<HTMLElement>('[role="dialog"]');
  if (element === null) throw new Error('The cookie preferences are not open.');
  return element;
}

/**
 * Function button
 *
 * @description
 * A button of the dialog by its text.
 *
 * @param {string} text - The button's text.
 * @returns {HTMLButtonElement | undefined} The button, if present.
 */
function button(text: string): HTMLButtonElement | undefined {
  return Array.from(dialog().querySelectorAll<HTMLButtonElement>('button')).find(
    (entry: HTMLButtonElement) => entry.textContent.trim() === text,
  );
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

describe('ConsentPreferences', () => {
  beforeEach(() => {
    immediateLocks();
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'locks');
    for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
      link.remove();
    }
    vi.restoreAllMocks();
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('lists every strictly necessary item with its kind, purpose and lifetime, always active', async () => {
    await openPreferences([]);

    const items: string[][] = Array.from(dialog().querySelectorAll('li'), (item: Element) =>
      Array.from(item.querySelectorAll('code, [cwBadge], li > span:not(:first-child)'), (part) =>
        part.textContent.trim(),
      ),
    );
    expect(items).toHaveLength(NECESSARY_STORAGE_ITEMS.length);
    expect(items[0]).toEqual([
      'cw_locale',
      'Cookie',
      'Remembers the language you last read the site in, so its address opens in that language.',
      'Duration: 1 year',
    ]);
    expect(items[1]?.slice(0, 2)).toEqual(['cadenway-theme', 'Local storage']);
    expect(items[1]?.[3]).toBe('Duration: Until you clear your browser data');
    const necessary: Element | null | undefined = document
      .getElementById('site-consent-necessary')
      ?.closest('section');
    expect(necessary?.querySelector('[cwBadge]')?.textContent.trim()).toBe('Always active');
  });

  it('says no optional cookie is used and only closes while none is declared', async () => {
    const fixture: ComponentFixture<ConsentPreferences> = await openPreferences([]);

    expect(dialog().textContent).toContain('None at the moment');
    expect(dialog().textContent).toContain(
      'Cadenway uses no optional cookie or tracker: there is nothing to accept or refuse.',
    );
    expect(dialog().querySelectorAll('[role="switch"]')).toHaveLength(0);
    expect(button('Accept all')).toBeUndefined();
    button('Close')?.click();
    await fixture.whenStable();
    expect(TestBed.inject(SiteConsent).preferencesOpen()).toBe(false);
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
  });

  it('links the cookies section of the privacy policy and closes on the way there', async () => {
    const fixture: ComponentFixture<ConsentPreferences> = await openPreferences([]);
    const link: HTMLAnchorElement | null = dialog().querySelector<HTMLAnchorElement>(
      'a[href="/privacy#privacy-cookies"]',
    );

    expect(link?.textContent.trim()).toBe('Privacy policy');
    const router: Router = TestBed.inject(Router);
    const navigate: ReturnType<typeof vi.spyOn> = vi.spyOn(router, 'navigate');
    link?.click();
    expect(navigate).not.toHaveBeenCalled();
    await fixture.whenStable();
    await vi.waitFor(() => {
      expect(router.url).toBe('/privacy#privacy-cookies');
    });
    expect(TestBed.inject(SiteConsent).preferencesOpen()).toBe(false);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('leaves a modified click on the privacy link to the browser, dialog open', async () => {
    const fixture: ComponentFixture<ConsentPreferences> = await openPreferences([]);
    const link: HTMLAnchorElement | null = dialog().querySelector<HTMLAnchorElement>(
      'a[href="/privacy#privacy-cookies"]',
    );
    const click: MouseEvent = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      ctrlKey: true,
    });

    link?.dispatchEvent(click);
    await fixture.whenStable();
    expect(click.defaultPrevented).toBe(false);
    expect(TestBed.inject(SiteConsent).preferencesOpen()).toBe(true);
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('starts every category off and saves the switches as chosen', async () => {
    const fixture: ComponentFixture<ConsentPreferences> = await openPreferences([ANALYTICS]);
    const consent: SiteConsent = TestBed.inject(SiteConsent);
    const toggle: HTMLButtonElement | null =
      dialog().querySelector<HTMLButtonElement>('[role="switch"]');

    expect(toggle?.getAttribute('aria-checked')).toBe('false');
    expect(dialog().querySelector(`label[for="${toggle?.id ?? ''}"]`)?.textContent).toContain(
      'Audience measurement',
    );
    toggle?.click();
    await fixture.whenStable();
    expect(consent.granted('analytics')()).toBe(false);

    button('Save my choices')?.click();
    await fixture.whenStable();
    expect(consent.granted('analytics')()).toBe(true);
    expect(consent.preferencesOpen()).toBe(false);
  });

  it('keeps every switch off and disabled with a note in a browser without Web Locks', async () => {
    Reflect.deleteProperty(navigator, 'locks');
    localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        version: CONSENT_POLICY_VERSION,
        decidedAt: new Date().toISOString(),
        choices: { analytics: true },
      }),
    );
    const fixture: ComponentFixture<ConsentPreferences> = await openPreferences([ANALYTICS]);
    const consent: SiteConsent = TestBed.inject(SiteConsent);
    const toggle: HTMLButtonElement | null =
      dialog().querySelector<HTMLButtonElement>('[role="switch"]');

    expect(dialog().textContent).toContain(
      'This browser cannot store this choice safely, so optional cookies stay off.',
    );
    expect(toggle?.getAttribute('aria-checked')).toBe('false');
    expect(toggle?.disabled).toBe(true);

    const stored: string | null = localStorage.getItem(CONSENT_STORAGE_KEY);
    button('Accept all')?.click();
    await fixture.whenStable();
    expect(consent.granted('analytics')()).toBe(false);
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe(stored);
  });

  it('gives Reject all and Accept all the same weight', async () => {
    await openPreferences([ANALYTICS]);

    expect(button('Reject all')?.className).toBe(button('Accept all')?.className);
  });

  it('drops an unsaved change when it opens again, showing the recorded answer', async () => {
    const fixture: ComponentFixture<ConsentPreferences> = await openPreferences([ANALYTICS]);
    const consent: SiteConsent = TestBed.inject(SiteConsent);

    button('Accept all')?.click();
    await fixture.whenStable();
    await consent.openPreferences();
    await fixture.whenStable();
    dialog().querySelector<HTMLButtonElement>('[role="switch"]')?.click();
    await fixture.whenStable();
    consent.preferencesOpen.set(false);
    await fixture.whenStable();
    await consent.openPreferences();
    await fixture.whenStable();

    expect(dialog().querySelector('[role="switch"]')?.getAttribute('aria-checked')).toBe('true');
    expect(consent.granted('analytics')()).toBe(true);
  });

  it('follows an answer changed in another tab while open, keeping only what the visitor toggled', async () => {
    const fixture: ComponentFixture<ConsentPreferences> = await openPreferences([
      ANALYTICS,
      VIDEOS,
    ]);
    const consent: SiteConsent = TestBed.inject(SiteConsent);
    button('Accept all')?.click();
    await fixture.whenStable();
    await consent.openPreferences();
    await fixture.whenStable();
    const toggles: () => HTMLButtonElement[] = () =>
      Array.from(dialog().querySelectorAll<HTMLButtonElement>('[role="switch"]'));
    toggles()[1]?.click();
    await fixture.whenStable();

    localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        version: CONSENT_POLICY_VERSION,
        decidedAt: new Date().toISOString(),
        choices: { analytics: false, videos: true },
      }),
    );
    window.dispatchEvent(new StorageEvent('storage', { key: CONSENT_STORAGE_KEY }));
    await fixture.whenStable();
    expect(
      toggles().map((toggle: HTMLButtonElement) => toggle.getAttribute('aria-checked')),
    ).toEqual(['false', 'false']);

    button('Save my choices')?.click();
    await fixture.whenStable();
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.granted('videos')()).toBe(false);
  });

  it('stays open with an alert when a withdrawal cannot be saved on this device', async () => {
    const fixture: ComponentFixture<ConsentPreferences> = await openPreferences([ANALYTICS]);
    const consent: SiteConsent = TestBed.inject(SiteConsent);
    button('Accept all')?.click();
    await fixture.whenStable();
    await consent.openPreferences();
    await fixture.whenStable();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });

    button('Reject all')?.click();
    await fixture.whenStable();
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.preferencesOpen()).toBe(true);
    expect(dialog().querySelector('[role="alert"]')?.textContent).toContain(
      'Your choice could not be saved on this device. It applies to this tab only.',
    );
  });
});
