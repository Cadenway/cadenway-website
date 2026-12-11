/**
 * Interface SiteNavLink
 *
 * @description
 * An entry of the header navigation: a link to an anchor of the home page that stands for one or
 * more consecutive sections, such as Product for the views, statuses and keyboard sections.
 */
export interface SiteNavLink {
  // #region Properties
  /**
   * Property anchor
   *
   * @description
   * English id of the section element the link scrolls to, such as `views`.
   *
   * @type {string}
   * @readonly
   */
  readonly anchor: string;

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
   * Property sections
   *
   * @description
   * Ids of the section elements that mark the link current while one of them crosses the middle of
   * the viewport (scroll-spy). Includes `anchor`.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly sections: readonly string[];
  // #endregion
}

/**
 * Interface SiteFooterLink
 *
 * @description
 * A link of a footer column to an anchor of the home page.
 */
export interface SiteFooterLink {
  // #region Properties
  /**
   * Property anchor
   *
   * @description
   * English id of the element the link scrolls to, such as `pricing`.
   *
   * @type {string}
   * @readonly
   */
  readonly anchor: string;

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
   * Property column
   *
   * @description
   * Footer column that lists the link.
   *
   * @type {'product' | 'resources'}
   * @readonly
   */
  readonly column: 'product' | 'resources';
  // #endregion
}

/**
 * Constant SITE_NAV_LINKS
 *
 * @description
 * Header navigation, in page order. An entry is listed in the change that adds its first section
 * to the home page, so no link points at an anchor the page does not have; the header hides its
 * navigation while the list is empty.
 *
 * @type {readonly SiteNavLink[]}
 */
export const SITE_NAV_LINKS: readonly SiteNavLink[] = [
  {
    anchor: 'views',
    label: $localize`:@@site.nav.product:Product`,
    sections: ['views', 'statuses', 'keyboard'],
  },
  { anchor: 'platform', label: $localize`:@@site.nav.platform:Platform`, sections: ['platform'] },
  { anchor: 'import', label: $localize`:@@site.nav.import:Import`, sections: ['import'] },
  { anchor: 'pricing', label: $localize`:@@site.nav.pricing:Pricing`, sections: ['pricing'] },
  { anchor: 'faq', label: $localize`:@@site.nav.faq:FAQ`, sections: ['faq'] },
];

/**
 * Constant SITE_FOOTER_LINKS
 *
 * @description
 * Footer links to home anchors, in page order, under the same rule as `SITE_NAV_LINKS`: the
 * Product column is hidden while it has none.
 *
 * @type {readonly SiteFooterLink[]}
 */
export const SITE_FOOTER_LINKS: readonly SiteFooterLink[] = [
  { anchor: 'views', label: $localize`:@@site.footer.views:Views`, column: 'product' },
  {
    anchor: 'statuses',
    label: $localize`:@@site.footer.statuses:Statuses`,
    column: 'product',
  },
  {
    anchor: 'platform',
    label: $localize`:@@site.footer.platform:Documents and goals`,
    column: 'product',
  },
  {
    anchor: 'import',
    label: $localize`:@@site.footer.import:Import your projects`,
    column: 'resources',
  },
  { anchor: 'pricing', label: $localize`:@@site.footer.pricing:Pricing`, column: 'product' },
  { anchor: 'security', label: $localize`:@@site.footer.security:Security`, column: 'resources' },
];
