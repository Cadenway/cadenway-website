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
 * Constant TIME_IN_STATUS
 *
 * @description
 * Name of the time spent in each status, on the Free card and in the comparison.
 *
 * @type {string}
 */
const TIME_IN_STATUS: string = $localize`:@@home.pricing.feature.time-in-status:Time in each status`;

/**
 * Constant WIP_LIMIT
 *
 * @description
 * Name of the work in progress limit, on the Free card and in the comparison.
 *
 * @type {string}
 */
const WIP_LIMIT: string = $localize`:@@home.pricing.feature.wip-limit:Work in progress limit per column`;

/**
 * Constant AUDIT_LOG
 *
 * @description
 * Name of the audit log, on the Free card and in the comparison.
 *
 * @type {string}
 */
const AUDIT_LOG: string = $localize`:@@home.pricing.compare.audit-log:Audit log`;

/**
 * Type PlanCardItem
 *
 * @description
 * A line of a plan card's feature list. `seats`, `storage` and `uptime` are written from the plan
 * catalog in the language of the build; `feature` carries its translated copy and the catalog
 * features it stands for, which the plan must include; `product` is a part of the product every
 * plan has, which is not one of the billing catalog's features.
 *
 * @type {{ readonly kind: 'seats' | 'storage' | 'uptime'; readonly id: string } | { readonly kind: 'feature'; readonly id: string; readonly label: string; readonly features: readonly PlanFeature[]; } | { readonly kind: 'product'; readonly id: string; readonly label: string }}
 */
export type PlanCardItem =
  | { readonly kind: 'seats' | 'storage' | 'uptime'; readonly id: string }
  | {
      readonly kind: 'feature';
      readonly id: string;
      readonly label: string;
      readonly features: readonly PlanFeature[];
    }
  | { readonly kind: 'product'; readonly id: string; readonly label: string };

/**
 * Constant PLAN_CARD_ITEMS
 *
 * @description
 * Feature lists of the three plan cards (mockup `FEAT_FREE`, `FEAT_TEAM`, `FEAT_ENT`). The Team and
 * Enterprise lists follow an "Everything in …, plus:" header, so each card lists only what its plan
 * adds, as the catalog does. The Free card leaves out the sign-in methods (catalog feature
 * `social-sign-in`), which every comparable tool offers.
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
      label: $localize`:@@home.pricing.feature.every-view:Every view, with Gantt and Workload`,
      features: ['all-views-and-documents'],
    },
    {
      kind: 'feature',
      id: 'documents',
      label: $localize`:@@home.pricing.feature.documents:Documents and wikis`,
      features: ['all-views-and-documents'],
    },
    {
      kind: 'product',
      id: 'onboarding',
      label: $localize`:@@home.pricing.feature.onboarding:Onboarding journeys per project`,
    },
    { kind: 'product', id: 'time-in-status', label: TIME_IN_STATUS },
    { kind: 'product', id: 'wip-limit', label: WIP_LIMIT },
    { kind: 'product', id: 'audit', label: AUDIT_LOG },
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
 * Interface ComparedColumn
 *
 * @description
 * A column header of the comparison: the product, its name, which is not translated, and the path
 * of its logo in a 24-unit square; `null` for Cadenway, drawn by the design system's logo brick.
 */
export interface ComparedColumn {
  // #region Properties
  /**
   * Property product
   *
   * @description
   * The product of the column.
   *
   * @type {ComparedProduct}
   * @readonly
   */
  readonly product: ComparedProduct;

  /**
   * Property name
   *
   * @description
   * Name of the product.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property logo
   *
   * @description
   * Path of the vendor's logo, `null` for Cadenway.
   *
   * @type {string | null}
   * @readonly
   */
  readonly logo: string | null;
  // #endregion
}

/**
 * Constant COMPARED_PRODUCTS
 *
 * @description
 * The columns of the comparison, in display order.
 *
 * @type {readonly ComparedColumn[]}
 */
export const COMPARED_PRODUCTS: readonly ComparedColumn[] = [
  { product: 'cadenway', name: 'Cadenway', logo: null },
  {
    product: 'linear',
    name: 'Linear',
    logo: 'M2.886 4.18A11.982 11.982 0 0 1 11.99 0C18.624 0 24 5.376 24 12.009c0 3.64-1.62 6.903-4.18 9.105L2.887 4.18ZM1.817 5.626l16.556 16.556c-.524.33-1.075.62-1.65.866L.951 7.277c.247-.575.537-1.126.866-1.65ZM.322 9.163l14.515 14.515c-.71.172-1.443.282-2.195.322L0 11.358a12 12 0 0 1 .322-2.195Zm-.17 4.862 9.823 9.824a12.02 12.02 0 0 1-9.824-9.824Z',
  },
  {
    product: 'clickup',
    name: 'ClickUp',
    logo: 'M2 18.439l3.69-2.828c1.961 2.56 4.044 3.739 6.363 3.739 2.307 0 4.33-1.166 6.203-3.704L22 18.405C19.298 22.065 15.941 24 12.053 24 8.178 24 4.788 22.078 2 18.439zM12.04 6.15l-6.568 5.66-3.036-3.52L12.055 0l9.543 8.296-3.05 3.509z',
  },
];

