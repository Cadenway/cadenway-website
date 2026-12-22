import { Component, PendingTasks, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { type Event as RouterEvent, NavigationEnd, Router, Scroll } from '@angular/router';
import { Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ARRIVAL_HOLD_MS } from './arrival-scroll.constants';
import { ArrivalScroll } from './arrival-scroll.directive';

/**
 * Component Host
 *
 * @description
 * A page with one section, as the home page.
 */
@Component({
  imports: [ArrivalScroll],
  template:
    '<main cwArrivalScroll><section id="pricing" tabindex="-1"></section><button>Menu</button></main>',
})
class Host {}

describe('ArrivalScroll', () => {
  let grow: (() => void) | undefined;
  let disconnect: ReturnType<typeof vi.fn>;
  let scrollIntoView: ReturnType<typeof vi.fn>;
  let scrollTo: ReturnType<typeof vi.fn>;
  let events: Subject<RouterEvent>;

  /**
   * Function arrive
   *
   * @description
   * Renders the page and lets the router scroll to its target.
   *
   * @param {[number, number] | null | undefined} position - Position a history step returns to,
   * `undefined` when the router has none for that entry.
   * @param {string | null} anchor - Fragment of the link followed.
   * @param {boolean} navigated - Whether another page of the site was shown before.
   * @returns {Promise<ComponentFixture<Host>>} The rendered page.
   */
  async function arrive(
    position: [number, number] | null | undefined,
    anchor: string | null,
    navigated: boolean = true,
  ): Promise<ComponentFixture<Host>> {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Router,
          useValue: {
            events,
            // The router has navigated by the time the page exists, on a first load too.
            navigated: true,
            lastSuccessfulNavigation: signal({ previousNavigation: navigated ? {} : null }),
          },
        },
      ],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement as HTMLElement);
    await fixture.whenStable();
    events.next(
      new Scroll(new NavigationEnd(2, '/', '/'), position as [number, number] | null, anchor),
    );
    return fixture;
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    grow = undefined;
    events = new Subject<RouterEvent>();
    disconnect = vi.fn();
    scrollIntoView = vi.fn();
    scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        // #region Properties
        /**
         * Property disconnect
         *
         * @description
         * Stops the observer.
         *
         * @type {ReturnType<typeof vi.fn>}
         * @readonly
         */
        public readonly disconnect: ReturnType<typeof vi.fn> = disconnect;

        /**
         * Property observe
         *
         * @description
         * Starts the observer.
         *
         * @type {ReturnType<typeof vi.fn>}
         * @readonly
         */
        public readonly observe: ReturnType<typeof vi.fn> = vi.fn();
        // #endregion

        // #region Constructor
        /**
         * Constructor
         *
         * @description
         * Keeps the callback for the test.
         *
         * @constructor
         *
         * @param {() => void} callback - Callback of the directive.
         */
        public constructor(callback: () => void) {
          grow = callback;
        }
        // #endregion
      },
    );
    // jsdom has no `scrollIntoView`.
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  });

  it('returns to the section of the link each time the page grows', async () => {
    await arrive(null, 'pricing');

    grow?.();
    grow?.();

    expect(scrollIntoView).toHaveBeenCalledTimes(2);
    expect(scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'instant' });
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById('pricing'));
  });

  it('gives the focus to a section the router did not find, and leaves any other focus', async () => {
    await arrive(null, 'pricing');
    expect(document.activeElement).toBe(document.body);

    grow?.();
    expect(document.activeElement).toBe(document.getElementById('pricing'));

    const button: HTMLButtonElement | null = document.querySelector('button');
    button?.focus();
    grow?.();
    expect(document.activeElement).toBe(button);
  });

  it('returns to the position a history step goes back to', async () => {
    await arrive([0, 9000], null);

    grow?.();

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ left: 0, top: 9000, behavior: 'instant' });
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('returns to the section of a history entry the router has no position for', async () => {
    await arrive(undefined, 'pricing');

    grow?.();

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ behavior: 'instant' });
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it.each(['wheel', 'touchstart', 'pointerdown', 'keydown', 'click'])(
    'lets go when the visitor takes over with %s',
    async (type: string) => {
      await arrive(null, 'pricing');
      grow?.();

      window.dispatchEvent(new Event(type));
      grow?.();

      expect(scrollIntoView).toHaveBeenCalledOnce();
    },
  );

  it('ends once the page has kept its height for a few seconds, and when it closes', async () => {
    const fixture: ComponentFixture<Host> = await arrive(null, 'pricing');

    grow?.();
    vi.advanceTimersByTime(ARRIVAL_HOLD_MS - 1);
    grow?.();
    vi.advanceTimersByTime(ARRIVAL_HOLD_MS - 1);
    expect(disconnect).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(disconnect).toHaveBeenCalledOnce();
    fixture.destroy();

    TestBed.resetTestingModule();
    disconnect.mockClear();
    const next: ComponentFixture<Host> = await arrive(null, 'pricing');
    next.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(events.observed).toBe(false);
  });

  it('lasts as long as a part of the page is loading', async () => {
    const fixture: ComponentFixture<Host> = await arrive([0, 9000], 'compare');
    const loaded: () => void = TestBed.inject(PendingTasks).add();

    grow?.();
    vi.advanceTimersByTime(10 * ARRIVAL_HOLD_MS);
    expect(disconnect).not.toHaveBeenCalled();

    loaded();
    await fixture.whenStable();
    grow?.();
    expect(scrollTo).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(ARRIVAL_HOLD_MS);
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('waits for a section the network brings late, then holds it as any other', async () => {
    const fixture: ComponentFixture<Host> = await arrive(null, 'compare');

    grow?.();
    expect(scrollIntoView).not.toHaveBeenCalled();

    const late: HTMLElement = document.createElement('section');
    late.id = 'compare';
    late.tabIndex = -1;
    (fixture.nativeElement as HTMLElement).append(late);
    grow?.();
    expect(scrollIntoView.mock.contexts).toEqual([late]);
    expect(document.activeElement).toBe(late);
  });

  it('follows a second step back on a page that is still growing, even from the keyboard', async () => {
    await arrive([0, 9000], 'pricing');
    grow?.();

    window.dispatchEvent(new Event('keydown'));
    events.next(new Scroll(new NavigationEnd(3, '/', '/'), [0, 400], null));
    grow?.();

    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 400, behavior: 'instant' });
  });

  it('leaves its smooth scroll to a link followed on a page that is still growing', async () => {
    await arrive(null, 'pricing');
    grow?.();

    window.dispatchEvent(new Event('click'));
    events.next(new Scroll(new NavigationEnd(3, '/#pricing', '/#pricing'), null, 'pricing'));
    grow?.();

    expect(scrollIntoView).toHaveBeenCalledTimes(2);
    expect(scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'auto' });

    events.next(
      new Scroll(
        new NavigationEnd(4, '/#pricing', '/#pricing'),
        undefined as unknown as null,
        'pricing',
      ),
    );
    grow?.();
    expect(scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'instant' });
  });

  it('leaves a page opened at its top alone', async () => {
    await arrive(null, null);

    grow?.();

    expect(scrollTo).not.toHaveBeenCalled();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('leaves the first page load and the links followed after the arrival alone', async () => {
    await arrive(null, 'pricing', false);
    expect(grow).toBeUndefined();
    expect(events.observed).toBe(false);

    TestBed.resetTestingModule();
    await arrive(null, 'pricing');
    grow?.();
    vi.advanceTimersByTime(ARRIVAL_HOLD_MS);
    expect(events.observed).toBe(false);
  });
});
