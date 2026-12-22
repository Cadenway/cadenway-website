import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { type Event as RouterEvent, Router, Scroll } from '@angular/router';
import { filter, type Subscription, take } from 'rxjs';

import { BrowserEnvironment, BrowserTimers } from '@core/browser';
import { ARRIVAL_HOLD_MS, ARRIVAL_RELEASE_EVENTS } from './arrival-scroll.constants';

/**
 * Directive ArrivalScroll
 *
 * @description
 * Keeps a visitor who comes from another page of the site on what they asked for: the section of a
 * link such as Pricing in the header of the Help page, or the position they left when they go back.
 * The router scrolls there once, as soon as the page exists, but the drawings of the home page sit
 * in `@defer` blocks that only render a moment later in the browser and push the target thousands
 * of pixels down. Each time the page grows, the directive scrolls to the target again, at once. A
 * target that did not exist yet when the router looked for it, such as the comparison, also takes
 * the focus that the router would have given it.
 *
 * It lets go as soon as the visitor scrolls, clicks or types, and after `ARRIVAL_HOLD_MS` in any
 * case. The first page load needs nothing, since its prerendered HTML already has its full height,
 * and neither do links within the page, which keep their smooth scroll.
 */
@Directive({
  selector: '[cwArrivalScroll]',
  providers: [BrowserTimers],
  // An inline element has no size to observe.
  host: { class: 'block' },
})
export class ArrivalScroll {
  // #region Properties
  /**
   * Property browser
   *
   * @description
   * The browser, behind which the page is observed and scrolled.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property timers
   *
   * @description
   * Ends the hold, and stops with the page.
   *
   * @type {BrowserTimers}
   * @readonly
   */
  private readonly timers: BrowserTimers = inject(BrowserTimers);

  /**
   * Property host
   *
   * @description
   * The page, whose height is observed.
   *
   * @type {ElementRef<HTMLElement>}
   * @readonly
   */
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Property destroyRef
   *
   * @description
   * Lets go of the scroll position with the page.
   *
   * @type {DestroyRef}
   * @readonly
   */
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Waits for the router to scroll to the target of the navigation that opens the page. Later
   * navigations within the page are left alone.
   *
   * @constructor
   */
  public constructor() {
    const router: Router = inject(Router);
    // `router.navigated` is already true here on a first load: the shell creates the page afterwards.
    if (!router.lastSuccessfulNavigation()?.previousNavigation) return;
    const arrival: Subscription = router.events
      .pipe(
        filter((event: RouterEvent): event is Scroll => event instanceof Scroll),
        take(1),
      )
      .subscribe((event: Scroll) => {
        this.hold(event);
      });
    this.destroyRef.onDestroy(() => {
      arrival.unsubscribe();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method hold
   *
   * @description
   * Scrolls to the target each time the page changes height, until the visitor takes over.
   *
   * @param {Scroll} arrival - What the router scrolls to: a position, a section or the top.
   */
  private hold(arrival: Scroll): void {
    const view: (Window & typeof globalThis) | null = this.browser.window as
      (Window & typeof globalThis) | null;
    // A history step to an entry older than this document has no stored position at all.
    const position: Scroll['position'] = arrival.position ?? null;
    const anchor: Scroll['anchor'] = arrival.anchor;
    if (view === null || typeof view.ResizeObserver !== 'function') return;
    if (position === null && anchor === null) return;

    const observer: ResizeObserver = new view.ResizeObserver(() => {
      if (position !== null) {
        view.scrollTo({ left: position[0], top: position[1], behavior: 'instant' });
      } else if (anchor !== null) {
        const target: HTMLElement | null = view.document.getElementById(anchor);
        target?.scrollIntoView({ behavior: 'instant' });
        if (view.document.activeElement === view.document.body) {
          target?.focus({ preventScroll: true });
        }
      }
    });
    const release: () => void = (): void => {
      observer.disconnect();
      for (const type of ARRIVAL_RELEASE_EVENTS) {
        view.removeEventListener(type, release, { capture: true });
      }
    };
    for (const type of ARRIVAL_RELEASE_EVENTS) {
      view.addEventListener(type, release, { capture: true, passive: true });
    }
    observer.observe(this.host.nativeElement);
    this.timers.timeout(release, ARRIVAL_HOLD_MS);
    this.destroyRef.onDestroy(release);
  }
  // #endregion
}
