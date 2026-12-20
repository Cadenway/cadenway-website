import { describe, expect, it } from 'vitest';

import { PLAN_CATALOG, type PlanPrice } from '../../constants/plan-catalog/plan-catalog.constants';
import {
  clampSeats,
  firstPlanWith,
  freeMonthsPerYear,
  planIncludes,
  quoteSeats,
  SEATS_MAX,
  SEATS_MIN,
} from './pricing.utils';

/**
 * Constant monthly
 *
 * @description
 * The monthly Team price of the catalog.
 *
 * @type {PlanPrice}
 */
const monthly: PlanPrice = PLAN_CATALOG.team.prices.month ?? fail('month');

/**
 * Constant yearly
 *
 * @description
 * The yearly Team price of the catalog.
 *
 * @type {PlanPrice}
 */
const yearly: PlanPrice = PLAN_CATALOG.team.prices.year ?? fail('year');

/**
 * Function fail
 *
 * @description
 * Stops the suite when the catalog has no Team price for an interval.
 *
 * @param {string} interval - The missing interval.
 * @returns {never} Never returns.
 */
function fail(interval: string): never {
  throw new Error(`The catalog has no ${interval} Team price.`);
}

describe('clampSeats', () => {
  it.each([
    [12, 12],
    [0, SEATS_MIN],
    [-40, SEATS_MIN],
    [SEATS_MAX, 5_000],
    [5_001, SEATS_MAX],
    [99_999, SEATS_MAX],
    [7.4, 7],
    [7.5, 8],
    [0.4, SEATS_MIN],
    [Number.NaN, SEATS_MIN],
    [Number.POSITIVE_INFINITY, SEATS_MIN],
    [null, SEATS_MIN],
  ])('reads %s as %s seats', (value, seats) => {
    expect(clampSeats(value)).toBe(seats);
  });
});

describe('quoteSeats', () => {
  it('bills 12 members 720 EUR a year on the yearly Team price, 60 EUR a month', () => {
    expect(quoteSeats(yearly, 'year', 12)).toEqual({
      seats: 12,
      interval: 'year',
      periodTotalMinorUnits: 72_000,
      monthlyTotalMinorUnits: 6_000,
      currency: 'EUR',
    });
  });

  it('bills 12 members 72 EUR a month on the monthly Team price', () => {
    expect(quoteSeats(monthly, 'month', 12)).toEqual({
      seats: 12,
      interval: 'month',
      periodTotalMinorUnits: 7_200,
      monthlyTotalMinorUnits: 7_200,
      currency: 'EUR',
    });
  });

  it('clamps the seats before pricing them', () => {
    expect(quoteSeats(yearly, 'year', 12_000).periodTotalMinorUnits).toBe(30_000_000);
    expect(quoteSeats(monthly, 'month', 0).periodTotalMinorUnits).toBe(600);
    expect(quoteSeats(monthly, 'month', 2.6).seats).toBe(3);
  });
});

describe('freeMonthsPerYear', () => {
  it('counts two free months for 60 EUR a year instead of 6 EUR a month', () => {
    expect(freeMonthsPerYear(monthly, yearly)).toBe(2);
  });

  it('rounds to whole months and never goes below zero', () => {
    const price: (unitAmountMinorUnits: number) => PlanPrice = (
      unitAmountMinorUnits: number,
    ): PlanPrice => ({
      unitAmountMinorUnits,
      monthlyUnitAmountMinorUnits: unitAmountMinorUnits,
      currency: 'EUR',
    });
    expect(freeMonthsPerYear(price(600), price(5_760))).toBe(2);
    expect(freeMonthsPerYear(price(600), price(9_000))).toBe(0);
    expect(freeMonthsPerYear(price(0), price(0))).toBe(0);
  });
});

describe('planIncludes', () => {
  it('includes the features of the smaller plans', () => {
    expect(planIncludes('enterprise', 'social-sign-in')).toBe(true);
    expect(planIncludes('enterprise', 'oidc-sso')).toBe(true);
    expect(planIncludes('team', 'social-sign-in')).toBe(true);
  });

  it('leaves out the features of the larger plans', () => {
    expect(planIncludes('free', 'oidc-sso')).toBe(false);
    expect(planIncludes('team', 'saml-sso')).toBe(false);
  });
});

describe('firstPlanWith', () => {
  it('names the smallest plan that offers a feature', () => {
    expect(firstPlanWith('all-views-and-documents')).toBe('free');
    expect(firstPlanWith('enforceable-two-step-verification')).toBe('team');
    expect(firstPlanWith('saml-sso')).toBe('enterprise');
  });
});
