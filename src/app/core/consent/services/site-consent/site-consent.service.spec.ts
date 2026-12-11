import {
  createEnvironmentInjector,
  EnvironmentInjector,
  PLATFORM_ID,
  type Signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import {
  BrowserEnvironment,
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_VERSION,
} from '@core/browser';

import {
  CONSENT_BANNER_DISPLAY_POLICY,
  CONSENT_POLICY_VERSION,
  CONSENT_STORAGE_KEY,
  type ConsentBannerDisplay,
  NECESSARY_STORAGE_ITEMS,
  OPTIONAL_CONSENT_CATEGORIES,
} from '../../constants/consent-policy/consent-policy.constants';
import {
  CONSENT_BANNER_DISPLAY,
  CONSENT_CATEGORIES,
} from '../../tokens/consent-config/consent-config.token';
import { type ConsentCategory } from '../../models/consent-category/consent-category.interface';
import { type ConsentRecord } from '../../models/consent-record/consent-record.interface';
import { SiteConsent } from './site-consent.service';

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
 * Interface ConsentSetup
 *
 * @description
 * What a test declares: the platform, the categories and the display policy.
 */
interface ConsentSetup {
  // #region Properties
  /**
   * Property platform
   *
   * @description
   * Platform id the service runs on; `browser` when omitted.
   *
   * @type {'browser' | 'server' | undefined}
   * @readonly
   */
  readonly platform?: 'browser' | 'server';

  /**
   * Property categories
   *
   * @description
   * The declared non-essential categories; the site's own list when omitted.
   *
   * @type {readonly ConsentCategory[] | undefined}
   * @readonly
   */
  readonly categories?: readonly ConsentCategory[];

  /**
   * Property display
   *
   * @description
   * The display policy; the site's own when omitted.
   *
   * @type {ConsentBannerDisplay | undefined}
   * @readonly
   */
  readonly display?: ConsentBannerDisplay;
  // #endregion
}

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
 * Function consentWith
 *
 * @description
 * Creates the service for a setup.
 *
 * @param {ConsentSetup} setup - Platform, categories and display policy.
 * @returns {SiteConsent} The service.
 */
function consentWith(setup: ConsentSetup = {}): SiteConsent {
  TestBed.configureTestingModule({
    providers: [
      { provide: PLATFORM_ID, useValue: setup.platform ?? 'browser' },
      ...(setup.categories ? [{ provide: CONSENT_CATEGORIES, useValue: setup.categories }] : []),
      ...(setup.display ? [{ provide: CONSENT_BANNER_DISPLAY, useValue: setup.display }] : []),
    ],
  });
  const consent: SiteConsent = TestBed.inject(SiteConsent);
  // The preferences component reports its code loaded when created; no test here renders it.
  consent.preferencesOpening.markCodeReady();
  return consent;
}

/**
 * Function storeRecord
 *
 * @description
 * Stores a consent record as a previous visit would have.
 *
 * @param {Partial<ConsentRecord>} record - Fields replacing those of a fresh acceptance.
 */
function storeRecord(record: Partial<ConsentRecord>): void {
  localStorage.setItem(
    CONSENT_STORAGE_KEY,
    JSON.stringify({
      version: CONSENT_POLICY_VERSION,
      decidedAt: new Date().toISOString(),
      choices: { analytics: true },
      ...record,
    }),
  );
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
 * Function secondTab
 *
 * @description
 * Creates a second, independent service beside the root one, with its own browser gate, standing
 * in for the site open in another tab: both share the test window's storage and events.
 *
 * @returns {[SiteConsent, EnvironmentInjector]} The service and the injector to destroy after the
 *   test.
 */
function secondTab(): [SiteConsent, EnvironmentInjector] {
  const injector: EnvironmentInjector = createEnvironmentInjector(
    [BrowserEnvironment, SiteConsent],
    TestBed.inject(EnvironmentInjector),
  );
  const consent: SiteConsent = injector.get(SiteConsent);
  consent.preferencesOpening.markCodeReady();
  return [consent, injector];
}

/**
 * Function immediateLocks
 *
 * @description
 * Installs a Web Locks API stand-in on the test navigator that grants each request at once, so
 * a save completes synchronously as the tests read it. The suite's `afterEach` removes it.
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

/**
 * Function serialLocks
 *
 * @description
 * Installs a Web Locks API stand-in on the test navigator that grants each request in turn,
 * asynchronously, as a browser does for one lock name. The suite's `afterEach` removes it.
 */
function serialLocks(): void {
  let queue: Promise<unknown> = Promise.resolve();
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: (_name: string, callback: () => unknown): Promise<unknown> => {
        const run: Promise<unknown> = queue.then(callback);
        queue = run.catch(() => undefined);
        return run;
      },
    },
  });
}

