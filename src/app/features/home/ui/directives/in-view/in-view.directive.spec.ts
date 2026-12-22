import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { InView } from './in-view.directive';

/**
 * Component Host
 *
 * @description
 * An element that takes the directive, as the sections do.
 */
@Component({ imports: [InView], template: '<div cwInView></div>' })
class Host {}

/**
 * Interface Observed
 *
 * @description
 * What the stubbed observer saw.
 */
interface Observed {
  // #region Properties
  /**
   * Property report
   *
   * @description
   * Reports the element as entering the viewport, or as still outside.
   *
   * @type {(isIntersecting: boolean) => void}
   * @readonly
   */
  readonly report: (isIntersecting: boolean) => void;

  /**
   * Property disconnect
   *
   * @description
   * Whether the observer was disconnected.
   *
   * @type {ReturnType<typeof vi.fn>}
   * @readonly
   */
  readonly disconnect: ReturnType<typeof vi.fn>;
  // #endregion
}

/**
 * Constant observers
 *
 * @description
 * Observers created during a test, in order.
 *
 * @type {Observed[]}
 */
const observers: Observed[] = [];

/**
 * Function elementAt
 *
 * @description
 * Renders the host with an element at a distance from the top of the viewport.
 *
 * @param {number} top - Distance in pixels.
 * @param {boolean} reduced - Whether the visitor asked to reduce motion.
 * @returns {Promise<HTMLElement>} The element.
 */
async function elementAt(top: number, reduced: boolean = false): Promise<HTMLElement> {
  observers.length = 0;
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  vi.stubGlobal(
    'IntersectionObserver',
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
      public readonly disconnect: ReturnType<typeof vi.fn> = vi.fn();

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
       * @param {unknown} callback - Callback of the directive.
       */
      public constructor(callback: IntersectionObserverCallback) {
        observers.push({
          report: (isIntersecting: boolean): void => {
            callback(
              [{ isIntersecting } as IntersectionObserverEntry],
              this as unknown as IntersectionObserver,
            );
          },
          disconnect: this.disconnect,
        });
      }
      // #endregion
    },
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect);
  const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
  await fixture.whenStable();
  return (fixture.nativeElement as HTMLElement).firstElementChild as HTMLElement;
}

describe('InView', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    // jsdom has no `matchMedia`: restoring it leaves an own `undefined` property behind.
    Reflect.deleteProperty(globalThis, 'matchMedia');
  });

  it('marks an element below the viewport as waiting, then as seen once it enters', async () => {
    const element: HTMLElement = await elementAt(5000);

    expect(element.hasAttribute('data-waiting')).toBe(true);
    expect(element.hasAttribute('data-seen')).toBe(false);

    observers[0]?.report(false);
    expect(element.hasAttribute('data-waiting')).toBe(true);

    observers[0]?.report(true);
    expect(element.hasAttribute('data-waiting')).toBe(false);
    expect(element.hasAttribute('data-seen')).toBe(true);
    expect(observers[0]?.disconnect).toHaveBeenCalledOnce();
  });

  it('leaves an element already on screen in its resting state', async () => {
    const element: HTMLElement = await elementAt(0);

    expect(observers).toHaveLength(0);
    expect(element.getAttributeNames()).not.toContain('data-waiting');
    expect(element.getAttributeNames()).not.toContain('data-seen');
  });

  it('leaves every element in its resting state when motion is reduced', async () => {
    const element: HTMLElement = await elementAt(5000, true);

    expect(observers).toHaveLength(0);
    expect(element.getAttributeNames()).not.toContain('data-waiting');
  });
});
