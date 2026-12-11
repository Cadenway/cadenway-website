/**
 * Interface ConsentRecord
 *
 * @description
 * The visitor's answer, stored as JSON in the local storage: the policy version it answers, when
 * it was last saved, the choice for each declared category and when the visitor made each choice.
 * It is proof of the choices and is asked again when the oldest choice expires or the policy
 * version changes.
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
   * When the answer was last saved, as an ISO 8601 instant. With no category declared, the answer
   * (the visitor saw the information banner) expires from this instant.
   *
   * @type {string}
   * @readonly
   */
  readonly decidedAt: string;

  /**
   * Property decidedAtBy
   *
   * @description
   * When the visitor made the choice of each declared category, by category id, as ISO 8601
   * instants. A save stamps only the categories the visitor chose again (an edit, Accept all,
   * Reject all); the others keep their instant, so saving never extends a choice. A record stored
   * before this property existed reads `decidedAt` for every category.
   *
   * @type {Readonly<Record<string, string>>}
   * @readonly
   */
  readonly decidedAtBy: Readonly<Record<string, string>>;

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
