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
  type ComparedColumn,
  type ComparisonCell,
  type ComparisonRow,
  type ComparisonSource,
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

  it('lists the audit log on the Free card only because every plan keeps one', () => {
    expect(PLAN_CARD_ITEMS.free.map((item: PlanCardItem) => item.id)).toContain('audit');
    for (const plan of PLANS) {
      expect(PLAN_CATALOG[plan].limits.auditLogRetentionDays ?? 0).toBeGreaterThan(0);
    }
  });

  it('compares Cadenway, Linear and ClickUp on eleven rows without groups', () => {
    expect(COMPARED_PRODUCTS.map((column: ComparedColumn) => column.name)).toEqual([
      'Cadenway',
      'Linear',
      'ClickUp',
    ]);
    expect(COMPETITOR_COMPARISON.map((row: ComparisonRow) => row.id)).toEqual([
      'onboarding',
      'time-in-status',
      'wip-limit',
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
    expect(cadenway('free-members')).toEqual({
      mark: 'partial',
      kind: 'up-to',
      count: PLAN_CATALOG.free.limits.seatLimit,
    });
    expect(cadenway('free-storage')).toEqual({
      mark: 'yes',
      kind: 'storage',
      bytes: PLAN_CATALOG.free.limits.storageByteLimit,
    });
    expect(cadenway('two-step')).toEqual({
      mark: 'yes',
      kind: 'text',
      text: PLAN_CATALOG.team.name,
    });
    expect(cadenway('saml-sso')).toEqual({
      mark: 'yes',
      kind: 'text',
      text: PLAN_CATALOG.enterprise.name,
    });
    expect(cadenway('audit-log')).toEqual({
      mark: 'yes',
      kind: 'longer-retention',
      days: PLAN_CATALOG.enterprise.limits.auditLogRetentionDays,
      plan: PLAN_CATALOG.enterprise.name,
    });
    expect(cadenway('uptime')).toEqual({
      mark: 'yes',
      kind: 'ratio-on-plan',
      ratio: UPTIME_COMMITMENT_RATIO,
      plan: PLAN_CATALOG.enterprise.name,
    });
  });

  it.each(['linear', 'clickup'] as const)(
    'rests every %s cell on a dated public page of the vendor',
    (product: 'linear' | 'clickup') => {
      const pages: readonly ComparisonSource[] = COMPARISON_SOURCES.filter(
        (source: ComparisonSource) => source.product === product,
      );
      const covered: Set<string> = new Set<string>(
        pages.flatMap((source: ComparisonSource) => source.rows),
      );
      const rows: string[] = COMPETITOR_COMPARISON.map((row: ComparisonRow) => row.id);

      expect([...covered].sort()).toEqual([...rows].sort());
      for (const page of pages) {
        expect(new URL(page.href).hostname).toMatch(
          product === 'linear' ? /^linear\.app$/u : /^(?:help\.)?clickup\.com$/u,
        );
      }
      expect(COMPARISON_READ_ON).toBe('2026-12-22');
    },
  );
});
