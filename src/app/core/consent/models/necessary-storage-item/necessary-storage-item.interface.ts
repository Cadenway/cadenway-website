/**
 * Type NecessaryStorageKind
 *
 * @description
 * Where a strictly necessary item lives in the visitor's browser.
 *
 * @type {'cookie' | 'local-storage'}
 */
export type NecessaryStorageKind = 'cookie' | 'local-storage';

/**
 * Interface NecessaryStorageItem
 *
 * @description
 * A cookie or local storage entry the site needs to work, exempt from consent, listed read-only in
 * the cookie preferences with its purpose and lifetime.
 */
export interface NecessaryStorageItem {
  // #region Properties
  /**
   * Property name
   *
   * @description
   * The cookie name or storage key, as the browser shows it.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property kind
   *
   * @description
   * Whether it is a cookie or a local storage entry.
   *
   * @type {NecessaryStorageKind}
   * @readonly
   */
  readonly kind: NecessaryStorageKind;

  /**
   * Property purpose
   *
   * @description
   * What it remembers and why, translated.
   *
   * @type {string}
   * @readonly
   */
  readonly purpose: string;

  /**
   * Property lifetime
   *
   * @description
   * How long it lasts, translated.
   *
   * @type {string}
   * @readonly
   */
  readonly lifetime: string;
  // #endregion
}
