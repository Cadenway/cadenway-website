import { CurrencyPipe, formatNumber } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  inject,
  linkedSignal,
  LOCALE_ID,
  type Signal,
  signal,
  type WritableSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwButton } from '@cadenway/ui/components/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorArrowRightBold, phosphorPulseBold } from '@ng-icons/phosphor-icons/bold';

import { SiteAccessibility } from '@core/accessibility';
import { WebappLinks } from '@core/webapp';
import {
  PLAN_CATALOG,
  type PlanPrice,
} from '../../../constants/plan-catalog/plan-catalog.constants';
import { HomeLiveSidebar } from './live-sidebar/live-sidebar.component';
import { HomeLiveToolbar } from './live-toolbar/live-toolbar.component';
import { HomeLiveWindow } from './live-window/live-window.component';

/**
 * Component HomeHero
 *
 * @description
 * First section of the home page (`#top`, labelled by its `h1`): the promise, the lede, the call
 * to create a free workspace in the web application, a link to the views section, the fine print
 * on prices and the live app window.
 *
 * The heading is the largest contentful paint and has no entrance animation. The text and the app
 * window's frame (a visually hidden `figcaption`, the decorative sidebar, the toolbar with the
 * pause button and the feed heading) hydrate with the page. Only the live list and feed sit in a
 * `@defer (hydrate on viewport)` block, whose prerendered HTML shows them at rest. The hero owns the
 * paused state: the toolbar toggles it and the live window reads it, so a press on the pause button
 * applies at once, even while the live window's chunk is still loading. The demo pauses by itself
 * whenever motion is to be reduced (`SiteAccessibility.motionReduced`: the site's Reduce motion
 * setting or the system preference, followed while the page is open) and plays again when that
 * ends; the pause button stays and shows that state, so a visitor may still play the demo.
 * The fine print reads the free seat limit and the Pro prices from `PLAN_CATALOG` and formats the
 * euro amounts for the locale of the build ("€5" in English, "5 €" in French).
 */
@Component({
  selector: 'cw-home-hero',
  imports: [CwButton, HomeLiveSidebar, HomeLiveToolbar, HomeLiveWindow, NgIcon, RouterLink],
  providers: [provideIcons({ phosphorArrowRightBold, phosphorPulseBold })],
  templateUrl: './hero.component.html',
})
export class HomeHero {
  // #region Properties
  /**
   * Property localeId
   *
   * @description
   * Locale id of the build, which formats the amounts of the fine print.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property signUpAddress
   *
   * @description
   * Sign-up screen of the web application, in the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly signUpAddress: string = inject(WebappLinks).signUpAddress();

  /**
   * Property accessibility
   *
   * @description
   * The accessibility settings, whose motion preference pauses the live demo.
   *
   * @type {SiteAccessibility}
   * @readonly
   */
  private readonly accessibility: SiteAccessibility = inject(SiteAccessibility);

  /**
   * Property pausedByVisitor
   *
   * @description
   * Whether the visitor paused the demo with the toolbar's button. A change of the motion
   * preference never clears it.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly pausedByVisitor: WritableSignal<boolean> = signal(false);

  /**
   * Property resumedDespiteMotion
   *
   * @description
   * Whether the visitor pressed Resume while motion is to be reduced. It goes back to false each
   * time either preference changes, the site's Reduce motion setting or the device's, even when
   * the other one already reduced motion: a visitor who turns the site setting on after resuming
   * under the device preference asks again for less motion, so the demo pauses again.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly resumedDespiteMotion: WritableSignal<boolean> = linkedSignal<string, boolean>({
    source: () =>
      `${String(this.accessibility.settings().reducedMotion)}:${String(this.accessibility.systemMotionReduced())}`,
    computation: () => false,
  });

  /**
   * Property paused
   *
   * @description
   * Whether the live demo is paused: by the visitor (`pausedByVisitor`), or because motion is to
   * be reduced, unless the visitor resumed it since. False on the prerender and the first browser
   * render.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly paused: Signal<boolean> = computed(
    () =>
      this.pausedByVisitor() ||
      (this.accessibility.motionReduced() && !this.resumedDespiteMotion()),
  );

  /**
   * Property finePrint
   *
   * @description
   * Line under the calls to action: the free plan's member limit, then the Pro price per member
   * and per month billed yearly, and billed monthly.
   *
   * @type {string}
   * @readonly
   */
  protected readonly finePrint: string = this.buildFinePrint();
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * After the first browser render, follows the stored accessibility settings and the system's
   * motion preference (`SiteAccessibility.sync()`, which the header also calls), so the demo
   * pauses when motion is to be reduced.
   *
   * @constructor
   */
  public constructor() {
    afterNextRender(() => {
      this.accessibility.sync();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method setPaused
   *
   * @description
   * Records a press on the toolbar's pause button: a pause holds until the visitor resumes, and a
   * resume plays the demo even while motion is to be reduced.
   *
   * @param {boolean} paused - Whether the visitor asked to pause.
   */
  protected setPaused(paused: boolean): void {
    this.pausedByVisitor.set(paused);
    this.resumedDespiteMotion.set(!paused && this.accessibility.motionReduced());
  }

  /**
   * Method buildFinePrint
   *
   * @description
   * Writes the fine print from the plan catalog in the language of the build.
   *
   * @returns {string} The translated fine print.
   */
  private buildFinePrint(): string {
    const seats: string = formatNumber(
      PLAN_CATALOG.free.limits.seatLimit ?? 0,
      this.localeId,
      '1.0-0',
    );
    const yearly: string = this.euros(PLAN_CATALOG.team.prices.year);
    const monthly: string = this.euros(PLAN_CATALOG.team.prices.month);
    return $localize`:@@home.hero.fine-print:Free up to ${seats}:SEATS: members. Then ${yearly}:YEARLY_PRICE: per member per month billed annually, or ${monthly}:MONTHLY_PRICE: billed monthly.`;
  }

  /**
   * Method euros
   *
   * @description
   * Formats a monthly price per seat in whole currency units, with the locale's symbol placement.
   *
   * @param {PlanPrice | undefined} price - The price, absent when the catalog has none.
   * @returns {string} The formatted amount, such as `€5` or `5 €`.
   */
  private euros(price: PlanPrice | undefined): string {
    return (
      new CurrencyPipe(this.localeId).transform(
        (price?.monthlyUnitAmountMinorUnits ?? 0) / 100,
        price?.currency ?? 'EUR',
        'symbol-narrow',
        '1.0-2',
      ) ?? ''
    );
  }
  // #endregion
}
