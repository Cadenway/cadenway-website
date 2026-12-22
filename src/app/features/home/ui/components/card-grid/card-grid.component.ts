import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  type WritableSignal,
} from '@angular/core';

import { BrowserEnvironment } from '@core/browser';

/**
 * Component HomeCardGrid
 *
 * @description
 * Lays out the detail cards of a section. From 760 px it is a grid of six columns, so a card spans
 * three of them for a row of two and two for a row of three. On a phone the cards sit in one row
 * that scrolls sideways and snaps, the next one showing at the edge, which keeps the page short.
 *
 * While the row scrolls it takes the keyboard focus, so the arrow keys reach every card, and a link
 * that takes the focus brings its whole card into view: browsers leave a target that is partly
 * visible where it is. The section gives the row a role and a name, which say what the focus is on.
 * Each projected cell sets its own span and holds one card.
 */
@Component({
  selector: 'cw-home-card-grid',
  host: {
    class:
      'site-reveal mt-8 grid grid-cols-6 gap-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring max-[760px]:-mx-5 max-[760px]:snap-x max-[760px]:snap-mandatory max-[760px]:auto-cols-[84%] max-[760px]:grid-flow-col max-[760px]:grid-cols-none max-[760px]:gap-3 max-[760px]:overflow-x-auto max-[760px]:scroll-px-5 max-[760px]:px-5 max-[760px]:[scrollbar-width:none] min-[760px]:mt-16 max-[760px]:[&>*]:snap-start',
    '[attr.tabindex]': 'scrolls() ? 0 : null',
    '(focusin)': 'reveal($event)',
  },
  template: '<ng-content />',
})
export class HomeCardGrid {
  // #region Properties
  /**
   * Property browser
   *
   * @description
   * The browser, behind which the row's size is observed.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property host
   *
   * @description
   * Element that scrolls on a phone.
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

  /**
   * Property scrolls
   *
   * @description
   * Whether the cards are wider than the row, which then scrolls and takes the focus.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly scrolls: WritableSignal<boolean> = signal(false);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Starts observing the row after the first browser render.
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
   * Method reveal
   *
   * @description
   * Scrolls the row to the card whose content takes the focus from the keyboard, while the row
   * scrolls. A press focuses a link too, but moving the card then would take the link away from
   * under the pointer before the click.
   *
   * @param {FocusEvent} event - Focus event from the row or from one of its cards.
   */
  protected reveal(event: FocusEvent): void {
    const target: EventTarget | null = event.target;
    if (!this.scrolls() || !(target instanceof Element) || !target.matches(':focus-visible')) {
      return;
    }
    Array.from(this.host.nativeElement.children)
      .find((cell: Element): boolean => cell.contains(target))
      ?.scrollIntoView({ block: 'nearest', inline: 'start' });
  }

  /**
   * Method watch
   *
   * @description
   * Compares the cards with the row each time its width changes.
   */
  private watch(): void {
    const view: (Window & typeof globalThis) | null = this.browser.window as
      (Window & typeof globalThis) | null;
    if (view === null || typeof view.ResizeObserver !== 'function') return;
    const element: HTMLElement = this.host.nativeElement;
    const observer: ResizeObserver = new view.ResizeObserver(() => {
      this.scrolls.set(element.scrollWidth > element.clientWidth);
    });
    observer.observe(element);
    this.destroyRef.onDestroy(() => {
      observer.disconnect();
    });
  }
  // #endregion
}
