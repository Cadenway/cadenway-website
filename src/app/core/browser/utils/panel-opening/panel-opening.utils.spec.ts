import { Injector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationStart, Router, type Event as RouterEvent } from '@angular/router';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_TIMEOUT,
  LAZY_BRICK_STYLES_VERSION,
} from '../../constants/lazy-brick-styles/lazy-brick-styles.constants';
import { PanelOpening } from './panel-opening.utils';

/**
 * Interface OpeningSetup
 *
 * @description
 * An opening under test and the router events it follows.
 */
interface OpeningSetup {
  // #region Properties
  /**
   * Property opening
   *
   * @description
   * The opening under test.
   *
   * @type {PanelOpening}
   * @readonly
   */
  readonly opening: PanelOpening;

  /**
   * Property events
   *
   * @description
   * The router events the opening follows.
   *
   * @type {Subject<RouterEvent>}
   * @readonly
   */
  readonly events: Subject<RouterEvent>;
  // #endregion
}

/**
 * Function setUp
 *
 * @description
 * Creates an opening with a router whose events the test emits.
 *
 * @returns {OpeningSetup} The opening and the events.
 */
function setUp(): OpeningSetup {
  const events: Subject<RouterEvent> = new Subject<RouterEvent>();
  TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { events } }] });
  const opening: PanelOpening = runInInjectionContext(
    TestBed.inject(Injector),
    () => new PanelOpening(),
  );
  return { opening, events };
}

/**
 * Function loadStyles
 *
 * @description
 * Fires the load of the lazy bricks' stylesheet, which the test DOM never fetches.
 */
function loadStyles(): void {
  document.documentElement.style.setProperty(
    LAZY_BRICK_STYLES_SENTINEL,
    String(LAZY_BRICK_STYLES_VERSION),
  );
  for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
    link.dispatchEvent(new Event('load'));
  }
}

describe('PanelOpening', () => {
  afterEach(() => {
    vi.useRealTimers();
    for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
      link.remove();
    }
    TestBed.resetTestingModule();
  });

  it('is busy until both the code and the styles are ready, then opens', async () => {
    const { opening }: OpeningSetup = setUp();

    const opened: Promise<boolean> = opening.open();
    expect(opening.requested()).toBe(true);
    expect(opening.busy()).toBe(true);
    loadStyles();
    await Promise.resolve();
    expect(opening.busy()).toBe(true);
    opening.markCodeReady();

    await expect(opened).resolves.toBe(true);
    expect(opening.busy()).toBe(false);
    expect(opening.failed()).toBe(false);
  });

  it('gives up at the deadline when the code stalls, and a late arrival never opens on its own', async () => {
    vi.useFakeTimers();
    const { opening }: OpeningSetup = setUp();

    const stalled: Promise<boolean> = opening.open();
    loadStyles();
    await vi.advanceTimersByTimeAsync(LAZY_BRICK_STYLES_TIMEOUT);
    await expect(stalled).resolves.toBe(false);
    expect(opening.failed()).toBe(true);
    expect(opening.busy()).toBe(false);

    opening.markCodeReady();
    await vi.advanceTimersByTimeAsync(0);
    expect(opening.failed()).toBe(true);

    await expect(opening.open()).resolves.toBe(true);
    expect(opening.failed()).toBe(false);
  });

  it('drops the attempt in progress on a route change, without reporting a failure', async () => {
    const { opening, events }: OpeningSetup = setUp();

    const pending: Promise<boolean> = opening.open();
    events.next(new NavigationStart(1, '/privacy'));
    opening.markCodeReady();
    loadStyles();

    await expect(pending).resolves.toBe(false);
    expect(opening.busy()).toBe(false);
    expect(opening.failed()).toBe(false);
  });

  it('opens where the trigger kept the focus or lost it to nothing, never once the visitor focused another control', async () => {
    const { opening }: OpeningSetup = setUp();
    const trigger: HTMLButtonElement = document.createElement('button');
    const field: HTMLTextAreaElement = document.createElement('textarea');
    document.body.append(trigger, field);

    trigger.focus();
    const moved: Promise<boolean> = opening.open();
    field.focus();
    trigger.blur();
    loadStyles();
    opening.markCodeReady();
    await expect(moved).resolves.toBe(false);
    expect(document.activeElement).toBe(field);
    expect(opening.busy()).toBe(false);
    expect(opening.failed()).toBe(false);

    trigger.focus();
    await expect(opening.open()).resolves.toBe(true);

    const blurred: Promise<boolean> = opening.open();
    trigger.blur();
    await expect(blurred).resolves.toBe(true);
    trigger.remove();
    field.remove();
  });

  it('fails at once when the code reports a load error, and on every later attempt', async () => {
    const { opening }: OpeningSetup = setUp();

    const pending: Promise<boolean> = opening.open();
    opening.markCodeFailed();
    loadStyles();

    await expect(pending).resolves.toBe(false);
    expect(opening.failed()).toBe(true);

    const again: Promise<boolean> = opening.open();
    expect(opening.busy()).toBe(false);
    await expect(again).resolves.toBe(false);
  });
});
