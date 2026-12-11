/**
 * Interface ConsentCategory
 *
 * @description
 * A purpose of non-essential cookies or storage (audience measurement, for instance) the visitor
 * accepts or refuses as a whole. Its code reads `SiteConsent.granted(id)` and sets nothing before
 * that answers true.
 */
export interface ConsentCategory {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable identifier stored in the consent record, such as `analytics`. Renaming it asks every
   * visitor again only if `CONSENT_POLICY_VERSION` changes too.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Name shown in the banner and on the category's switch, translated.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property description
   *
   * @description
   * What the category's cookies do, who sets them and how long they last, translated.
   *
   * @type {string}
   * @readonly
   */
  readonly description: string;
  // #endregion
}
