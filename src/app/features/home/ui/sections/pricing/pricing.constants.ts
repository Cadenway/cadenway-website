import type {
  PlanFeature,
  PlanKey,
  PlanLimits,
} from '../../../constants/plan-catalog/plan-catalog.constants';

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
 * adds, as the catalog does.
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
    {
      kind: 'feature',
      id: 'sign-in',
      label: $localize`:@@home.pricing.feature.sign-in:Google, GitHub, GitLab or email sign-in`,
      features: ['social-sign-in'],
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
      label: $localize`:@@home.pricing.feature.oidc-sso:OpenID Connect SSO and enforced two-step verification`,
      features: ['oidc-sso', 'enforceable-two-step-verification'],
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
      label: $localize`:@@home.pricing.feature.saml-sso:SAML SSO and SCIM provisioning`,
      features: ['saml-sso', 'scim-provisioning'],
    },
    { kind: 'storage', id: 'storage' },
    {
      kind: 'feature',
      id: 'audit',
      label: $localize`:@@home.pricing.feature.audit-log:Unlimited audit log, SIEM export`,
      features: ['unlimited-audit-log', 'siem-export'],
    },
    { kind: 'uptime', id: 'uptime' },
  ],
};

/**
 * Type ComparisonCell
 *
 * @description
 * A cell of the plan comparison: `included` or `excluded` (a check mark or a dash, named for screen
 * readers), `limit` for the plan's value of the row's catalog limit, `uptime` for the committed
 * uptime, or `text` for a published value written out.
 *
 * @type {{ readonly kind: 'included' | 'excluded' | 'limit' | 'uptime' } | { readonly kind: 'text'; readonly text: string }}
 */
export type ComparisonCell =
  | { readonly kind: 'included' | 'excluded' | 'limit' | 'uptime' }
  | { readonly kind: 'text'; readonly text: string };

/**
 * Interface ComparisonRow
 *
 * @description
 * A row of the plan comparison: its header and one cell per plan.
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
   * Property feature
   *
   * @description
   * Catalog feature the row stands for, when there is one: a plan that includes it has a value, a
   * plan that does not has a dash.
   *
   * @type {PlanFeature | undefined}
   * @readonly
   */
  readonly feature?: PlanFeature;

  /**
   * Property limit
   *
   * @description
   * Catalog limit the `limit` cells of the row read.
   *
   * @type {keyof PlanLimits | undefined}
   * @readonly
   */
  readonly limit?: keyof PlanLimits;

  /**
   * Property cells
   *
   * @description
   * The value of each plan.
   *
   * @type {Readonly<Record<PlanKey, ComparisonCell>>}
   * @readonly
   */
  readonly cells: Readonly<Record<PlanKey, ComparisonCell>>;
  // #endregion
}

/**
 * Interface ComparisonGroup
 *
 * @description
 * A group of rows of the plan comparison under a group header.
 */
export interface ComparisonGroup {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable id of the group.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated group header.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property rows
   *
   * @description
   * The rows of the group, in display order.
   *
   * @type {readonly ComparisonRow[]}
   * @readonly
   */
  readonly rows: readonly ComparisonRow[];
  // #endregion
}

/**
 * Constant INCLUDED
 *
 * @description
 * Cell of a capability the plan has.
 *
 * @type {ComparisonCell}
 */
const INCLUDED: ComparisonCell = { kind: 'included' };

/**
 * Constant EXCLUDED
 *
 * @description
 * Cell of a capability the plan does not have.
 *
 * @type {ComparisonCell}
 */
const EXCLUDED: ComparisonCell = { kind: 'excluded' };

/**
 * Constant LIMIT
 *
 * @description
 * Cell showing the plan's value of the row's catalog limit.
 *
 * @type {ComparisonCell}
 */
const LIMIT: ComparisonCell = { kind: 'limit' };

/**
 * Constant PLAN_COMPARISON
 *
 * @description
 * The plan comparison (mockup `CMP`), limited to what the billing catalog of
 * `cadenway-api-contracts` publishes: limits come from `PLAN_CATALOG`, and each capability row
 * names the catalog feature it stands for. Per-account two-step verification is open to every
 * account in the auth contract (`openapi/public/auth.yaml`); making it mandatory is the Team
 * feature `enforceable-two-step-verification`.
 *
 * @type {readonly ComparisonGroup[]}
 */
