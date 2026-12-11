import { describe, expect, it } from 'vitest';

import {
  PLAN_CATALOG,
  type PlanFeature,
  type PlanKey,
} from '../../../constants/plan-catalog/plan-catalog.constants';
import { planIncludes } from '../../../utils/pricing/pricing.utils';
import {
  COMPARED_PRODUCTS,
  COMPARISON_READ_ON,
  COMPARISON_SOURCES,
  COMPETITOR_COMPARISON,
  PLAN_CARD_ITEMS,
  UPTIME_COMMITMENT_RATIO,
  type ComparisonCell,
  type ComparisonRow,
  type PlanCardItem,
} from './pricing.constants';

/**
 * Constant PLANS
 *
 * @description
 * The plan keys, from the smallest to the largest.
 *
 * @type {readonly PlanKey[]}
 */
const PLANS: readonly PlanKey[] = ['free', 'team', 'enterprise'];

/**
 * Function cadenway
 *
 * @description
 * The Cadenway cell of the comparison row `id`.
 *
 * @param {string} id - The row id.
 * @returns {ComparisonCell} The cell.
 */
function cadenway(id: string): ComparisonCell {
  const row: ComparisonRow | undefined = COMPETITOR_COMPARISON.find(
    (candidate: ComparisonRow) => candidate.id === id,
  );
  if (row === undefined) throw new Error(`No row ${id}.`);
  return row.cells.cadenway;
}

describe('pricing constants', () => {
  it.each(PLANS)('lists on the %s card only features the plan includes', (plan: PlanKey) => {
    const features: readonly PlanFeature[] = PLAN_CARD_ITEMS[plan].flatMap((item: PlanCardItem) =>
      item.kind === 'feature' ? item.features : [],
    );

    expect(features.length).toBeGreaterThan(0);
    expect(features.filter((feature) => !planIncludes(plan, feature))).toEqual([]);
  });

  it('leaves the sign-in methods every tool offers off the plan cards', () => {
    const features: readonly PlanFeature[] = PLANS.flatMap((plan: PlanKey) =>
      PLAN_CARD_ITEMS[plan].flatMap((item: PlanCardItem) =>
        item.kind === 'feature' ? item.features : [],
      ),
    );

    expect(features).not.toContain('social-sign-in');
  });

  it('compares Cadenway, Linear and ClickUp on nine rows without groups', () => {
    expect(COMPARED_PRODUCTS.map((column) => column.name)).toEqual([
      'Cadenway',
      'Linear',
      'ClickUp',
    ]);
    expect(COMPETITOR_COMPARISON.map((row: ComparisonRow) => row.id)).toEqual([
      'entry-price',
      'free-members',
      'free-storage',
      'free-views',
      'two-step',
      'guests',
      'saml-sso',
      'audit-log',
      'uptime',
    ]);
  });

  it('reads the Cadenway column from the plan catalog', () => {
    expect(cadenway('entry-price')).toEqual({
      kind: 'price',
      plan: PLAN_CATALOG.team.name,
      minorUnits: PLAN_CATALOG.team.prices.year?.monthlyUnitAmountMinorUnits,
      currency: 'EUR',
    });
    expect(cadenway('free-members')).toEqual({
      kind: 'up-to',
      count: PLAN_CATALOG.free.limits.seatLimit,
    });
    expect(cadenway('free-storage')).toEqual({
      kind: 'storage',
      bytes: PLAN_CATALOG.free.limits.storageByteLimit,
    });
    expect(cadenway('two-step')).toEqual({ kind: 'plan', plan: PLAN_CATALOG.team.name });
    expect(cadenway('saml-sso')).toEqual({ kind: 'plan', plan: PLAN_CATALOG.enterprise.name });
    expect(cadenway('audit-log')).toEqual({
      kind: 'retention-tiers',
      days: PLAN_CATALOG.free.limits.auditLogRetentionDays,
      longerDays: PLAN_CATALOG.enterprise.limits.auditLogRetentionDays,
      longerPlan: PLAN_CATALOG.enterprise.name,
    });
    expect(cadenway('uptime')).toEqual({
      kind: 'ratio-on-plan',
      ratio: UPTIME_COMMITMENT_RATIO,
      plan: PLAN_CATALOG.enterprise.name,
    });
  });

  it('dates the reading and links to the vendors’ public pages', () => {
    expect(COMPARISON_READ_ON).toBe('2026-12-11');
    expect(COMPARISON_SOURCES.map((source) => source.href)).toEqual([
      'https://linear.app/pricing',
      'https://linear.app/docs',
      'https://clickup.com/pricing',
      'https://clickup.com/plans/enterprise',
    ]);
  });
});
