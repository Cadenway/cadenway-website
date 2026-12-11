import { createEnvironmentInjector, EnvironmentInjector, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import { BrowserEnvironment } from '@core/browser';

import {
  ACCESSIBILITY_STORAGE_KEY,
  DEFAULT_ACCESSIBILITY_SETTINGS,
} from '../../constants/accessibility-settings/accessibility-settings.constants';
import { SiteAccessibility } from './site-accessibility.service';

/**
 * Constant ROOT_ATTRIBUTES
 *
 * @description
 * Every attribute the settings may set on the root element.
 *
 * @type {readonly string[]}
 */
const ROOT_ATTRIBUTES: readonly string[] = [
  'data-text-size',
  'data-contrast',
  'data-reduced-motion',
  'data-underline-links',
  'data-text-spacing',
  'data-readable-font',
  'data-focus',
];

/**
 * Function accessibilityOn
 *
 * @description
 * Creates the service for a platform: `browser` in a browser, `server` while prerendering.
 *
 * @param {'browser' | 'server'} platform - Platform id the service runs on.
 * @returns {SiteAccessibility} The service.
 */
function accessibilityOn(platform: 'browser' | 'server'): SiteAccessibility {
  TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
  return TestBed.inject(SiteAccessibility);
}

/**
 * Function rootAttributes
 *
 * @description
 * The setting attributes present on the root element, with their values.
 *
 * @returns {Record<string, string>} Value by attribute name.
 */
function rootAttributes(): Record<string, string> {
  const root: HTMLElement = document.documentElement;
  return Object.fromEntries(
    ROOT_ATTRIBUTES.filter((name: string) => root.hasAttribute(name)).map((name: string) => [
      name,
      root.getAttribute(name) ?? '',
    ]),
  );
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

describe('SiteAccessibility', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'locks');
    vi.restoreAllMocks();
    localStorage.clear();
    for (const name of ROOT_ATTRIBUTES) document.documentElement.removeAttribute(name);
    document.documentElement.removeAttribute('data-enlarged');
    TestBed.resetTestingModule();
  });

  it('marks the root while a setting widens the labels, so the header moves links to its menu', () => {
    const accessibility: SiteAccessibility = accessibilityOn('browser');
    const root: HTMLElement = document.documentElement;

    accessibility.setSwitch('contrast', true);
    expect(root.hasAttribute('data-enlarged')).toBe(false);
    for (const name of ['readableFont', 'textSpacing'] as const) {
      accessibility.setSwitch(name, true);
      expect(root.hasAttribute('data-enlarged')).toBe(true);
      accessibility.setSwitch(name, false);
      expect(root.hasAttribute('data-enlarged')).toBe(false);
    }
    accessibility.setTextSize(115);
    expect(root.hasAttribute('data-enlarged')).toBe(true);
    accessibility.reset();
    expect(root.hasAttribute('data-enlarged')).toBe(false);
  });

  it('keeps the defaults and touches nothing during prerender', () => {
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify({ contrast: true }));
    const accessibility: SiteAccessibility = accessibilityOn('server');

    accessibility.sync();
    accessibility.setSwitch('underlineLinks', true);
    accessibility.reset();
    expect(accessibility.settings()).toEqual(DEFAULT_ACCESSIBILITY_SETTINGS);
    expect(rootAttributes()).toEqual({});
  });

  it('starts at the defaults and adopts the stored settings once synced', () => {
    localStorage.setItem(
      ACCESSIBILITY_STORAGE_KEY,
      JSON.stringify({ textSize: 130, contrast: true, reducedMotion: true, strongFocus: true }),
    );
    const accessibility: SiteAccessibility = accessibilityOn('browser');

    expect(accessibility.settings()).toEqual(DEFAULT_ACCESSIBILITY_SETTINGS);
    accessibility.sync();
    expect(accessibility.settings()).toEqual({
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      textSize: 130,
      contrast: true,
      reducedMotion: true,
      strongFocus: true,
    });
    expect(accessibility.customized()).toBe(true);
    expect(rootAttributes()).toEqual({
      'data-text-size': '130',
      'data-contrast': 'more',
      'data-reduced-motion': '',
      'data-focus': 'strong',
    });
  });

  it('ignores a damaged or unknown stored value', () => {
    localStorage.setItem(
      ACCESSIBILITY_STORAGE_KEY,
      JSON.stringify({ textSize: 400, contrast: 'yes', underlineLinks: true }),
    );
    const accessibility: SiteAccessibility = accessibilityOn('browser');
    accessibility.sync();
    expect(accessibility.settings()).toEqual({
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      underlineLinks: true,
    });

    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, '{not json');
    window.dispatchEvent(new StorageEvent('storage', { key: ACCESSIBILITY_STORAGE_KEY }));
    expect(accessibility.settings()).toEqual(DEFAULT_ACCESSIBILITY_SETTINGS);
    expect(rootAttributes()).toEqual({});
  });

  it('applies and stores each change, then forgets everything on reset', () => {
    const accessibility: SiteAccessibility = accessibilityOn('browser');
    accessibility.sync();

    accessibility.setTextSize(115);
    accessibility.setSwitch('textSpacing', true);
    accessibility.setSwitch('readableFont', true);
    accessibility.setSwitch('underlineLinks', true);
    expect(rootAttributes()).toEqual({
      'data-text-size': '115',
      'data-text-spacing': '',
      'data-readable-font': '',
      'data-underline-links': '',
    });
    expect(JSON.parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) ?? 'null')).toEqual({
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      textSize: 115,
      textSpacing: true,
      readableFont: true,
      underlineLinks: true,
    });

    accessibility.reset();
    expect(accessibility.settings()).toEqual(DEFAULT_ACCESSIBILITY_SETTINGS);
    expect(accessibility.customized()).toBe(false);
    expect(rootAttributes()).toEqual({});
    expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).toBeNull();
  });

  it('removes the stored entry when the visitor turns the last setting back off', () => {
    const accessibility: SiteAccessibility = accessibilityOn('browser');
    accessibility.sync();

    accessibility.setSwitch('contrast', true);
    expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).not.toBeNull();
    accessibility.setSwitch('contrast', false);
    expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).toBeNull();
  });

  it('keeps the settings for the page when the browser refuses storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const accessibility: SiteAccessibility = accessibilityOn('browser');
    accessibility.sync();

    accessibility.setSwitch('contrast', true);
    expect(accessibility.settings().contrast).toBe(true);
    expect(rootAttributes()).toEqual({ 'data-contrast': 'more' });
  });

  it('keeps the settings held in memory when a new page header syncs again', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const accessibility: SiteAccessibility = accessibilityOn('browser');
    accessibility.sync();
    accessibility.setSwitch('contrast', true);
    accessibility.setTextSize(130);
    const read: MockInstance<Storage['getItem']> = vi.spyOn(Storage.prototype, 'getItem');

    accessibility.sync();
    expect(read).not.toHaveBeenCalled();
    expect(accessibility.settings()).toMatchObject({ contrast: true, textSize: 130 });
    expect(rootAttributes()).toEqual({ 'data-contrast': 'more', 'data-text-size': '130' });
  });

  it('follows the settings changed in another tab without storing them again', () => {
    const accessibility: SiteAccessibility = accessibilityOn('browser');
    accessibility.sync();
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify({ reducedMotion: true }));
    const write: MockInstance<Storage['setItem']> = vi.spyOn(Storage.prototype, 'setItem');

    window.dispatchEvent(new StorageEvent('storage', { key: ACCESSIBILITY_STORAGE_KEY }));
    expect(accessibility.settings().reducedMotion).toBe(true);
    expect(rootAttributes()).toEqual({ 'data-reduced-motion': '' });

    window.dispatchEvent(new StorageEvent('storage', { key: 'cadenway-theme' }));
    expect(write).not.toHaveBeenCalled();
  });

  it('stores two overlapping changes from two tabs in turn under the lock, so both survive', async () => {
    serialLocks();
    const tabA: SiteAccessibility = accessibilityOn('browser');
    tabA.sync();
    const injector: EnvironmentInjector = createEnvironmentInjector(
      [BrowserEnvironment, SiteAccessibility],
      TestBed.inject(EnvironmentInjector),
    );
    const tabB: SiteAccessibility = injector.get(SiteAccessibility);
    tabB.sync();

    tabA.setSwitch('reducedMotion', true);
    tabB.setSwitch('strongFocus', true);
    expect(tabA.settings().reducedMotion).toBe(true);
    expect(tabB.settings().strongFocus).toBe(true);
    expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).toBeNull();

    await vi.waitFor(() => {
      expect(JSON.parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) ?? 'null')).toMatchObject({
        reducedMotion: true,
        strongFocus: true,
      });
    });
    expect(tabB.settings()).toMatchObject({ reducedMotion: true, strongFocus: true });
    window.dispatchEvent(new StorageEvent('storage', { key: ACCESSIBILITY_STORAGE_KEY }));
    expect(tabA.settings()).toMatchObject({ reducedMotion: true, strongFocus: true });
    injector.destroy();
  });

  it('keeps a change waiting for the lock through another tab storage event, then stores it', async () => {
    serialLocks();
    const accessibility: SiteAccessibility = accessibilityOn('browser');
    accessibility.sync();

    accessibility.setSwitch('contrast', true);
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify({ reducedMotion: true }));
    window.dispatchEvent(new StorageEvent('storage', { key: ACCESSIBILITY_STORAGE_KEY }));
    expect(accessibility.settings()).toMatchObject({ contrast: true, reducedMotion: true });
    expect(rootAttributes()).toMatchObject({ 'data-contrast': 'more' });

    await vi.waitFor(() => {
      expect(JSON.parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) ?? 'null')).toMatchObject({
        contrast: true,
        reducedMotion: true,
      });
    });
    expect(accessibility.settings()).toMatchObject({ contrast: true, reducedMotion: true });
  });

  it('keeps a change the storage refused through another tab storage event, for the visit', () => {
    const accessibility: SiteAccessibility = accessibilityOn('browser');
    accessibility.sync();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

    accessibility.setSwitch('contrast', true);
    expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).toBeNull();
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify({ underlineLinks: true }));
    window.dispatchEvent(new StorageEvent('storage', { key: ACCESSIBILITY_STORAGE_KEY }));
    expect(accessibility.settings()).toMatchObject({ contrast: true, underlineLinks: true });
    expect(rootAttributes()).toMatchObject({
      'data-contrast': 'more',
      'data-underline-links': '',
    });
  });

  it('keeps a setting another tab stored when a tab still holding the older settings changes another', () => {
    const tabA: SiteAccessibility = accessibilityOn('browser');
    tabA.sync();
    const injector: EnvironmentInjector = createEnvironmentInjector(
      [BrowserEnvironment, SiteAccessibility],
      TestBed.inject(EnvironmentInjector),
    );
    const tabB: SiteAccessibility = injector.get(SiteAccessibility);
    tabB.sync();

    tabA.setSwitch('reducedMotion', true);
    expect(tabB.settings().reducedMotion).toBe(false);
    tabB.setSwitch('contrast', true);
    expect(JSON.parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) ?? 'null')).toMatchObject({
      reducedMotion: true,
      contrast: true,
    });
    expect(tabB.settings()).toMatchObject({ reducedMotion: true, contrast: true });

    window.dispatchEvent(new StorageEvent('storage', { key: ACCESSIBILITY_STORAGE_KEY }));
    expect(tabA.settings()).toMatchObject({ reducedMotion: true, contrast: true });
    expect(tabB.settings()).toMatchObject({ reducedMotion: true, contrast: true });
    injector.destroy();
  });
});
