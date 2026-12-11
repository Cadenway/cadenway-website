/**
 * Interface ConsentRecord
 *
 * @description
 * The visitor's answer, stored as JSON in the local storage: the policy version it answers, when
 * it was given and the choice for each declared category. It is proof of the choice and is asked
 * again when it expires or the policy version changes.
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
  // #endregion
}
