import { CurrencyPipe, formatNumber } from '@angular/common';
import { Component, inject, LOCALE_ID, signal, type WritableSignal } from '@angular/core';
import {
  CwAccordion,
  CwAccordionContent,
  CwAccordionItem,
  CwAccordionTrigger,
  type CwAccordionValue,
} from '@cadenway/ui/components/accordion';

import {
  PLAN_CATALOG,
  type PlanPrice,
} from '../../../../constants/plan-catalog/plan-catalog.constants';
import { HOME_FAQ_ENTRIES, type HomeFaqEntryId } from './faq-accordion.constants';

/**
 * Component HomeFaqAccordion
 *
 * @description
 * The questions of the home FAQ, one open at a time as in the mockup, on the design system's
 * accordion (`cw-accordion`, single and collapsible): each question is the trigger button inside the
 * `h3` the brick renders, named `home-faq-question-<id>`, and its answer is the region below,
 * holding `home-faq-answer-<id>`; each item is the anchor `home-faq-<id>`. The first answer is open
 * in the prerendered page. The brick animates the opening and the caret, without transition under
 * `prefers-reduced-motion: reduce`, and moves between questions with ↑ ↓ Home End.
 *
 * Every answer is in the prerendered HTML, so crawlers read it: the brick keeps a closed answer in
 * the DOM, collapsed to zero height, transparent and `inert`. Opening one needs the component's
 * code, so the section hydrates it on interaction and the click that wakes it is replayed. Unlike
 * the native disclosures it replaces, a closed answer is not reached by the browser's find-in-page
 * or a text fragment, and a visitor without JavaScript reads only the first answer.
 *
 * The answers read the plan names, the free plan's member and storage limits and the Pro prices
 * from `PLAN_CATALOG`, formatted for the locale of the build; the months the yearly price saves are
 * computed from the two Pro prices.
 */
@Component({
  selector: 'cw-home-faq-accordion',
  imports: [CwAccordion, CwAccordionContent, CwAccordionItem, CwAccordionTrigger],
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
   * The open question, the first one until the visitor opens another or closes it (`null`).
   *
   * @type {WritableSignal<CwAccordionValue>}
   * @readonly
   */
  protected readonly openEntry: WritableSignal<CwAccordionValue> = signal<CwAccordionValue>(
    HOME_FAQ_ENTRIES[0],
  );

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
