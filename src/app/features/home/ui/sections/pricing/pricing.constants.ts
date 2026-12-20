import {
  PLAN_CATALOG,
  type PlanFeature,
  type PlanKey,
} from '../../../constants/plan-catalog/plan-catalog.constants';
import { firstPlanWith } from '../../../utils/pricing/pricing.utils';

/**
 * Constant UPTIME_COMMITMENT_RATIO
 *
 * @description
 * Uptime the Enterprise plan commits to, as the billing catalog describes its `uptime-sla` feature
 * ("99.9% uptime commitment"). The catalog publishes no number field for it.
 *
 * @type {number}
 */
export const UPTIME_COMMITMENT_RATIO: number = 0.999;

/**
 * Type PlanCardItem
 *
 * @description
 * A line of a plan card's feature list. `seats`, `storage` and `uptime` are written from the plan
 * catalog in the language of the build; `feature` carries its translated copy and the catalog
 * features it stands for, which the plan must include.
 *
 * @type {{ readonly kind: 'seats' | 'storage' | 'uptime'; readonly id: string } | { readonly kind: 'feature'; readonly id: string; readonly label: string; readonly features: readonly PlanFeature[] }}
 */
export type PlanCardItem =
  | { readonly kind: 'seats' | 'storage' | 'uptime'; readonly id: string }
  | {
      readonly kind: 'feature';
      readonly id: string;
      readonly label: string;
      readonly features: readonly PlanFeature[];
    };

/**
 * Constant PLAN_CARD_ITEMS
 *
 * @description
 * Feature lists of the three plan cards (mockup `FEAT_FREE`, `FEAT_TEAM`, `FEAT_ENT`). The Team and
 * Enterprise lists follow an "Everything in …, plus:" header, so each card lists only what its plan
 * adds, as the catalog does. Unlike the mockup, the Free card leaves out the Google, GitHub,
 * GitLab or email sign-in (catalog feature `social-sign-in`): every comparable tool offers it, so
 * the owner asked for the cards to list only what sets a plan apart.
 *
 * @type {Readonly<Record<PlanKey, readonly PlanCardItem[]>>}
 */
export const PLAN_CARD_ITEMS: Readonly<Record<PlanKey, readonly PlanCardItem[]>> = {
  free: [
    { kind: 'seats', id: 'seats' },
    { kind: 'storage', id: 'storage' },
    {
      kind: 'feature',
      id: 'views',
      label: $localize`:@@home.pricing.feature.views:All views and documents`,
      features: ['all-views-and-documents'],
    },
  ],
  team: [
    {
      kind: 'feature',
      id: 'members',
      label: $localize`:@@home.pricing.feature.unlimited-members:Unlimited members, free guests`,
      features: ['unlimited-members'],
    },
    { kind: 'storage', id: 'storage' },
    {
      kind: 'feature',
      id: 'sso',
      label: $localize`:@@home.pricing.feature.two-step:Enforced two-step verification`,
      features: ['enforceable-two-step-verification'],
    },
    {
      kind: 'feature',
      id: 'support',
      label: $localize`:@@home.pricing.feature.email-support:Email support within 48 hours`,
      features: ['email-support'],
    },
  ],
  enterprise: [
    {
      kind: 'feature',
      id: 'sso',
      label: $localize`:@@home.pricing.feature.saml-sso:SAML SSO`,
      features: ['saml-sso'],
    },
    { kind: 'storage', id: 'storage' },
    {
      kind: 'feature',
      id: 'audit',
      label: $localize`:@@home.pricing.feature.audit-log-two-years:Two-year audit log`,
      features: ['unlimited-audit-log'],
    },
    { kind: 'uptime', id: 'uptime' },
  ],
};

/**
 * Type ComparedProduct
 *
 * @description
 * A column of the comparison with other tools: Cadenway first, then Linear and ClickUp.
 *
 * @type {'cadenway' | 'linear' | 'clickup'}
 */
export type ComparedProduct = 'cadenway' | 'linear' | 'clickup';

/**
 * Constant COMPARED_PRODUCTS
 *
 * @description
 * The columns of the comparison, in display order, with the product names written as plain text
 * (no logo). Product names are not translated.
 *
 * @type {readonly { readonly product: ComparedProduct; readonly name: string }[]}
 */
export const COMPARED_PRODUCTS: readonly {
  readonly product: ComparedProduct;
  readonly name: string;
}[] = [
  { product: 'cadenway', name: 'Cadenway' },
  { product: 'linear', name: 'Linear' },
  { product: 'clickup', name: 'ClickUp' },
];

/**
 * Type ComparisonCell
 *
 * @description
 * A cell of the comparison, written in the locale of the build by the comparison component:
 * - `text`: copy already translated;
 * - `plan`: a plan name, which is never translated;
 * - `price`: a plan name and its price per member per month billed yearly, in the vendor's own
 *   currency (never converted), in minor units;
 * - `up-to`: a member limit;
 * - `storage`: a storage allowance in decimal bytes;
 * - `ratio-on-plan`: an uptime ratio and the plan that commits to it;
 * - `plan-retention`: a plan and the retention its audit log keeps, in days;
 * - `retention-tiers`: a retention every plan keeps, then a longer one from a larger plan;
 * - `plan-unpublished-rate`: a plan whose commitment publishes no rate.
 *
 * @type {ComparisonCell}
 */
