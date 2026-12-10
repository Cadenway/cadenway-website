import { Component, inject, PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from 'vitest';

import { BrowserTimers } from './browser-timers.service';

/**
 * Component TimerHost
 *
 * @description
 * Test host that provides its own timers, as a section does.
 */
@Component({ selector: 'cw-timer-host', template: '', providers: [BrowserTimers] })
class TimerHost {
  // #region Properties
  /**
   * Property timers
   *
   * @description
   * The timers bound to this host.
   *
   * @type {BrowserTimers}
   * @readonly
   */
  public readonly timers: BrowserTimers = inject(BrowserTimers);
  // #endregion
}

/**
 * Function hostOn
 *
 * @description
 * Creates the host on a platform: `browser` in a browser, `server` while prerendering.
 *
 * @param {'browser' | 'server'} platform - Platform id the host runs on.
 * @returns {ComponentFixture<TimerHost>} The host fixture.
 */
function hostOn(platform: 'browser' | 'server'): ComponentFixture<TimerHost> {
  TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
  return TestBed.createComponent(TimerHost);
}

describe('BrowserTimers', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('schedules nothing during prerender', () => {
    const tick: Mock<() => void> = vi.fn();
    const timers: BrowserTimers = hostOn('server').componentInstance.timers;

    timers.timeout(tick, 10);
    timers.interval(tick, 10);
    vi.advanceTimersByTime(100);

    expect(tick).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('runs timeouts once and intervals until cleared in a browser', () => {
    const once: Mock<() => void> = vi.fn();
    const repeated: Mock<() => void> = vi.fn();
    const timers: BrowserTimers = hostOn('browser').componentInstance.timers;

    timers.timeout(once, 10);
    timers.interval(repeated, 10);
    vi.advanceTimersByTime(35);
    timers.clear();
    vi.advanceTimersByTime(100);

    expect(once).toHaveBeenCalledTimes(1);
    expect(repeated).toHaveBeenCalledTimes(3);
  });

  it('clears every pending timer when the host is destroyed', () => {
    const tick: Mock<() => void> = vi.fn();
    const fixture: ComponentFixture<TimerHost> = hostOn('browser');

    fixture.componentInstance.timers.timeout(tick, 10);
    fixture.componentInstance.timers.interval(tick, 10);
    fixture.destroy();
    vi.advanceTimersByTime(100);

    expect(tick).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('starts no timer once the host is destroyed', () => {
    const tick: Mock<() => void> = vi.fn();
    const fixture: ComponentFixture<TimerHost> = hostOn('browser');
    const timers: BrowserTimers = fixture.componentInstance.timers;

    fixture.destroy();
    timers.timeout(tick, 10);
    timers.interval(tick, 10);
    vi.advanceTimersByTime(100);

    expect(tick).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
