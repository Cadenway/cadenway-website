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

describe('SiteTheme', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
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