export type ComparisonCell =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'plan'; readonly plan: string }
  | {
      readonly kind: 'price';
      readonly plan: string;
      readonly minorUnits: number;
      readonly currency: string;
    }
  | { readonly kind: 'up-to'; readonly count: number }
  | { readonly kind: 'storage'; readonly bytes: number }
  | { readonly kind: 'ratio-on-plan'; readonly ratio: number; readonly plan: string }
  | { readonly kind: 'plan-retention'; readonly plan: string; readonly days: number }
  | {
      readonly kind: 'retention-tiers';
      readonly days: number;
      readonly longerDays: number;
      readonly longerPlan: string;
    }
  | { readonly kind: 'plan-unpublished-rate'; readonly plan: string };

/**
 * Interface ComparisonRow
 *
 * @description
 * A row of the comparison with other tools: its header and one cell per product.
 */
export interface ComparisonRow {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable id of the row.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated row header.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property cells
   *
   * @description
   * The value of each product.
   *
   * @type {Readonly<Record<ComparedProduct, ComparisonCell>>}
   * @readonly
   */
  readonly cells: Readonly<Record<ComparedProduct, ComparisonCell>>;
  // #endregion
}

/**
 * Interface ComparisonSource
 *
 * @description
 * A public page the competitor values of the comparison were read on.
 */
export interface ComparisonSource {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable id of the source.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated link text.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property href
   *
   * @description
   * Address of the vendor's page.
   *
   * @type {string}
   * @readonly
   */
  readonly href: string;
  // #endregion
}

/**
 * Function planName
 *
 * @description
 * Display name of the smallest Cadenway plan that offers a catalog feature.
 *
 * @param {PlanFeature} feature - The feature to look for.
 * @returns {string} The plan's name.
 * @throws {Error} When no plan of the catalog offers the feature.
 */
function planName(feature: PlanFeature): string {
  const plan: PlanKey | null = firstPlanWith(feature);
  if (plan === null) throw new Error(`No plan offers ${feature}.`);
  return PLAN_CATALOG[plan].name;
}

/**
 * Constant UNLIMITED
 *
 * @description
 * Cell of a member count without limit.
 *
 * @type {ComparisonCell}
 */
const UNLIMITED: ComparisonCell = {
  kind: 'text',
  text: $localize`:@@home.pricing.compare.unlimited:Unlimited`,
};

/**
 * Constant ENTERPRISE
 *
 * @description
 * Cell naming the Enterprise plan of Linear or ClickUp.
 *
 * @type {ComparisonCell}
 */
const ENTERPRISE: ComparisonCell = { kind: 'plan', plan: 'Enterprise' };

/**
 * Constant COMPETITOR_COMPARISON
 *
 * @description
 * Cadenway against Linear and ClickUp, like for like, without group headers. Cadenway's cells are
 * read from `PLAN_CATALOG` (limits, prices, features) and `UPTIME_COMMITMENT_RATIO`, so they follow
 * the catalog. Linear's and ClickUp's cells were read on the vendors' public pricing and plan pages
 * listed in `COMPARISON_SOURCES`, on the date `COMPARISON_READ_ON`; their prices stay in US dollars
 * as published. Update both together when a vendor changes its offer.
 *
 * @type {readonly ComparisonRow[]}
 */