export const PLAN_COMPARISON: readonly ComparisonGroup[] = [
  {
    id: 'team',
    label: $localize`:@@home.pricing.compare.group.team:Team`,
    rows: [
      {
        id: 'members',
        label: $localize`:@@home.pricing.compare.members:Members`,
        cells: {
          free: LIMIT,
          team: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.members.on-demand:Unlimited, on demand`,
          },
          enterprise: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.members.unlimited:Unlimited`,
          },
        },
        limit: 'seatLimit',
      },
      {
        id: 'guests',
        label: $localize`:@@home.pricing.compare.guests:Guests limited to shared lists`,
        feature: 'unlimited-members',
        cells: {
          free: EXCLUDED,
          team: { kind: 'text', text: $localize`:@@home.pricing.compare.guests.free:Free` },
          enterprise: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.guests.free:Free`,
          },
        },
      },
      {
        id: 'storage',
        label: $localize`:@@home.pricing.compare.storage:Storage`,
        limit: 'storageByteLimit',
        cells: { free: LIMIT, team: LIMIT, enterprise: LIMIT },
      },
      {
        id: 'views',
        label: $localize`:@@home.pricing.compare.views:Views and documents`,
        feature: 'all-views-and-documents',
        cells: { free: INCLUDED, team: INCLUDED, enterprise: INCLUDED },
      },
    ],
  },
  {
    id: 'security',
    label: $localize`:@@home.pricing.compare.group.security:Security`,
    rows: [
      {
        id: 'sign-in',
        label: $localize`:@@home.pricing.compare.sign-in:Google, GitHub, GitLab or email sign-in`,
        feature: 'social-sign-in',
        cells: { free: INCLUDED, team: INCLUDED, enterprise: INCLUDED },
      },
      {
        id: 'two-step',
        label: $localize`:@@home.pricing.compare.two-step:Two-step verification`,
        cells: {
          free: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.two-step.per-account:For each account`,
          },
          team: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.two-step.enforceable:Enforceable for everyone`,
          },
          enterprise: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.two-step.enforceable:Enforceable for everyone`,
          },
        },
      },
      {
        id: 'sso',
        label: $localize`:@@home.pricing.compare.sso:Single sign-on (SSO)`,
        feature: 'oidc-sso',
        cells: {
          free: EXCLUDED,
          team: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.sso.oidc:OpenID Connect, Entra ID`,
          },
          enterprise: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.sso.saml:Plus SAML, with SCIM`,
          },
        },
      },
      {
        id: 'space-roles',
        label: $localize`:@@home.pricing.compare.space-roles:Roles per space`,
        feature: 'space-roles',
        cells: { free: EXCLUDED, team: INCLUDED, enterprise: INCLUDED },
      },
      {
        id: 'audit-log',
        label: $localize`:@@home.pricing.compare.audit-log:Audit log`,
        limit: 'auditLogRetentionDays',
        cells: {
          free: LIMIT,
          team: LIMIT,
          enterprise: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.audit-log.unlimited:Unlimited, SIEM export`,
          },
        },
      },
    ],
  },
  {
    id: 'api-support',
    label: $localize`:@@home.pricing.compare.group.api-support:API and support`,
    rows: [
      {
        id: 'api-calls',
        label: $localize`:@@home.pricing.compare.api-calls:API calls per month`,
        limit: 'apiCallsPerMonth',
        cells: {
          free: LIMIT,
          team: LIMIT,
          enterprise: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.api-calls.contract:By contract`,
          },
        },
      },
      {
        id: 'support',
        label: $localize`:@@home.pricing.compare.support:Support`,
        feature: 'email-support',
        cells: {
          free: EXCLUDED,
          team: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.support.email:By email, within 48 hours`,
          },
          enterprise: {
            kind: 'text',
            text: $localize`:@@home.pricing.compare.support.priority:Priority`,
          },
        },
      },
      {
        id: 'uptime',
        label: $localize`:@@home.pricing.compare.uptime:Uptime commitment`,
        feature: 'uptime-sla',
        cells: { free: EXCLUDED, team: EXCLUDED, enterprise: { kind: 'uptime' } },
      },
      {
        id: 'migration',
        label: $localize`:@@home.pricing.compare.migration:Migration assistance`,
        feature: 'migration-assistance',
        cells: { free: EXCLUDED, team: EXCLUDED, enterprise: INCLUDED },
      },
    ],
  },
];
