/**
 * Type PlanKey
 *
 * @description
 * Catalog key of a plan, as the billing contract names it (`BillingPlan`).
 *
 * @type {'free' | 'team' | 'enterprise'}
 */
export type PlanKey = 'free' | 'team' | 'enterprise';

/**
 * Type PlanInterval
 *
 * @description
 * Recurrence of a price (`BillingInterval`).
 *
 * @type {'month' | 'year'}
 */
export type PlanInterval = 'month' | 'year';

/**
 * Type PlanFeature
 *
 * @description
 * Capability a plan card lists (`BillingPlanFeature`). A plan includes the features of the smaller
 * plans and lists only its own.
 *
 * @type {'social-sign-in' | 'all-views-and-documents' | 'on-demand-seats' | 'unlimited-members' | 'enforceable-two-step-verification' | 'oidc-sso' | 'space-roles' | 'email-support' | 'saml-sso' | 'scim-provisioning' | 'unlimited-audit-log' | 'siem-export' | 'uptime-sla' | 'migration-assistance' | 'priority-support'}
 */
export type PlanFeature =
  | 'social-sign-in'
  | 'all-views-and-documents'
  | 'on-demand-seats'
  | 'unlimited-members'
  | 'enforceable-two-step-verification'
  | 'oidc-sso'
  | 'space-roles'
  | 'email-support'
  | 'saml-sso'
  | 'scim-provisioning'
  | 'unlimited-audit-log'
  | 'siem-export'
  | 'uptime-sla'
  | 'migration-assistance'
  | 'priority-support';

/**
 * Interface PlanPrice
 *
 * @description
 * A recurring price per seat (`BillingPrice`), taxes excluded.
 */
export interface PlanPrice {
  // #region Properties
  /**
   * Property unitAmountMinorUnits
   *
   * @description
   * Amount charged per seat for one interval, in cents.
   *
   * @type {number}
   * @readonly
   */
  readonly unitAmountMinorUnits: number;

  /**
   * Property monthlyUnitAmountMinorUnits
   *
   * @description
   * Amount per seat and per month, in cents, for display: the yearly amount divided by twelve and
   * rounded half up to a whole unit, as the contract computes it.
   *
   * @type {number}
   * @readonly
   */
  readonly monthlyUnitAmountMinorUnits: number;

  /**
   * Property currency
   *
   * @description
   * ISO 4217 currency code of the amounts.
   *
   * @type {'EUR'}
   * @readonly
   */
  readonly currency: 'EUR';
  // #endregion
}

/**
 * Interface PlanLimits
 *
 * @description
 * Published allowances of a plan (`BillingPlanLimits`); `null` when the plan publishes no number
 * (seats bought on demand, or an allowance set by contract).
 */
export interface PlanLimits {
  // #region Properties
  /**
   * Property seatLimit
   *
   * @description
   * Members the plan includes.
   *
   * @type {number | null}
   * @readonly
   */
  readonly seatLimit: number | null;

  /**
   * Property storageByteLimit
   *
   * @description
   * Storage allowance in decimal bytes.
   *
   * @type {number | null}
   * @readonly
   */
  readonly storageByteLimit: number | null;

  /**
   * Property apiCallsPerMonth
   *
   * @description
   * Public API calls included per calendar month.
   *
   * @type {number | null}
   * @readonly
   */
  readonly apiCallsPerMonth: number | null;

  /**
   * Property auditLogRetentionDays
   *
   * @description
   * Days the organization's audit log keeps an entry; `null` when a feature names the allowance
   * (`unlimited-audit-log`).
   *
   * @type {number | null}
   * @readonly
   */
  readonly auditLogRetentionDays: number | null;
  // #endregion
}

/**
 * Interface PlanOffer
 *
 * @description
 * A plan as the public site presents it: its catalog key, its display name, its allowances and its
 * prices per interval.
 */
export interface PlanOffer {
  // #region Properties
  /**
   * Property plan
   *
   * @description
   * Catalog key of the plan.
   *
   * @type {PlanKey}
   * @readonly
   */
  readonly plan: PlanKey;

