import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import { SITE_THEME_STORAGE_KEY, SiteTheme } from './site-theme.service';

/**
 * Function themeOn
 *
 * @description
 * Creates the service for a platform: `browser` in a browser, `server` while prerendering.
 *
 * @param {'browser' | 'server'} platform - Platform id the service runs on.
 * @returns {SiteTheme} The service.
 */
function themeOn(platform: 'browser' | 'server'): SiteTheme {
  TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
  return TestBed.inject(SiteTheme);
}

/**
 * Interface TransitionSpies
 *
 * @description
 * Spies standing in for the View Transitions API of the test document.
 */
interface TransitionSpies {
  // #region Properties
  /**
   * Property start
   *
   * @description
   * `document.startViewTransition`.
   *
   * @type {MockInstance<(update: () => unknown) => unknown>}
   * @readonly
   */
  readonly start: MockInstance<(update: () => unknown) => unknown>;

  /**
   * Property animate
   *
   * @description
   * `animate` of the root element, which draws the reveal.
   *
   * @type {MockInstance<(...args: unknown[]) => unknown>}
   * @readonly
   */
  readonly animate: MockInstance<(...args: unknown[]) => unknown>;
  // #endregion
}

/**
 * Function stubViewTransitions
 *
 * @description
 * Gives the test document the View Transitions API: `startViewTransition` runs its update a
 * microtask later, as a browser does once it captured the old page, and the root element gets an
 * `animate` spy, which jsdom lacks.
 *
 * @returns {TransitionSpies} The spies.
 */
function stubViewTransitions(): TransitionSpies {
  const start: MockInstance<(update: () => unknown) => unknown> = vi.fn((update: () => unknown) => {
    const updated: Promise<unknown> = Promise.resolve().then(update);
    return {
      updateCallbackDone: updated.then(() => undefined),
      ready: updated.then(() => undefined),
      finished: updated.then(() => undefined),
      skipTransition: vi.fn(),
    };
  });
  const animate: MockInstance<(...args: unknown[]) => unknown> = vi.fn();
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start });
  Object.defineProperty(document.documentElement, 'animate', {
    configurable: true,
    value: animate,
  });
  return { start, animate };
}

/**
 * Function settle
 *
 * @description
 * Lets the stubbed transitions run their updates and their reveal.
 *
 * @returns {Promise<void>} Settles after the pending microtasks and one macrotask.
 */
async function settle(): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });
}

describe('SiteTheme', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    Reflect.deleteProperty(document, 'startViewTransition');
    Reflect.deleteProperty(document.documentElement, 'animate');
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-reduced-motion');
    TestBed.resetTestingModule();
  });

  it('starts light and adopts the theme the inline script applied', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    const theme: SiteTheme = themeOn('browser');

    expect(theme.theme()).toBe('light');
    theme.sync();
    expect(theme.theme()).toBe('dark');
  });

  it('toggles the root attribute and stores the choice', () => {
    const theme: SiteTheme = themeOn('browser');
    theme.sync();

    theme.toggle();
    expect(theme.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(SITE_THEME_STORAGE_KEY)).toBe('dark');

    theme.toggle();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem(SITE_THEME_STORAGE_KEY)).toBe('light');
  });

  it('reveals the new theme from the given origin with a view transition', async () => {
    const { start, animate }: TransitionSpies = stubViewTransitions();
    const theme: SiteTheme = themeOn('browser');
    theme.sync();

    theme.toggle({ x: 12, y: 34 });
    expect(start).toHaveBeenCalledTimes(1);
    expect(document.documentElement.hasAttribute('data-cw-theme-transition')).toBe(true);
    await settle();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(SITE_THEME_STORAGE_KEY)).toBe('dark');
    expect(animate).toHaveBeenCalledWith(
      expect.objectContaining({
        clipPath: ['circle(0% at 12px 34px)', 'circle(150% at 12px 34px)'],
      }),
      expect.objectContaining({ pseudoElement: '::view-transition-new(root)' }),
    );
    expect(document.documentElement.hasAttribute('data-cw-theme-transition')).toBe(false);
  });

  it('switches at once, without a transition, under the site Reduce motion setting', () => {
    const { start }: TransitionSpies = stubViewTransitions();
    document.documentElement.setAttribute('data-reduced-motion', '');
    const theme: SiteTheme = themeOn('browser');
    theme.sync();

    theme.toggle({ x: 12, y: 34 });

    expect(start).not.toHaveBeenCalled();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(theme.theme()).toBe('dark');
  });

  it('ends where it started after two quick presses during a transition', async () => {
    stubViewTransitions();
    const theme: SiteTheme = themeOn('browser');
    theme.sync();

    theme.toggle();
    theme.toggle();
    await settle();

    expect(theme.theme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem(SITE_THEME_STORAGE_KEY)).toBe('light');
  });

  it('shows the theme stored last when another tab writes during a transition', async () => {
    stubViewTransitions();
    const theme: SiteTheme = themeOn('browser');
    theme.sync();

    theme.toggle();
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'light');
    window.dispatchEvent(
      new StorageEvent('storage', { key: SITE_THEME_STORAGE_KEY, newValue: 'light' }),
    );
    await settle();

    expect(localStorage.getItem(SITE_THEME_STORAGE_KEY)).toBe('dark');
    expect(theme.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('follows the theme chosen in another tab without storing it again', () => {
    const theme: SiteTheme = themeOn('browser');
    theme.sync();
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'dark');
    const write: MockInstance<Storage['setItem']> = vi.spyOn(Storage.prototype, 'setItem');

    window.dispatchEvent(
      new StorageEvent('storage', { key: SITE_THEME_STORAGE_KEY, newValue: 'dark' }),
    );

    expect(theme.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(write).not.toHaveBeenCalled();
  });

  it('still switches the page when the browser refuses storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const theme: SiteTheme = themeOn('browser');

    theme.toggle();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(theme.theme()).toBe('dark');
  });

  it('changes nothing during prerender', () => {
    const theme: SiteTheme = themeOn('server');

    theme.sync();
    theme.toggle();
    expect(theme.theme()).toBe('light');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
});
