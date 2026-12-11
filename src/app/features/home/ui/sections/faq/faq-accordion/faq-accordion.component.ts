import { CurrencyPipe, formatNumber } from '@angular/common';
import { Component, inject, LOCALE_ID } from '@angular/core';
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
 * The questions of the home FAQ, one open at a time as in the mockup, built on native disclosures
 * so they work without the component's code: each question is a `details` element whose `summary`
 * holds the question's `h3` and a plus icon, and every `details` shares the name `home-faq`, so the
 * browser closes the open answer when another opens. The first answer is open in the prerendered
 * page. The plus icon turns 45 degrees on the open question (`group-open`), without transition
 * under `prefers-reduced-motion: reduce`.
 *
 * Every answer is in the prerendered HTML: crawlers and readers without JavaScript get its text,
 * a click on a question opens it before and without hydration, and the browser's find-in-page
 * opens the question that holds a match. The component holds no behavior and is meant to hydrate
 * never, so hydration never resets what the visitor opened.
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