  /**
   * Property name
   *
   * @description
   * Display name of the plan, translated for the locale of the build.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property availability
   *
   * @description
   * How an organization gets the plan (`BillingPlanAvailability`): included without payment,
   * bought in self-service, or on quote from the sales team.
   *
   * @type {'included' | 'self-service' | 'contact-sales'}
   * @readonly
   */
  readonly availability: 'included' | 'self-service' | 'contact-sales';

  /**
   * Property limits
   *
   * @description
   * Published allowances of the plan.
   *
   * @type {PlanLimits}
   * @readonly
   */
  readonly limits: PlanLimits;

  /**
   * Property features
   *
   * @description
   * Capabilities the plan adds to the smaller plans, in the order its card lists them.
   *
   * @type {readonly PlanFeature[]}
   * @readonly
   */
  readonly features: readonly PlanFeature[];

  /**
   * Property prices
   *
   * @description
   * Price per seat for each interval the plan is sold on; empty for the free plan and for a plan
   * sold on quote.
   *
   * @type {Readonly<Partial<Record<PlanInterval, PlanPrice>>>}
   * @readonly
   */
  readonly prices: Readonly<Partial<Record<PlanInterval, PlanPrice>>>;
  // #endregion
}

/**
 * Constant PLAN_CATALOG
 *
 * @description
 * The plans of the public site, from the smallest to the largest, and the only place their display
 * names live. The names are translated and match the web application's (`organization.plan.*`).
 * Keys, limits and prices come from the billing catalog of `cadenway-api-contracts`
 * (`components/billing-plans.yaml`, example `AtelierNordCatalog`): Free (`free`) includes ten
 * members, 5 GB and 10,000 API calls a month; Team (`team`) costs 6 EUR per member per month billed
 * monthly, or 60 EUR per member per year (shown as 5 EUR a month), with 100 GB and 500,000 API calls
 * a month; Enterprise (`enterprise`) is sold on quote, with 1 TB and its API allowance set by
 * contract. Every amount excludes taxes. The audit log retention is the one organization-service
 * enforces (`openapi/public/organizations.yaml`: 90 days, two years on `enterprise`), shorter than
 * the billing catalog's example (one year on `team`, unlimited on `enterprise`), so the site never
 * promises entries the service deletes. The features keep every catalog key, including those no
 * contract delivers yet (`oidc-sso`, `scim-provisioning`, `siem-export`), which the pricing section
 * does not show. The hero's fine print and the pricing section read their names, numbers and
 * features here.
 *
 * @type {Readonly<Record<PlanKey, PlanOffer>>}
 */
export const PLAN_CATALOG: Readonly<Record<PlanKey, PlanOffer>> = {
  free: {
    plan: 'free',
    name: $localize`:@@home.plan-catalog.free.name:Free`,
    availability: 'included',
    limits: {
      seatLimit: 10,
      storageByteLimit: 5_000_000_000,
      apiCallsPerMonth: 10_000,
      auditLogRetentionDays: 90,
    },
    features: ['social-sign-in', 'all-views-and-documents'],
    prices: {},
  },
  team: {
    plan: 'team',
    name: $localize`:@@home.plan-catalog.team.name:Team`,
    availability: 'self-service',
    limits: {
      seatLimit: null,
      storageByteLimit: 100_000_000_000,
      apiCallsPerMonth: 500_000,
      auditLogRetentionDays: 90,
    },
    features: [
      'on-demand-seats',
      'unlimited-members',
      'enforceable-two-step-verification',
      'oidc-sso',
      'space-roles',
      'email-support',
    ],
    prices: {
      month: { unitAmountMinorUnits: 600, monthlyUnitAmountMinorUnits: 600, currency: 'EUR' },
      year: { unitAmountMinorUnits: 6000, monthlyUnitAmountMinorUnits: 500, currency: 'EUR' },
    },
  },
  enterprise: {
    plan: 'enterprise',
    name: $localize`:@@home.plan-catalog.enterprise.name:Enterprise`,
    availability: 'contact-sales',
    limits: {
      seatLimit: null,
      storageByteLimit: 1_000_000_000_000,
      apiCallsPerMonth: null,
      auditLogRetentionDays: 730,
    },
    features: [
      'saml-sso',
      'scim-provisioning',
      'unlimited-audit-log',
      'siem-export',
      'uptime-sla',
      'migration-assistance',
      'priority-support',
    ],
    prices: {},
  },
};