describe('SiteConsent', () => {
  beforeEach(() => {
    immediateLocks();
  });

  afterEach(() => {
    for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
      link.remove();
    }
    Reflect.deleteProperty(navigator, 'locks');
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('declares no non-essential category and shows the banner only when one is declared', () => {
    expect(OPTIONAL_CONSENT_CATEGORIES).toEqual([]);
    expect(CONSENT_BANNER_DISPLAY_POLICY).toBe('optional-categories');
  });

  it('lists every item the site stores, each with a purpose and a lifetime', () => {
    expect(NECESSARY_STORAGE_ITEMS.map((item) => [item.name, item.kind])).toEqual([
      ['cw_locale', 'cookie'],
      ['cadenway-theme', 'local-storage'],
      ['cadenway-accessibility', 'local-storage'],
      ['cadenway-consent', 'local-storage'],
    ]);
    for (const item of NECESSARY_STORAGE_ITEMS) {
      expect(item.purpose).not.toBe('');
      expect(item.lifetime).not.toBe('');
    }
  });

  describe('with the optional-categories display policy', () => {
    it('never shows the banner while no category is declared', () => {
      const consent: SiteConsent = consentWith({ categories: [] });
      consent.sync();

      expect(consent.bannerVisible()).toBe(false);
      expect(consent.granted('analytics')()).toBe(false);
    });

    it('shows the banner once a category is declared, until the visitor answers', () => {
      const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });

      expect(consent.bannerVisible()).toBe(false);
      consent.sync();
      expect(consent.bannerVisible()).toBe(true);

      void consent.rejectAll();
      expect(consent.bannerVisible()).toBe(false);
      expect(consent.granted('analytics')()).toBe(false);
    });
  });

  describe('with the always display policy', () => {
    it('shows an information banner while no category is declared, until dismissed', () => {
      const consent: SiteConsent = consentWith({ categories: [], display: 'always' });
      consent.sync();

      expect(consent.bannerVisible()).toBe(true);
      void consent.rejectAll();
      expect(consent.bannerVisible()).toBe(false);
      expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
        version: CONSENT_POLICY_VERSION,
        choices: {},
      });
    });

    it('shows the banner with a declared category too', () => {
      const consent: SiteConsent = consentWith({ categories: [ANALYTICS], display: 'always' });
      consent.sync();

      expect(consent.bannerVisible()).toBe(true);
    });
  });

  it('grants nothing and shows nothing during prerender', () => {
    storeRecord({});
    const consent: SiteConsent = consentWith({ platform: 'server', categories: [ANALYTICS] });

    consent.sync();
    void consent.acceptAll();
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.bannerVisible()).toBe(false);
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
      choices: { analytics: true },
    });
  });

  it('grants nothing before the visitor accepts, then stores the answer with its date and version', () => {
    vi.useFakeTimers({ now: new Date('2026-12-11T10:00:00Z') });
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    const analytics: Signal<boolean> = consent.granted('analytics');

    expect(analytics()).toBe(false);
    expect(consent.choice('analytics')).toBe(false);
    void consent.acceptAll();
    expect(analytics()).toBe(true);
    expect(consent.granted('unknown')()).toBe(false);
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toEqual({
      version: CONSENT_POLICY_VERSION,
      decidedAt: '2026-12-11T10:00:00.000Z',
      choices: { analytics: true },
      decidedAtBy: { analytics: '2026-12-11T10:00:00.000Z' },
    });
  });

  it('opens the preferences once the brick styles have loaded', async () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();

    const opened: Promise<boolean> = consent.openPreferences();
    expect(consent.preferencesRequested()).toBe(true);
    expect(consent.preferencesOpen()).toBe(false);
    await loadBrickStyles();
    await opened;
    expect(consent.preferencesOpen()).toBe(true);
  });

  it('withdraws a category when the visitor saves the preferences with it off', async () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    void consent.acceptAll();
    const opened: Promise<boolean> = consent.openPreferences();
    await loadBrickStyles();
    await opened;
    expect(consent.preferencesOpen()).toBe(true);
    expect(consent.preferencesRequested()).toBe(true);

    void consent.save({ analytics: false, undeclared: true });
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.preferencesOpen()).toBe(false);
    expect(consent.preferencesRequested()).toBe(true);
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
      choices: { analytics: false },
    });
  });

  it('keeps the banner behind the open preferences until the visitor answers', async () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();

    const opened: Promise<boolean> = consent.openPreferences();
    await loadBrickStyles();
    await opened;
    expect(consent.bannerVisible()).toBe(true);
    consent.preferencesOpen.set(false);
    expect(consent.bannerVisible()).toBe(true);
    void consent.rejectAll();
    expect(consent.bannerVisible()).toBe(false);
  });

  it('keeps the preferences closed and reports it when their styles fail, then tries again', async () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();

    const failed: Promise<boolean> = consent.openPreferences();
    for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
      link.dispatchEvent(new Event('error'));
    }
    await failed;
    expect(consent.preferencesOpen()).toBe(false);
    expect(consent.preferencesOpening.failed()).toBe(true);

    const retried: Promise<boolean> = consent.openPreferences();
    await loadBrickStyles();
    await retried;
    expect(consent.preferencesOpen()).toBe(true);
    expect(consent.preferencesOpening.failed()).toBe(false);
  });

  it('erases the stored grant when a withdrawal cannot be stored, keeping the tab denied', () => {
    storeRecord({});
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    consent.preferencesOpen.set(true);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const remove: MockInstance<Storage['removeItem']> = vi.spyOn(Storage.prototype, 'removeItem');

    void consent.rejectAll();
    expect(consent.granted('analytics')()).toBe(false);
    expect(remove).toHaveBeenCalledWith(CONSENT_STORAGE_KEY);
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
    expect(consent.saveFailed()).toBe(false);
    expect(consent.preferencesOpen()).toBe(false);
  });

  it('keeps the preferences open and says so when the withdrawal can be neither stored nor erased', () => {
    storeRecord({});
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    consent.preferencesOpen.set(true);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });

    void consent.rejectAll();
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.saveFailed()).toBe(true);
    expect(consent.preferencesOpen()).toBe(true);
  });

  it('closes without a word when an answer that withdraws nothing cannot be stored', () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    consent.preferencesOpen.set(true);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const remove: MockInstance<Storage['removeItem']> = vi.spyOn(Storage.prototype, 'removeItem');

    void consent.acceptAll();
    expect(consent.granted('analytics')()).toBe(true);
    expect(remove).not.toHaveBeenCalled();
    expect(consent.saveFailed()).toBe(false);
    expect(consent.preferencesOpen()).toBe(false);
  });

  it('keeps a withdrawal the storage refuses through retries and reopenings, until it is stored', async () => {
    storeRecord({});
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    const blocked: MockInstance[] = (['getItem', 'setItem', 'removeItem'] as const).map(
      (method: 'getItem' | 'setItem' | 'removeItem') =>
        vi.spyOn(Storage.prototype, method).mockImplementation(() => {
          throw new DOMException('denied', 'SecurityError');
        }),
    );
    consent.preferencesOpen.set(true);

    void consent.rejectAll();
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.saveFailed()).toBe(true);
    expect(consent.preferencesOpen()).toBe(true);

    void consent.save({});
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.saveFailed()).toBe(true);
    expect(consent.preferencesOpen()).toBe(true);

    consent.preferencesOpen.set(false);
    const reopened: Promise<boolean> = consent.openPreferences();
    await loadBrickStyles();
    await reopened;
    expect(consent.preferencesOpen()).toBe(true);
    expect(consent.saveFailed()).toBe(true);
    expect(consent.granted('analytics')()).toBe(false);

    for (const spy of blocked) spy.mockRestore();
    void consent.save({});
    expect(consent.saveFailed()).toBe(false);
    expect(consent.preferencesOpen()).toBe(false);
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
      choices: { analytics: false },
    });
  });

  it('forgets a pending withdrawal once a read shows the stored grant is gone', () => {
    storeRecord({});
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    const blocked: MockInstance[] = (['setItem', 'removeItem'] as const).map(
      (method: 'setItem' | 'removeItem') =>
        vi.spyOn(Storage.prototype, method).mockImplementation(() => {
          throw new DOMException('denied', 'SecurityError');
        }),
    );
    void consent.rejectAll();
    expect(consent.saveFailed()).toBe(true);
    for (const spy of blocked) spy.mockRestore();

    localStorage.removeItem(CONSENT_STORAGE_KEY);
    window.dispatchEvent(new StorageEvent('storage', { key: CONSENT_STORAGE_KEY }));
    expect(consent.saveFailed()).toBe(false);
    expect(consent.granted('analytics')()).toBe(false);
  });

  it('keeps a withdrawal stored by another tab when an unrelated edit is saved before its event', () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS, VIDEOS] });
    consent.sync();
    void consent.acceptAll();
    localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        version: CONSENT_POLICY_VERSION,
        decidedAt: new Date().toISOString(),
        choices: { analytics: false, videos: true },
      }),
    );

    void consent.save({ videos: true });
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
      choices: { analytics: false, videos: true },
    });
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.granted('videos')()).toBe(true);
  });

  it('refuses every optional category in a browser without Web Locks, and never writes the record', async () => {
    Reflect.deleteProperty(navigator, 'locks');
    storeRecord({ choices: { analytics: true, videos: true } });
    const stored: string | null = localStorage.getItem(CONSENT_STORAGE_KEY);
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS, VIDEOS] });
    consent.sync();

    expect(consent.grantsStorable).toBe(false);
    expect(consent.answered()).toBe(true);
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.choice('videos')).toBe(false);

    await consent.save({ analytics: true });
    await consent.acceptAll();
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe(stored);
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.preferencesOpen()).toBe(false);
  });

  it('keeps a withdrawal pending without writing when the lock is refused, then stores it under the lock', async () => {
    storeRecord({ choices: { analytics: true } });
    const stored: string | null = localStorage.getItem(CONSENT_STORAGE_KEY);
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    expect(consent.granted('analytics')()).toBe(true);
    const write: MockInstance<Storage['setItem']> = vi.spyOn(Storage.prototype, 'setItem');
    const remove: MockInstance<Storage['removeItem']> = vi.spyOn(Storage.prototype, 'removeItem');
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: (): Promise<never> =>
          Promise.reject(new DOMException('denied', 'InvalidStateError')),
      },
    });
    consent.preferencesOpen.set(true);

    await consent.save({ analytics: false });
    expect(write).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe(stored);
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.saveFailed()).toBe(true);
    expect(consent.preferencesOpen()).toBe(true);
    await consent.save({});
    expect(consent.saveFailed()).toBe(true);
    expect(write).not.toHaveBeenCalled();

    immediateLocks();
    consent.preferencesOpen.set(false);
    const opened: Promise<boolean> = consent.openPreferences();
    await loadBrickStyles();
    await expect(opened).resolves.toBe(true);
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
      choices: { analytics: false },
    });
    expect(consent.saveFailed()).toBe(false);
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.preferencesOpen()).toBe(true);
  });

  it.each([
    ['the withdrawal first', ['A', 'B']],
    ['the unrelated edit first', ['B', 'A']],
  ])(
    'keeps a withdrawal when two tabs with Web Locks save at once, %s',
    async (_order: string, order: string[]) => {
      serialLocks();
      vi.useFakeTimers({ now: new Date('2026-12-11T10:00:00Z'), toFake: ['Date'] });
      const tabA: SiteConsent = consentWith({ categories: [ANALYTICS, VIDEOS] });
      tabA.sync();
      await tabA.save({ analytics: true, videos: false });
      const [tabB, injector]: [SiteConsent, EnvironmentInjector] = secondTab();
      tabB.sync();
      vi.setSystemTime(new Date('2026-12-11T10:05:00Z'));

      const saves: Promise<void>[] = order.map((tab: string) =>
        tab === 'A' ? tabA.save({ analytics: false }) : tabB.save({ videos: true }),
      );
      expect(tabA.granted('analytics')()).toBe(true);
      await Promise.all(saves);
      expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
        choices: { analytics: false, videos: true },
      });
      expect(tabA.granted('analytics')()).toBe(false);

      window.dispatchEvent(new StorageEvent('storage', { key: CONSENT_STORAGE_KEY }));
      await new Promise<void>((resolve) => {
        setTimeout(resolve);
      });
      expect(tabB.granted('analytics')()).toBe(false);
      expect(tabB.granted('videos')()).toBe(true);
      injector.destroy();
    },
  );

  it('keeps a withdrawal stored after the clock went back when another tab saves an unrelated edit', async () => {
    serialLocks();
    vi.useFakeTimers({ now: new Date('2026-12-11T10:05:00Z'), toFake: ['Date'] });
    const tabA: SiteConsent = consentWith({ categories: [ANALYTICS, VIDEOS] });
    tabA.sync();
    await tabA.save({ analytics: true, videos: false });
    const [tabB, injector]: [SiteConsent, EnvironmentInjector] = secondTab();
    tabB.sync();
    expect(tabB.granted('analytics')()).toBe(true);

    vi.setSystemTime(new Date('2026-12-11T10:00:00Z'));
    await tabA.save({ analytics: false });
    await tabB.save({ videos: true });

    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
      choices: { analytics: false, videos: true },
    });
    expect(tabB.granted('analytics')()).toBe(false);
    expect(tabB.granted('videos')()).toBe(true);
    injector.destroy();
  });

  it('never restores an answer another tab erased', () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    void consent.acceptAll();
    localStorage.removeItem(CONSENT_STORAGE_KEY);

    window.dispatchEvent(new StorageEvent('storage', { key: CONSENT_STORAGE_KEY }));
    expect(consent.granted('analytics')()).toBe(false);
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
  });

  it('keeps a valid stored answer', () => {
    storeRecord({});
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();

    expect(consent.answered()).toBe(true);
    expect(consent.granted('analytics')()).toBe(true);
    expect(consent.bannerVisible()).toBe(false);
  });

  it('asks again six months after the answer, leaving the expired entry for the next answer', () => {
    vi.useFakeTimers({ now: new Date('2026-12-11T10:00:00Z') });
    storeRecord({ decidedAt: '2026-06-11T10:00:01Z' });
    const fresh: SiteConsent = consentWith({ categories: [ANALYTICS] });
    fresh.sync();
    expect(fresh.granted('analytics')()).toBe(true);
    TestBed.resetTestingModule();

    storeRecord({ decidedAt: '2026-06-11T10:00:00Z' });
    const expired: SiteConsent = consentWith({ categories: [ANALYTICS] });
    expired.sync();
    expect(expired.granted('analytics')()).toBe(false);
    expect(expired.bannerVisible()).toBe(true);
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toContain('2026-06-11T10:00:00Z');
  });

  it('drops a granted answer when it expires while the page stays open', () => {
    vi.useFakeTimers({ now: new Date('2026-12-11T10:00:00Z') });
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    void consent.acceptAll();
    const granted: Signal<boolean> = consent.granted('analytics');
    expect(granted()).toBe(true);

    vi.advanceTimersByTime(Date.parse('2027-06-11T09:59:59Z') - Date.now());
    expect(granted()).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(granted()).toBe(false);
    expect(consent.bannerVisible()).toBe(true);
  });

  it.each([
    ['2026-08-31T10:00:00.000Z', '2027-02-28T10:00:00.000Z'],
    ['2027-08-31T10:00:00.000Z', '2028-02-29T10:00:00.000Z'],
    ['2026-03-31T10:00:00.000Z', '2026-09-30T10:00:00.000Z'],
  ])(
    'ends a stored grant from %s on the last day of the month, %s',
    (decidedAt: string, deadline: string) => {
      vi.useFakeTimers({ now: Date.parse(deadline) - 1000 });
      storeRecord({ decidedAt, choices: { analytics: true } });
      const before: SiteConsent = consentWith({ categories: [ANALYTICS] });
      before.sync();
      expect(before.granted('analytics')()).toBe(true);
      TestBed.resetTestingModule();

      vi.setSystemTime(Date.parse(deadline));
      const after: SiteConsent = consentWith({ categories: [ANALYTICS] });
      after.sync();
      expect(after.granted('analytics')()).toBe(false);
    },
  );

  it.each([
    ['2026-08-31T10:00:00.000Z', '2027-02-28T10:00:00.000Z'],
    ['2027-08-31T10:00:00.000Z', '2028-02-29T10:00:00.000Z'],
    ['2026-03-31T10:00:00.000Z', '2026-09-30T10:00:00.000Z'],
  ])(
    'drops a grant given on %s in an open tab on the last day of the month, %s',
    (decidedAt: string, deadline: string) => {
      vi.useFakeTimers({ now: Date.parse(decidedAt) });
      const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
      consent.sync();
      void consent.acceptAll();
      const granted: Signal<boolean> = consent.granted('analytics');

      vi.advanceTimersByTime(Date.parse(deadline) - Date.now() - 1000);
      expect(granted()).toBe(true);
      vi.advanceTimersByTime(1000);
      expect(granted()).toBe(false);
    },
  );

  it('keeps the original deadline of an untouched grant through an unrelated edit and an empty save', () => {
    vi.useFakeTimers({ now: new Date('2026-12-11T10:00:00Z') });
    storeRecord({ decidedAt: '2026-10-01T00:00:00.000Z', choices: { analytics: true } });
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS, VIDEOS] });
    consent.sync();
    const analytics: Signal<boolean> = consent.granted('analytics');
    expect(analytics()).toBe(true);

    void consent.save({ videos: true });
    void consent.save({});
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
      decidedAt: '2026-12-11T10:00:00.000Z',
      choices: { analytics: true, videos: true },
      decidedAtBy: {
        analytics: '2026-10-01T00:00:00.000Z',
        videos: '2026-12-11T10:00:00.000Z',
      },
    });

    vi.advanceTimersByTime(Date.parse('2027-03-31T23:59:59Z') - Date.now());
    expect(analytics()).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(analytics()).toBe(false);
    expect(consent.granted('videos')()).toBe(false);
    expect(consent.bannerVisible()).toBe(true);
    TestBed.resetTestingModule();

    const reloaded: SiteConsent = consentWith({ categories: [ANALYTICS, VIDEOS] });
    reloaded.sync();
    expect(reloaded.granted('analytics')()).toBe(false);
    expect(reloaded.bannerVisible()).toBe(true);
  });

  it('renews the deadline of a grant the visitor gives again', () => {
    vi.useFakeTimers({ now: new Date('2026-12-11T10:00:00Z') });
    storeRecord({ decidedAt: '2026-10-01T00:00:00.000Z', choices: { analytics: true } });
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();

    void consent.acceptAll();
    vi.advanceTimersByTime(Date.parse('2027-04-01T00:00:00Z') - Date.now());
    expect(consent.granted('analytics')()).toBe(true);
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toMatchObject({
      decidedAtBy: { analytics: '2026-12-11T10:00:00.000Z' },
    });
  });

  it('checks the deadline again when the page shows after its timers slept', () => {
    vi.useFakeTimers({ now: new Date('2026-12-11T10:00:00Z') });
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    void consent.acceptAll();
    const granted: Signal<boolean> = consent.granted('analytics');

    vi.setSystemTime(new Date('2027-07-01T00:00:00Z'));
    document.dispatchEvent(new Event('visibilitychange'));
    expect(granted()).toBe(false);

    void consent.acceptAll();
    vi.setSystemTime(new Date('2028-01-01T00:00:00Z'));
    window.dispatchEvent(new Event('pageshow'));
    expect(granted()).toBe(false);
  });

  it('leaves the answer of a newer policy, saved by another tab, in the storage', () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    void consent.acceptAll();
    const newer: string = JSON.stringify({
      version: CONSENT_POLICY_VERSION + 1,
      decidedAt: new Date().toISOString(),
      choices: { analytics: true },
    });
    localStorage.setItem(CONSENT_STORAGE_KEY, newer);
    const remove: MockInstance<Storage['removeItem']> = vi.spyOn(Storage.prototype, 'removeItem');
    const write: MockInstance<Storage['setItem']> = vi.spyOn(Storage.prototype, 'setItem');

    window.dispatchEvent(new StorageEvent('storage', { key: CONSENT_STORAGE_KEY }));
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.answered()).toBe(false);
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe(newer);
    expect(remove).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });

  it('writes nothing over the answer of a newer policy when an older tab saves, and asks for a reload', async () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    await consent.acceptAll();
    const newer: string = JSON.stringify({
      version: CONSENT_POLICY_VERSION + 1,
      decidedAt: new Date().toISOString(),
      choices: { analytics: false },
    });
    localStorage.setItem(CONSENT_STORAGE_KEY, newer);
    const remove: MockInstance<Storage['removeItem']> = vi.spyOn(Storage.prototype, 'removeItem');
    const write: MockInstance<Storage['setItem']> = vi.spyOn(Storage.prototype, 'setItem');

    await consent.save({ analytics: true });
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe(newer);
    expect(write).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.policyOutdated()).toBe(true);
    expect(consent.bannerVisible()).toBe(true);

    await consent.rejectAll();
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe(newer);
    expect(consent.policyOutdated()).toBe(true);
  });

  it.each([
    ['another policy version', { version: CONSENT_POLICY_VERSION + 1 }],
    ['a date in the future', { decidedAt: '2999-01-01T00:00:00Z' }],
    ['a date that is not one', { decidedAt: 'yesterday' }],
    ['no choices', { choices: undefined }],
  ])('asks again for an answer with %s', (_reason: string, record: Partial<ConsentRecord>) => {
    storeRecord(record);
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();

    expect(consent.granted('analytics')()).toBe(false);
    expect(consent.bannerVisible()).toBe(true);
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).not.toBeNull();
  });

  it('asks again when the stored answer is not JSON', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, '{oops');
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();

    expect(consent.bannerVisible()).toBe(true);
  });

  it('follows an answer given in another tab', () => {
    const consent: SiteConsent = consentWith({ categories: [ANALYTICS] });
    consent.sync();
    storeRecord({});

    window.dispatchEvent(new StorageEvent('storage', { key: CONSENT_STORAGE_KEY }));
    expect(consent.granted('analytics')()).toBe(true);
    expect(consent.bannerVisible()).toBe(false);
  });
});
