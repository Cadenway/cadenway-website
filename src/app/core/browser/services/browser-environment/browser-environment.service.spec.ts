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
    Reflect.deleteProperty(navigator, 'locks');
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
    expect(environment.hasLocks()).toBe(false);
    expect(environment.readItem('cadenway-theme')).toBeNull();
    expect(environment.writeItem('cadenway-theme', 'light')).toBe(false);
    expect(localStorage.getItem('cadenway-theme')).toBe('dark');
  });

  it('reads and writes the local storage in a browser', () => {
    const environment: BrowserEnvironment = environmentOn('browser');

    expect(environment.window).toBe(window);
    expect(environment.writeItem('cadenway-theme', 'dark')).toBe(true);
    expect(environment.readItem('cadenway-theme')).toBe('dark');
    expect(environment.removeItem('cadenway-theme')).toBe(true);
    expect(localStorage.getItem('cadenway-theme')).toBeNull();
  });

  it('answers like an empty storage when the browser refuses it', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const environment: BrowserEnvironment = environmentOn('browser');

    expect(environment.readItem('cadenway-theme')).toBeNull();
    expect(environment.writeItem('cadenway-theme', 'dark')).toBe(false);
    expect(environment.removeItem('cadenway-theme')).toBe(false);
  });

  it('runs an exclusive task at once where the Web Locks API is missing', async () => {
    const environment: BrowserEnvironment = environmentOn('browser');
    const task: Mock<(guarded: boolean) => void> = vi.fn();

    expect(environment.hasLocks()).toBe(false);
    const done: Promise<void> = environment.exclusive('cw-test', task);
    expect(task).toHaveBeenCalledExactlyOnceWith(false);
    await expect(done).resolves.toBeUndefined();
  });

  it('runs an exclusive task once the named lock is granted, or unguarded when refused', async () => {
    let grant: () => void = () => undefined;
    const request: Mock<(name: string, callback: () => void) => Promise<void>> = vi.fn(
      (_name: string, callback: () => void) =>
        new Promise<void>((resolve) => {
          grant = () => {
            callback();
            resolve();
          };
        }),
    );
    Object.defineProperty(navigator, 'locks', { configurable: true, value: { request } });
    const environment: BrowserEnvironment = environmentOn('browser');
    const task: Mock<(guarded: boolean) => void> = vi.fn();

    expect(environment.hasLocks()).toBe(true);
    const done: Promise<void> = environment.exclusive('cw-test', task);
    expect(request).toHaveBeenCalledWith('cw-test', expect.any(Function));
    expect(task).not.toHaveBeenCalled();
    grant();
    await done;
    expect(task).toHaveBeenCalledExactlyOnceWith(true);

    request.mockRejectedValueOnce(new DOMException('denied', 'SecurityError'));
    await environment.exclusive('cw-test', task);
    expect(task).toHaveBeenCalledTimes(2);
    expect(task).toHaveBeenLastCalledWith(false);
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

  it('reduces motion when the accessibility settings ask for it, whatever the system', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const environment: BrowserEnvironment = environmentOn('browser');

    expect(environment.prefersReducedMotion()).toBe(false);
    document.documentElement.setAttribute('data-reduced-motion', '');
    expect(environment.prefersReducedMotion()).toBe(true);
    document.documentElement.removeAttribute('data-reduced-motion');
    vi.unstubAllGlobals();
  });
});