/**
 * Type ComparisonMark
 *
 * @description
 * How a product meets a row: `yes` a check, `no` a cross, `partial` a dash, for a limit, a larger
 * plan than the others need or a value the vendor does not publish.
 *
 * @type {'yes' | 'no' | 'partial'}
 */
export type ComparisonMark = 'yes' | 'no' | 'partial';

/**
 * Type ComparisonCell
 *
 * @description
 * A cell of the comparison: its mark and its value, written in the locale of the build by the
 * comparison component: - `text`: copy already translated, or a plan name of a vendor, which is
 * never translated; - `up-to`: a member limit; - `storage`: a storage allowance in decimal bytes; -
 * `ratio-on-plan`: an uptime ratio and the plan that commits to it; - `longer-retention`: something
 * every plan has, kept longer (in days) on a larger plan.
 *
 * @type {{ readonly mark: ComparisonMark } & ( | { readonly kind: 'text'; readonly text: string } | { readonly kind: 'up-to'; readonly count: number } | { readonly kind: 'storage'; readonly bytes: number } | { readonly kind: 'ratio-on-plan'; readonly ratio: number; readonly plan: string } | { readonly kind: 'longer-retention'; readonly days: number; readonly plan: string } )}
 */
export type ComparisonCell = { readonly mark: ComparisonMark } & (
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'up-to'; readonly count: number }
  | { readonly kind: 'storage'; readonly bytes: number }
  | { readonly kind: 'ratio-on-plan'; readonly ratio: number; readonly plan: string }
  | { readonly kind: 'longer-retention'; readonly days: number; readonly plan: string }
);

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
 * A public page of a vendor and the rows of the comparison it was read for.
 */
export interface ComparisonSource {
  // #region Properties
  /**
   * Property product
   *
   * @description
   * The vendor of the page.
   *
   * @type {Exclude<ComparedProduct, 'cadenway'>}
   * @readonly
   */
  readonly product: Exclude<ComparedProduct, 'cadenway'>;

  /**
   * Property href
   *
   * @description
   * Address of the page.
   *
   * @type {string}
   * @readonly
   */
  readonly href: string;

