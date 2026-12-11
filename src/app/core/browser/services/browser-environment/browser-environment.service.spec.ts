import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, type Mock, vi } from 'vitest';

import { BrowserEnvironment } from './browser-environment.service';

/**
 * Function environmentOn
 *
 * @description
 * Creates the service for a platform: `browser` in a browser, `server` while prerendering.
 *
 * @param {'browser' | 'server'} platform - Platform id the service runs on.
 * @returns {BrowserEnvironment} The service.
 */
function environmentOn(platform: 'browser' | 'server'): BrowserEnvironment {
  TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
  return TestBed.inject(BrowserEnvironment);
}

describe('BrowserEnvironment', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('answers neutral values without touching the globals during prerender', () => {
    localStorage.setItem('cadenway-theme', 'dark');
    const environment: BrowserEnvironment = environmentOn('server');

    expect(environment.isBrowser).toBe(false);
    expect(environment.window).toBeNull();
    expect(environment.prefersReducedMotion()).toBe(false);
    expect(environment.mediaQuery('(min-width: 768px)')).toBeNull();
    expect(environment.scrollY()).toBe(0);
    expect(environment.readItem('cadenway-theme')).toBeNull();
    environment.writeItem('cadenway-theme', 'light');
    expect(localStorage.getItem('cadenway-theme')).toBe('dark');
  });

  it('reads and writes the local storage in a browser', () => {
    const environment: BrowserEnvironment = environmentOn('browser');

    expect(environment.window).toBe(window);
    environment.writeItem('cadenway-theme', 'dark');
    expect(environment.readItem('cadenway-theme')).toBe('dark');
  });

  it('answers like an empty storage when the browser refuses it', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const environment: BrowserEnvironment = environmentOn('browser');

    expect(environment.readItem('cadenway-theme')).toBeNull();
    expect(() => {
      environment.writeItem('cadenway-theme', 'dark');
    }).not.toThrow();
  });

  it('evaluates the reduced-motion preference with matchMedia', () => {
    const matchMedia: Mock<(query: string) => { matches: boolean }> = vi.fn((query: string) => ({
      matches: query.includes('reduce'),
    }));
    vi.stubGlobal('matchMedia', matchMedia);
    const environment: BrowserEnvironment = environmentOn('browser');

    expect(environment.prefersReducedMotion()).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
    vi.unstubAllGlobals();
  });
});
