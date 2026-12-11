import { CurrencyPipe, formatNumber } from '@angular/common';
import { Component, inject, LOCALE_ID, signal, type WritableSignal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorPlusBold } from '@ng-icons/phosphor-icons/bold';

import {
  PLAN_CATALOG,
  type PlanPrice,
} from '../../../../constants/plan-catalog/plan-catalog.constants';
import { HOME_FAQ_ENTRIES, type HomeFaqEntryId } from './faq-accordion.constants';

/**
 * Component HomeFaqAccordion
 *
 * @description
 * The questions of the home FAQ, one open at a time as in the mockup: the first answer is open when
 * the page loads, a question opens its answer and closes the open one, and a click on the open
 * question closes it. Each question is an `h3` holding a button with `aria-expanded` and
 * `aria-controls`; its answer is a `region` labelled by that button. The plus icon turns 45 degrees
 * on the open question, without transition under `prefers-reduced-motion: reduce`.
 *
 * Every answer is in the prerendered HTML. A closed answer carries `hidden="until-found"` rather
 * than being left out or `display: none`: crawlers and readers without JavaScript get its text, and
 * the browser's find-in-page reveals a match before hydration. Without JavaScript, a rule of `styles.css`
 * shows every closed answer, since the questions cannot open them. When the browser reveals an answer
 * that way after hydration (`beforematch`), it becomes the open question, so the state, the icon
 * and `aria-expanded` follow.
 *
 * The answers read the plan names, the free plan's member and storage limits and the Pro prices
 * from `PLAN_CATALOG`, formatted for the locale of the build; the months the yearly price saves are
 * computed from the two Pro prices.
 */
@Component({
  selector: 'cw-home-faq-accordion',
  imports: [NgIcon],
  providers: [provideIcons({ phosphorPlusBold })],
  templateUrl: './faq-accordion.component.html',
})
export class HomeFaqAccordion {
  // #region Properties
  /**
   * Property localeId
   *
   * @description
   * Locale id of the build, which formats the numbers and amounts of the answers.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property entries
   *
   * @description
   * The questions, in page order.
   *
   * @type {readonly HomeFaqEntryId[]}
   * @readonly
   */
  protected readonly entries: readonly HomeFaqEntryId[] = HOME_FAQ_ENTRIES;

  /**
   * Property openEntry
   *
   * @description
   * The question whose answer is shown, or `null` once the visitor closed it; the first question
   * when the page loads.
   *
   * @type {WritableSignal<HomeFaqEntryId | null>}
   * @readonly
   */
  protected readonly openEntry: WritableSignal<HomeFaqEntryId | null> =
    signal<HomeFaqEntryId | null>('free-plan');

  /**
   * Property freePlanName
   *
   * @description
   * Display name of the free plan.
   *
   * @type {string}
   * @readonly
   */
  protected readonly freePlanName: string = PLAN_CATALOG.free.name;

  /**
   * Property teamPlanName
   *
   * @description
   * Display name of the self-service paid plan.
   *
   * @type {string}
   * @readonly
   */
  protected readonly teamPlanName: string = PLAN_CATALOG.team.name;

  /**
   * Property freeSeats
   *
   * @description
   * Members the free plan includes, formatted for the locale.
   *
   * @type {string}
   * @readonly
   */
  protected readonly freeSeats: string = formatNumber(
    PLAN_CATALOG.free.limits.seatLimit ?? 0,
    this.localeId,
    '1.0-0',
  );

  /**
   * Property freeStorage
   *
   * @description
   * Storage the free plan includes, in decimal gigabytes formatted for the locale (the unit is part
   * of the translated message).
   *
   * @type {string}
   * @readonly
   */
  protected readonly freeStorage: string = formatNumber(
    (PLAN_CATALOG.free.limits.storageByteLimit ?? 0) / 1_000_000_000,
    this.localeId,
    '1.0-1',
  );

  /**
   * Property yearlyPrice
   *
   * @description
   * Pro price per member and per month billed yearly, such as `€5` or `5 €`.
   *
   * @type {string}
   * @readonly
   */
  protected readonly yearlyPrice: string = this.euros(PLAN_CATALOG.team.prices.year);

  /**
   * Property monthlyPrice
   *
   * @description
   * Pro price per member and per month billed monthly, such as `€6` or `6 €`.
   *
   * @type {string}
   * @readonly
   */
  protected readonly monthlyPrice: string = this.euros(PLAN_CATALOG.team.prices.month);

  /**
   * Property freeMonths
   *
   * @description
   * Whole months a year billed yearly saves against twelve monthly payments: two with 60 EUR a year
   * against 6 EUR a month.
   *
   * @type {number}
   * @readonly
   */
  protected readonly freeMonths: number = this.monthsSaved();
  // #endregion

  // #region Methods
  /**
   * Method toggle
   *
   * @description
   * Opens the answer of a question and closes the open one, or closes the answer when it is the open
   * one.
   *
   * @param {HomeFaqEntryId} entry - The question clicked.
   */
  protected toggle(entry: HomeFaqEntryId): void {
    this.openEntry.update((open: HomeFaqEntryId | null) => (open === entry ? null : entry));
  }

  /**
   * Method reveal
   *
   * @description
   * Makes a question the open one after the browser revealed its answer for find-in-page.
   *
   * @param {HomeFaqEntryId} entry - The question whose answer the browser revealed.
   */
  protected reveal(entry: HomeFaqEntryId): void {
    this.openEntry.set(entry);
  }

  /**
   * Method euros
   *
   * @description
   * Formats a monthly price per seat in whole currency units, with the locale's symbol placement,
   * as the hero's fine print does.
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

  /**
   * Method monthsSaved
   *
   * @description
   * Computes the months saved by the yearly Pro price: twelve monthly payments minus the yearly
   * amount, divided by the monthly amount and rounded to a whole month.
   *
   * @returns {number} The months saved, zero when a price is missing.
   */
  private monthsSaved(): number {
    const monthly: number = PLAN_CATALOG.team.prices.month?.unitAmountMinorUnits ?? 0;
    const yearly: number = PLAN_CATALOG.team.prices.year?.unitAmountMinorUnits ?? 0;
    return monthly === 0 || yearly === 0 ? 0 : Math.round((12 * monthly - yearly) / monthly);
  }
  // #endregion
}