  /**
   * Property rows
   *
   * @description
   * Ids of the rows whose cell rests on the page, whether it states the value or, for a cell that
   * says "Not documented", is where the vendor would state it.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly rows: readonly string[];
  // #endregion
}

/**
 * Function planName
 *
 * @description
 * Display name of the smallest Cadenway plan that offers a catalog feature.
 *
 * Throws when no plan of the catalog offers it.
 *
 * @param {PlanFeature} feature - The feature to look for.
 * @returns {string} The plan's name.
 */
function planName(feature: PlanFeature): string {
  const plan: PlanKey | null = firstPlanWith(feature);
  if (plan === null) throw new Error(`No plan offers ${feature}.`);
  return PLAN_CATALOG[plan].name;
}

/**
 * Constant NO_BREAK_SPACE
 *
 * @description
 * Space that keeps a figure and its unit on one line; the translations place it by name.
 *
 * @type {string}
 */
const NO_BREAK_SPACE: string = '\u00a0';

/**
 * Constant EVERY_PLAN
 *
 * @description
 * Cell of a feature every Cadenway plan has.
 *
 * @type {ComparisonCell}
 */
const EVERY_PLAN: ComparisonCell = {
  mark: 'yes',
  kind: 'text',
  text: $localize`:@@home.pricing.compare.every-plan:Every plan`,
};

/**
 * Constant UNLIMITED
 *
 * @description
 * Cell of a member count without limit.
 *
 * @type {ComparisonCell}
 */
const UNLIMITED: ComparisonCell = {
  mark: 'yes',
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
const ENTERPRISE: ComparisonCell = { mark: 'yes', kind: 'text', text: 'Enterprise' };

/**
 * Constant FROM_BUSINESS
 *
 * @description
 * Cell of a ClickUp feature that starts with its Business plan.
 *
 * @type {ComparisonCell}
 */
const FROM_BUSINESS: ComparisonCell = {
  mark: 'partial',
  kind: 'text',
  text: $localize`:@@home.pricing.compare.from-business:From Business`,
};

/**
 * Constant COMPETITOR_COMPARISON
 *
 * @description
 * Cadenway against Linear and ClickUp, like for like, without group headers (mockup `CMP`).
 * Cadenway's cells are read from `PLAN_CATALOG` (limits, features) and `UPTIME_COMMITMENT_RATIO`,
 * so they follow the catalog; the first three rows are parts of the product no plan restricts.
 * Linear's and ClickUp's cells were read on the public pages listed in `COMPARISON_SOURCES`, on the
 * date `COMPARISON_READ_ON`. A cell says "Not documented" when no public page of the vendor
 * describes the feature. Update the cells, the sources and the date together when a vendor changes
 * its offer.
 *
 * Two cells follow the vendors' pages rather than the mockup: Linear documents the time spent in
 * each status, without naming a plan, and ClickUp covers onboarding with templates and an assistant
 * that turns instructions into a list, not with templates only.
 *
 * @type {readonly ComparisonRow[]}
 */
export const COMPETITOR_COMPARISON: readonly ComparisonRow[] = [
  {
    id: 'onboarding',
    label: $localize`:@@home.pricing.compare.onboarding:Customizable onboarding journeys per project`,
    cells: {
      cadenway: EVERY_PLAN,
      linear: {
        mark: 'no',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.onboarding.linear:Not documented`,
      },
      clickup: {
        mark: 'partial',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.onboarding.clickup:Through templates`,
      },
    },
  },
  {
    id: 'time-in-status',
    label: TIME_IN_STATUS,
    cells: {
      cadenway: EVERY_PLAN,
      linear: {
        mark: 'yes',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.time-in-status.linear:Available, plan not stated`,
      },
      clickup: FROM_BUSINESS,
    },
  },
  {
    id: 'wip-limit',
    label: WIP_LIMIT,
    cells: {
      cadenway: EVERY_PLAN,
      linear: {
        mark: 'no',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.wip-limit.linear:Not documented`,
      },
      clickup: FROM_BUSINESS,
    },
  },
  {
    id: 'free-members',
    label: $localize`:@@home.pricing.compare.free-members:Members on the free plan`,
    cells: {
      cadenway: {
        mark: 'partial',
        kind: 'up-to',
        count: PLAN_CATALOG.free.limits.seatLimit ?? 0,
      },
      linear: UNLIMITED,
      clickup: UNLIMITED,
    },
  },
  {
    id: 'free-storage',
    label: $localize`:@@home.pricing.compare.free-storage:Storage on the free plan`,
    cells: {
      cadenway: {
        mark: 'yes',
        kind: 'storage',
        bytes: PLAN_CATALOG.free.limits.storageByteLimit ?? 0,
      },
      linear: {
        mark: 'partial',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.free-storage.linear:Not published, 10${NO_BREAK_SPACE}:NBSP:MB per file`,
      },
      clickup: {
        mark: 'partial',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.free-storage.clickup:60 MB`,
      },
    },
  },
  {
    id: 'free-views',
    label: $localize`:@@home.pricing.compare.free-views:Gantt and Workload views on the free plan`,
    cells: {
      cadenway:
        firstPlanWith('all-views-and-documents') === 'free'
          ? {
              mark: 'yes',
              kind: 'text',
              text: $localize`:@@home.pricing.compare.included:Included`,
            }
          : {
              mark: 'no',
              kind: 'text',
              text: $localize`:@@home.pricing.compare.not-included:Not included`,
            },
      linear: {
        mark: 'no',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.free-views.linear:Timeline only`,
      },
      clickup: {
        mark: 'no',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.free-views.clickup:Limited trial`,
      },
    },
  },
  {
    id: 'two-step',
    label: $localize`:@@home.pricing.compare.two-step:Enforced two-step verification`,
    cells: {
      cadenway: { mark: 'yes', kind: 'text', text: planName('enforceable-two-step-verification') },
      linear: {
        mark: 'no',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.two-step.linear:Not documented`,
      },
      clickup: { mark: 'yes', kind: 'text', text: 'Business' },
    },
  },
  {
    id: 'guests',
    label: $localize`:@@home.pricing.compare.guests:Guests`,
    cells: {
      cadenway: {
        mark: 'yes',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.guests.cadenway:Free from ${planName('unlimited-members')}:PLAN:`,
      },
      linear: {
        mark: 'partial',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.guests.linear:From Business, paid`,
      },
      clickup: {
        mark: 'partial',
        kind: 'text',
        text: $localize`:@@home.pricing.compare.guests.clickup:Quota by plan`,
      },
    },
  },
  {
    id: 'saml-sso',
    label: $localize`:@@home.pricing.feature.saml-sso:SAML SSO`,
    cells: {
      cadenway: { mark: 'yes', kind: 'text', text: planName('saml-sso') },
      linear: ENTERPRISE,
      clickup: ENTERPRISE,
    },
  },
  {
    id: 'audit-log',
    label: AUDIT_LOG,
    cells: {
      cadenway: {
        mark: 'yes',
        kind: 'longer-retention',
        days: PLAN_CATALOG.enterprise.limits.auditLogRetentionDays ?? 0,
        plan: PLAN_CATALOG.enterprise.name,
      },
      linear: ENTERPRISE,
      clickup: ENTERPRISE,
    },
  },
  {
    id: 'uptime',
    label: $localize`:@@home.pricing.compare.uptime:Uptime commitment`,
    cells: {
      cadenway: {
        mark: 'yes',
        kind: 'ratio-on-plan',
        ratio: UPTIME_COMMITMENT_RATIO,
        plan: planName('uptime-sla'),
      },
      linear: ENTERPRISE,
      clickup: { mark: 'yes', kind: 'ratio-on-plan', ratio: 0.999, plan: 'Enterprise' },
    },
  },
];

/**
 * Constant COMPARISON_READ_ON
 *
 * @description
 * Day the competitor values of `COMPETITOR_COMPARISON` were read on the vendors' public pages, as
 * an ISO 8601 date. The page does not show it (a decision of the product owner); it tells when the
 * comparison was last checked.
 *
 * @type {string}
 */
export const COMPARISON_READ_ON: string = '2026-12-22';

/**
 * Constant COMPARISON_SOURCES
 *
 * @description
 * The vendors' public pages the competitor values were read on, with the rows each one supports.
 * The page does not link to them; they are the record behind every cell of Linear and ClickUp.
 *
 * @type {readonly ComparisonSource[]}
 */
export const COMPARISON_SOURCES: readonly ComparisonSource[] = [
  {
    product: 'linear',
    href: 'https://linear.app/pricing',
    rows: ['free-members', 'free-storage', 'guests', 'saml-sso', 'audit-log', 'uptime'],
  },
  {
    product: 'linear',
    href: 'https://linear.app/docs/invite-members',
    rows: ['onboarding'],
  },
  {
    product: 'linear',
    href: 'https://linear.app/changelog/2026-01-29-time-in-status',
    rows: ['time-in-status'],
  },
  {
    product: 'linear',
    href: 'https://linear.app/docs/display-options',
    rows: ['time-in-status', 'wip-limit'],
  },
  {
    product: 'linear',
    href: 'https://linear.app/docs/board-layout',
    rows: ['wip-limit'],
  },
  {
    product: 'linear',
    href: 'https://linear.app/docs/timeline',
    rows: ['free-views'],
  },
  {
    product: 'linear',
    href: 'https://linear.app/docs/login-methods',
    rows: ['two-step'],
  },
  {
    product: 'linear',
    href: 'https://linear.app/docs/security',
    rows: ['two-step'],
  },
  {
    product: 'linear',
    href: 'https://linear.app/docs/members-roles',
    rows: ['guests'],
  },
  {
    product: 'linear',
    href: 'https://linear.app/docs/audit-log',
    rows: ['audit-log'],
  },
  {
    product: 'clickup',
    href: 'https://clickup.com/pricing',
    rows: [
      'time-in-status',
      'wip-limit',
      'free-members',
      'free-storage',
      'free-views',
      'two-step',
      'saml-sso',
      'audit-log',
    ],
  },
  {
    product: 'clickup',
    href: 'https://clickup.com/templates/employee-onboarding-t-3raz94r',
    rows: ['onboarding'],
  },
  {
    product: 'clickup',
    href: 'https://help.clickup.com/hc/en-us/articles/38011222726935-Onboarding-Task-List-Checker',
    rows: ['onboarding'],
  },
  {
    product: 'clickup',
    href: 'https://help.clickup.com/hc/en-us/articles/6304185469719-Display-Total-time-in-Status',
    rows: ['time-in-status'],
  },
  {
    product: 'clickup',
    href: 'https://help.clickup.com/hc/en-us/articles/6304619369623-Work-in-Progress-Limits',
    rows: ['wip-limit'],
  },
  {
    product: 'clickup',
    href: 'https://help.clickup.com/hc/en-us/articles/6303244318999-Pricing-per-user-role-and-plan',
    rows: ['guests'],
  },
  {
    product: 'clickup',
    href: 'https://clickup.com/plans/enterprise',
    rows: ['uptime'],
  },
];
