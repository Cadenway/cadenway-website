import {
  PLAN_CATALOG,
  type PlanFeature,
  type PlanInterval,
  type PlanKey,
  type PlanPrice,
} from '../../constants/plan-catalog/plan-catalog.constants';

/**
 * Constant SEATS_MIN
 *
 * @description
 * Fewest members the seat calculator of the pricing section accepts.
 *
 * @type {number}
 */
export const SEATS_MIN: number = 1;

/**
 * Constant SEATS_MAX
 *
 * @description
 * Most members the seat calculator of the pricing section accepts.
 *
 * @type {number}
 */
export const SEATS_MAX: number = 5_000;

/**
 * Constant DEFAULT_SEATS
 *
 * @description
 * Members the seat calculator shows before the visitor changes it, in the prerendered page too.
 *
 * @type {number}
 */
export const DEFAULT_SEATS: number = 12;

/**
 * Constant DEFAULT_BILLING
 *
 * @description
 * Billing interval the pricing section shows first, the interval Checkout uses by default
 * (`defaultCheckoutInterval` of the Team plan in the billing catalog).
 *
 * @type {PlanInterval}
 */
export const DEFAULT_BILLING: PlanInterval = 'year';

/**
 * Constant PLAN_ORDER
 *
 * @description
 * Plan keys from the smallest to the largest, as the catalog lists them.
 *
 * @type {readonly PlanKey[]}
 */
const PLAN_ORDER: readonly PlanKey[] = ['free', 'team', 'enterprise'];

/**
 * Interface SeatQuote
 *
 * @description
 * What a number of seats costs on a paid plan for one billing interval, in the currency's smallest
 * unit and excluding taxes.
 */
export interface SeatQuote {
  // #region Properties
  /**
   * Property seats
   *
   * @description
   * Members counted, within `SEATS_MIN` and `SEATS_MAX`.
   *
   * @type {number}
   * @readonly
   */
  readonly seats: number;

  /**
   * Property interval
   *
   * @description
   * Billing interval of the quote.
   *
   * @type {PlanInterval}
   * @readonly
   */
  readonly interval: PlanInterval;

  /**
   * Property periodTotalMinorUnits
   *
   * @description
   * Amount charged for every seat for one interval: a month or a year.
   *
   * @type {number}
   * @readonly
   */
  readonly periodTotalMinorUnits: number;

  /**
   * Property monthlyTotalMinorUnits
   *
   * @description
   * Amount for every seat per month, from the price's monthly amount per seat.
   *
   * @type {number}
   * @readonly
   */
  readonly monthlyTotalMinorUnits: number;

  /**
   * Property currency
   *
   * @description
   * ISO 4217 currency code of the amounts.
   *
   * @type {string}
   * @readonly
   */
  readonly currency: string;
  // #endregion
}

/**
 * Function clampSeats
 *
 * @description
 * Turns a number typed or stepped by the visitor into a seat count: rounded to the nearest whole
 * member, then kept within `SEATS_MIN` and `SEATS_MAX`. A value that is not a finite number counts
 * as `SEATS_MIN`, as the mockup does for an empty field.
 *
 * @param {number | null} value - The number to read, `null` for an empty field.
 * @returns {number} A whole number of seats from 1 to 5,000.
 */
export function clampSeats(value: number | null): number {
  if (value === null || !Number.isFinite(value)) return SEATS_MIN;
  return Math.min(SEATS_MAX, Math.max(SEATS_MIN, Math.round(value)));
}

/**
 * Function quoteSeats
 *
 * @description
 * Prices a number of seats with a per-seat price. The seats are clamped first; the monthly total is
 * the seat count times the price's monthly amount per seat, so the yearly plan reads 5 EUR a member
 * a month as the billing catalog rounds it.
 *
 * @param {PlanPrice} price - The per-seat price of the interval.
 * @param {PlanInterval} interval - The interval the price is charged on.
 * @param {number | null} seats - Seats asked for, clamped like `clampSeats`.
 * @returns {SeatQuote} The amounts to display.
 */
export function quoteSeats(
  price: PlanPrice,
  interval: PlanInterval,
  seats: number | null,
): SeatQuote {
  const count: number = clampSeats(seats);
  return {
    seats: count,
    interval,
    periodTotalMinorUnits: count * price.unitAmountMinorUnits,
    monthlyTotalMinorUnits: count * price.monthlyUnitAmountMinorUnits,
    currency: price.currency,
  };
}

/**
 * Function freeMonthsPerYear
 *
 * @description
 * Months a year of the yearly price saves against twelve monthly payments, rounded to the nearest
 * whole month: two with the Team prices (60 EUR instead of 72 EUR).
 *
 * @param {PlanPrice} monthly - Per-seat price billed every month.
 * @param {PlanPrice} yearly - Per-seat price billed every year.
 * @returns {number} Whole months saved, zero or more.
 */
export function freeMonthsPerYear(monthly: PlanPrice, yearly: PlanPrice): number {
  if (monthly.unitAmountMinorUnits <= 0) return 0;
  return Math.max(0, Math.round(12 - yearly.unitAmountMinorUnits / monthly.unitAmountMinorUnits));
}

/**
 * Function planIncludes
 *
 * @description
 * Whether a plan offers a feature, its own or one of a smaller plan's: each plan of the catalog
 * lists only the features it adds.
 *
 * @param {PlanKey} plan - The plan to read.
 * @param {PlanFeature} feature - The feature to look for.
 * @returns {boolean} True when the plan or a smaller one lists the feature.
 */
export function planIncludes(plan: PlanKey, feature: PlanFeature): boolean {
  return PLAN_ORDER.slice(0, PLAN_ORDER.indexOf(plan) + 1).some((key: PlanKey): boolean =>
    PLAN_CATALOG[key].features.includes(feature),
  );
}

/**
 * Function firstPlanWith
 *
 * @description
 * The smallest plan that offers a feature, the plan from which a comparison says it is available.
 *
 * @param {PlanFeature} feature - The feature to look for.
 * @returns {PlanKey | null} The smallest plan with the feature, `null` when no plan offers it.
 */
export function firstPlanWith(feature: PlanFeature): PlanKey | null {
  return PLAN_ORDER.find((plan: PlanKey): boolean => planIncludes(plan, feature)) ?? null;
}
