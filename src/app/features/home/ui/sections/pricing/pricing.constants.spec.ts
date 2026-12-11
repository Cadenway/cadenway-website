import { describe, expect, it } from 'vitest';

import type { PlanFeature, PlanKey } from '../../../constants/plan-catalog/plan-catalog.constants';
import { planIncludes } from '../../../utils/pricing/pricing.utils';
import {
  PLAN_CARD_ITEMS,
  PLAN_COMPARISON,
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

describe('pricing constants', () => {
  it.each(PLANS)('lists on the %s card only features the plan includes', (plan: PlanKey) => {
    const features: readonly PlanFeature[] = PLAN_CARD_ITEMS[plan].flatMap((item: PlanCardItem) =>
      item.kind === 'feature' ? item.features : [],
    );

    expect(features.length).toBeGreaterThan(0);
    expect(features.filter((feature) => !planIncludes(plan, feature))).toEqual([]);
  });

  it('gives a value to the plans that include a row feature, a dash to the others', () => {
    const rows: ComparisonRow[] = PLAN_COMPARISON.flatMap((group) => [...group.rows]).filter(
      (row: ComparisonRow) => row.feature !== undefined,
    );

    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      for (const plan of PLANS) {
        const included: boolean = row.feature !== undefined && planIncludes(plan, row.feature);
        expect(row.cells[plan].kind === 'excluded', `${row.id} on ${plan}`).toBe(!included);
      }
    }
  });

  it('names a catalog limit on every row with limit cells', () => {
    const rows: ComparisonRow[] = PLAN_COMPARISON.flatMap((group) => [...group.rows]);

    for (const row of rows) {
      const readsLimit: boolean = PLANS.some((plan: PlanKey) => row.cells[plan].kind === 'limit');
      expect(readsLimit ? row.limit : 'none', row.id).toBeDefined();
    }
    expect(PLAN_COMPARISON.map((group) => group.label)).toEqual([
      'Team',
      'Security',
      'API and support',
    ]);
  });
});