export const COMPETITOR_COMPARISON: readonly ComparisonRow[] = [
  {
    id: 'entry-price',
    label: $localize`:@@home.pricing.compare.entry-price:Entry paid plan, per member per month, billed yearly`,
    cells: {
      cadenway: {
        kind: 'price',
        plan: PLAN_CATALOG.team.name,
        minorUnits: PLAN_CATALOG.team.prices.year?.monthlyUnitAmountMinorUnits ?? 0,
        currency: PLAN_CATALOG.team.prices.year?.currency ?? 'EUR',
      },
      linear: { kind: 'price', plan: 'Basic', minorUnits: 1000, currency: 'USD' },
      clickup: { kind: 'price', plan: 'Core', minorUnits: 900, currency: 'USD' },
    },
  },
  {
    id: 'free-members',
    label: $localize`:@@home.pricing.compare.free-members:Members on the free plan`,
    cells: {
      cadenway: { kind: 'up-to', count: PLAN_CATALOG.free.limits.seatLimit ?? 0 },
      linear: UNLIMITED,
      clickup: UNLIMITED,
    },
  },
  {
    id: 'free-storage',
    label: $localize`:@@home.pricing.compare.free-storage:Storage on the free plan`,
    cells: {
      cadenway: { kind: 'storage', bytes: PLAN_CATALOG.free.limits.storageByteLimit ?? 0 },
      linear: {
        kind: 'text',
        text: $localize`:@@home.pricing.compare.free-storage.linear:No total published (file uploads: 10 MB)`,
      },
      clickup: {
        kind: 'text',
        text: $localize`:@@home.pricing.compare.free-storage.clickup:60 MB`,
      },
    },
  },
  {
    id: 'free-views',
    label: $localize`:@@home.pricing.compare.free-views:Gantt and workload views on the free plan`,
    cells: {
      cadenway:
        firstPlanWith('all-views-and-documents') === 'free'
          ? { kind: 'text', text: $localize`:@@home.pricing.compare.included:Included` }
          : { kind: 'text', text: $localize`:@@home.pricing.compare.not-included:Not included` },
      linear: {
        kind: 'text',
        text: $localize`:@@home.pricing.compare.free-views.linear:Timeline only, no workload view`,
      },
      clickup: {
        kind: 'text',
        text: $localize`:@@home.pricing.compare.free-views.clickup:Trial with a limited number of uses`,
      },
    },
  },
  {
    id: 'two-step',
    label: $localize`:@@home.pricing.compare.two-step:Two-step verification required for the whole workspace`,
    cells: {
      cadenway: { kind: 'plan', plan: planName('enforceable-two-step-verification') },
      linear: {
        kind: 'text',
        text: $localize`:@@home.pricing.compare.two-step.linear:Not offered in its documentation`,
      },
      clickup: { kind: 'plan', plan: 'Business' },
    },
  },
  {
    id: 'guests',
    label: $localize`:@@home.pricing.compare.guests:Guests`,
    cells: {
      cadenway: {
        kind: 'text',
        text: $localize`:@@home.pricing.compare.guests.cadenway:Free from ${planName('unlimited-members')}:PLAN:`,
      },
      linear: {
        kind: 'text',
        text: $localize`:@@home.pricing.compare.guests.linear:Business and up, billed as members`,
      },
      clickup: {
        kind: 'text',
        text: $localize`:@@home.pricing.compare.guests.clickup:Unlimited on Free Forever; on paid plans, unlimited read-only guests plus a plan-dependent number of guest seats`,
      },
    },
  },
  {
    id: 'saml-sso',
    label: $localize`:@@home.pricing.compare.saml-sso:SAML single sign-on`,
    cells: {
      cadenway: { kind: 'plan', plan: planName('saml-sso') },
      linear: ENTERPRISE,
      clickup: ENTERPRISE,
    },
  },
  {
    id: 'audit-log',
    label: $localize`:@@home.pricing.compare.audit-log:Audit log`,
    cells: {
      cadenway: {
        kind: 'retention-tiers',
        days: PLAN_CATALOG.free.limits.auditLogRetentionDays ?? 0,
        longerDays: PLAN_CATALOG.enterprise.limits.auditLogRetentionDays ?? 0,
        longerPlan: PLAN_CATALOG.enterprise.name,
      },
      linear: { kind: 'plan-retention', plan: 'Enterprise', days: 90 },
      clickup: ENTERPRISE,
    },
  },
  {
    id: 'uptime',
    label: $localize`:@@home.pricing.compare.uptime:Uptime commitment`,
    cells: {
      cadenway: {
        kind: 'ratio-on-plan',
        ratio: UPTIME_COMMITMENT_RATIO,
        plan: planName('uptime-sla'),
      },
      linear: { kind: 'plan-unpublished-rate', plan: 'Enterprise' },
      clickup: { kind: 'ratio-on-plan', ratio: 0.999, plan: 'Enterprise' },
    },
  },
];

/**
 * Constant COMPARISON_READ_ON
 *
 * @description
 * Day the competitor values of `COMPETITOR_COMPARISON` were read on the vendors' public pages, as
 * an ISO 8601 date; the footnote writes it in the locale of the build.
 *
 * @type {string}
 */
export const COMPARISON_READ_ON: string = '2026-12-11';

/**
 * Constant COMPARISON_SOURCES
 *
 * @description
 * The vendors' public pages the competitor values were read on, linked under the table.
 *
 * @type {readonly ComparisonSource[]}
 */
export const COMPARISON_SOURCES: readonly ComparisonSource[] = [
  {
    id: 'linear-pricing',
    label: $localize`:@@home.pricing.compare.source.linear-pricing:Linear pricing`,
    href: 'https://linear.app/pricing',
  },
  {
    id: 'linear-docs',
    label: $localize`:@@home.pricing.compare.source.linear-docs:Linear documentation`,
    href: 'https://linear.app/docs',
  },
  {
    id: 'clickup-pricing',
    label: $localize`:@@home.pricing.compare.source.clickup-pricing:ClickUp pricing`,
    href: 'https://clickup.com/pricing',
  },
  {
    id: 'clickup-enterprise',
    label: $localize`:@@home.pricing.compare.source.clickup-enterprise:ClickUp Enterprise plan`,
    href: 'https://clickup.com/plans/enterprise',
  },
];
