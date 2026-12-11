/**
 * Interface ConsentRecord
 *
 * @description
 * The visitor's answer, stored as JSON in the local storage: the policy version it answers, when
 * it was given, the choice for each declared category and when each choice was last made. It is
 * proof of the choice and is asked again when it expires or the policy version changes.
 */
export interface ConsentRecord {
  // #region Properties
  /**
   * Property version
   *
   * @description
   * The `CONSENT_POLICY_VERSION` the visitor answered.
   *
   * @type {number}
   * @readonly
   */
  readonly version: number;

  /**
   * Property decidedAt
   *
   * @description
   * When the visitor answered, as an ISO 8601 instant.
   *
   * @type {string}
   * @readonly
   */
  readonly decidedAt: string;

  /**
   * Property choices
   *
   * @description
   * Whether each declared category was accepted, by category id. A category missing here counts
   * as refused.
   *
   * @type {Readonly<Record<string, boolean>>}
   * @readonly
   */
  readonly choices: Readonly<Record<string, boolean>>;

  /**
   * Property updatedAt
   *
   * @description
   * When the visitor last changed each category's choice, by category id, as ISO 8601 instants.
   * Tabs that disagree keep, for each category, the most recent choice. A record written before
   * this property existed, or a missing or invalid instant, counts as made at `decidedAt`.
   *
   * @type {Readonly<Record<string, string>>}
   * @readonly
   */
  readonly updatedAt: Readonly<Record<string, string>>;
  // #endregion
}
