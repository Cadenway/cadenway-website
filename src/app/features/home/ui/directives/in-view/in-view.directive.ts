import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

import { BrowserEnvironment } from '@core/browser';

/**
 * Directive InView
 *
 * @description
 * Lets a drawing play its short animation the first time a visitor reaches it. After the first
 * browser render, an element still below the viewport takes the `data-waiting` attribute, which the
 * drawing's utilities read as "before the animation"; when a quarter of it (or of the viewport) is
 * in view, `data-seen` replaces it for good and the animation plays once.
 *
 * The prerendered page, a visitor without JavaScript, one who asked to reduce motion and an element
 * already in view on arrival keep the drawing at rest: neither attribute is set.
 *
 * It sits on an element outside the `@defer (hydrate never)` block that holds the drawing, so the
 * drawing itself never hydrates and costs no script.
 */
@Directive({ selector: '[cwInView]' })
export class InView {
  // #region Properties
  /**
   * Property browser
   *
   * @description
   * The browser, behind which the viewport and the motion preference are read.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property host
   *
   * @description
   * Element that carries the attributes.
   *
   * @type {ElementRef<HTMLElement>}
   * @readonly
   */
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Property destroyRef
   *
   * @description
   * Stops the observer with the element.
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
   * Starts watching after the first browser render.
   *
   * @constructor
   */
  public constructor() {
    afterNextRender(() => {
      this.watch();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method watch
   *
   * @description
   * Sets the waiting state and observes the element until it comes into view.
   */
  private watch(): void {
    const view: (Window & typeof globalThis) | null = this.browser.window as
      (Window & typeof globalThis) | null;
    const element: HTMLElement = this.host.nativeElement;
    if (view === null || typeof view.IntersectionObserver !== 'function') return;
    if (this.browser.prefersReducedMotion()) return;
    if (element.getBoundingClientRect().top < view.innerHeight) return;
    element.setAttribute('data-waiting', '');
    const observer: IntersectionObserver = new view.IntersectionObserver(
      (entries: IntersectionObserverEntry[]) => {
        if (!entries.some((entry: IntersectionObserverEntry) => entry.isIntersecting)) return;
        observer.disconnect();
        element.removeAttribute('data-waiting');
        element.setAttribute('data-seen', '');
      },
      { rootMargin: '0px 0px -25% 0px' },
    );
    observer.observe(element);
    this.destroyRef.onDestroy(() => {
      observer.disconnect();
    });
  }
  // #endregion
}
