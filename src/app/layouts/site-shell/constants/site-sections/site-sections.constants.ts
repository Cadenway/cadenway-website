/**
 * Interface SiteSection
 *
 * @description
 * A section of the home page the site shell links to: the header navigation, with scroll-spy on the
 * home page, and a column of the footer.
 */
export interface SiteSection {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * English anchor id of the section element on the home page, such as `features`.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated link text in the header navigation.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property footerLabel
   *
   * @description
   * Translated link text in the footer, which may be longer than the header's.
   *
   * @type {string}
   * @readonly
   */
  readonly footerLabel: string;

  /**
   * Property footerColumn
   *
   * @description
   * Footer column that lists the section.
   *
   * @type {'product' | 'resources'}
   * @readonly
   */
  readonly footerColumn: 'product' | 'resources';
  // #endregion
}

/**
 * Constant SITE_SECTIONS
 *
 * @description
 * Home sections the shell links to, in page order. A section is listed in the change that adds it
 * to the home page, so no link points at an anchor the page does not have; the header hides its
 * navigation and the footer its column while they are empty.
 *
 * @type {readonly SiteSection[]}
 */
export const SITE_SECTIONS: readonly SiteSection[] = [];
