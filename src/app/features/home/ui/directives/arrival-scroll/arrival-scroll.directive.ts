import { ApplicationRef, DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { type Event as RouterEvent, Router, Scroll } from '@angular/router';
import { Subscription } from 'rxjs';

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
 * It lets go as soon as the visitor scrolls, clicks or types. Another navigation within the page
 * that is still growing, such as a second step back, replaces the target. A link followed there
 * keeps its smooth scroll when the page grows under it. The arrival ends once the page has kept its
 * height for `ARRIVAL_HOLD_MS` with nothing left to load, however long the network takes, whether the
 * target could be reached or not. From then on nothing is held: a link within the page scrolls to
 * its section and stays out of the way of whatever changes the page later.
 *
 * It does nothing on the first page load, whose prerendered HTML holds every drawing.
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
   * Ends the arrival, and stops with the page.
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

  /**
   * Property application
   *
   * @description
   * The application, which is not stable while a deferred part of the page is loading.
   *
   * @type {ApplicationRef}
   * @readonly
   */
  private readonly application: ApplicationRef = inject(ApplicationRef);

  /**
   * Property router
   *
   * @description
   * Tells what each navigation scrolls to.
   *
   * @type {Router}
   * @readonly
   */
  private readonly router: Router = inject(Router);

  /**
   * Property target
   *
   * @description
   * What the page is held on, a position, a section or neither; `null` before the router has
   * scrolled and once the visitor has taken over.
   *
   * @type {Scroll | null}
   */
  private target: Scroll | null = null;

  /**
   * Property behavior
   *
   * @description
   * How the page goes to its target: at once for the arrival itself and for a history step, as the
   * style sheet asks for a link followed within the page, whose smooth scroll would otherwise be cut
   * short; `null` before the arrival.
   *
   * @type {ScrollBehavior | null}
   */
  private behavior: ScrollBehavior | null = null;

  /**
   * Property loading
   *
   * @description
   * Whether a deferred part of the page is still loading.
   *
   * @type {boolean}
   */
  private loading: boolean = true;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Follows the arrival on a page the router renders after another one.
   *
   * @constructor
   */
  public constructor() {
    // `router.navigated` is already true here on a first load: the shell creates the page afterwards.
    if (!this.router.lastSuccessfulNavigation()?.previousNavigation) return;
    const view: (Window & typeof globalThis) | null = this.browser.window as
      (Window & typeof globalThis) | null;
    if (view === null || typeof view.ResizeObserver !== 'function') return;
    this.follow(view);
  }
  // #endregion

  // #region Methods
  /**
   * Method follow
   *
   * @description
   * Scrolls to the latest target each time the page changes height, until the page is complete or
   * closes.
   *
   * @param {Window} view - The browser window.
   */
  private follow(view: Window & typeof globalThis): void {
    const release: () => void = (): void => {
      this.target = null;
    };
    const arrival: Subscription = new Subscription(() => {
      release();
      observer.disconnect();
      for (const type of ARRIVAL_RELEASE_EVENTS) {
        view.removeEventListener(type, release, { capture: true });
      }
    });
    const observer: ResizeObserver = new view.ResizeObserver(() => {
      if (this.target !== null) this.returnTo(view, this.target);
      this.endOnceComplete(arrival);
    });
    observer.observe(this.host.nativeElement);
    for (const type of ARRIVAL_RELEASE_EVENTS) {
      view.addEventListener(type, release, { capture: true, passive: true });
    }
    arrival.add(
      this.router.events.subscribe((event: RouterEvent) => {
        if (!(event instanceof Scroll)) return;
        // Only a link has a `null` position: a history step without a stored one has `undefined`.
        this.behavior = this.behavior !== null && event.position === null ? 'auto' : 'instant';
        this.target = event;
      }),
    );
    arrival.add(
      this.application.isStable.subscribe((stable: boolean) => {
        this.loading = !stable;
      }),
    );
    this.destroyRef.onDestroy(() => {
      arrival.unsubscribe();
    });
  }

  /**
   * Method endOnceComplete
   *
   * @description
   * Ends the arrival after `ARRIVAL_HOLD_MS`, counted again from each change of height and for as
   * long as a part of the page is loading.
   *
   * @param {Subscription} arrival - The arrival to end.
   */
  private endOnceComplete(arrival: Subscription): void {
    this.timers.clear();
    this.timers.timeout(() => {
      if (this.loading) this.endOnceComplete(arrival);
      else arrival.unsubscribe();
    }, ARRIVAL_HOLD_MS);
  }

  /**
   * Method returnTo
   *
   * @description
   * Scrolls to a target: the position the visitor left, or the section of the link, which takes the
   * focus if nothing else has it. A section still to be drawn is left for the next change of height.
   *
   * @param {Window} view - The browser window.
   * @param {Scroll} target - What the router scrolled to.
   */
  private returnTo(view: Window, target: Scroll): void {
    // A history step to an entry older than this document has no stored position at all.
    const position: Scroll['position'] = target.position ?? null;
    if (position !== null) {
      view.scrollTo({ left: position[0], top: position[1], behavior: 'instant' });
      return;
    }
    const page: Document = view.document;
    const section: HTMLElement | null =
      target.anchor === null ? null : page.getElementById(target.anchor);
    if (section === null) return;
    section.scrollIntoView({ behavior: this.behavior ?? 'instant' });
    if (page.activeElement === page.body) section.focus({ preventScroll: true });
  }
  // #endregion
}
