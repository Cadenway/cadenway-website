/**
 * Interface SiteNavLink
 *
 * @description
 * An entry of the header navigation: a link to an anchor of the home page that stands for one or
 * more consecutive sections, such as Product for the views, task and platform sections.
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
 * A link of a footer column: an anchor of the home page, or another page of the site.
 */
export interface SiteFooterLink {
  // #region Properties
  /**
   * Property path
   *
   * @description
   * Path of the page the link leads to: `/` for the home page.
   *
   * @type {string}
   * @readonly
   */
  readonly path: string;

  /**
   * Property anchor
   *
   * @description
   * English id of the home page element the link scrolls to, such as `pricing`; absent for a link
   * to a whole page.
   *
   * @type {string}
   * @readonly
   */
  readonly anchor?: string;

  /**
   * Property label
   *
   * @description
   * Link text: translated, or a product name that stays the same in every language.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;
  // #endregion
}

/**
 * Interface SiteFooterColumn
 *
 * @description
 * A titled column of footer links.
 */
export interface SiteFooterColumn {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable key of the column, which names its heading's id. The footer ends the Legal column with
   * the Cookies link, which opens a dialog.
   *
   * @type {'product' | 'switch' | 'resources' | 'legal'}
   * @readonly
   */
  readonly id: 'product' | 'switch' | 'resources' | 'legal';

  /**
   * Property title
   *
   * @description
   * Heading of the column, translated.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property links
   *
   * @description
   * Links of the column, in display order. Two of them may lead to the same anchor.
   *
   * @type {readonly SiteFooterLink[]}
   * @readonly
   */
  readonly links: readonly SiteFooterLink[];
  // #endregion
}

/**
 * Constant SITE_NAV_LINKS
 *
 * @description
 * Header navigation, in page order. An entry also stands for the sections that follow it without
 * one of their own: the import and templates sections under Desktop app, the security section under
 * Pricing, the news section under FAQ. The header hides its navigation while the list is empty.
 *
 * @type {readonly SiteNavLink[]}
 */
export const SITE_NAV_LINKS: readonly SiteNavLink[] = [
  {
    anchor: 'views',
    label: $localize`:@@site.nav.product:Product`,
    sections: ['views', 'task', 'platform'],
  },
  {
    anchor: 'onboarding',
    label: $localize`:@@site.nav.onboarding:Onboarding`,
    sections: ['onboarding'],
  },
  {
    anchor: 'download',
    label: $localize`:@@site.nav.download:Desktop app`,
    sections: ['download', 'import', 'templates'],
  },
  {
    anchor: 'pricing',
    label: $localize`:@@site.nav.pricing:Pricing`,
    sections: ['security', 'pricing'],
  },
  { anchor: 'faq', label: $localize`:@@site.nav.faq:FAQ`, sections: ['faq', 'news'] },
];

/**
 * Constant SITE_FOOTER_COLUMNS
 *
 * @description
 * Columns of the footer, in display order. The Switch from column sends each tool to the part of
 * the home page that covers it: Jira and Trello to the import, Linear and ClickUp to the
 * comparison.
 *
 * @type {readonly SiteFooterColumn[]}
 */
export const SITE_FOOTER_COLUMNS: readonly SiteFooterColumn[] = [
  {
    id: 'product',
    title: $localize`:@@site.footer.product:Product`,
    links: [
      { path: '/', anchor: 'views', label: $localize`:@@site.footer.views:Views by role` },
      { path: '/', anchor: 'task', label: $localize`:@@site.footer.task:Tasks and code` },
      {
        path: '/',
        anchor: 'onboarding',
        label: $localize`:@@site.footer.onboarding:Onboarding journeys`,
      },
      { path: '/', anchor: 'download', label: $localize`:@@site.footer.download:Desktop app` },
      { path: '/', anchor: 'templates', label: $localize`:@@site.footer.templates:Templates` },
      { path: '/', anchor: 'pricing', label: $localize`:@@site.footer.pricing:Pricing` },
    ],
  },
  {
    id: 'switch',
    title: $localize`:@@site.footer.switch:Switch from`,
    links: [
      { path: '/', anchor: 'import', label: 'Jira' },
      { path: '/', anchor: 'import', label: 'Trello' },
      { path: '/', anchor: 'compare', label: 'Linear' },
      { path: '/', anchor: 'compare', label: 'ClickUp' },
    ],
  },
  {
    id: 'resources',
    title: $localize`:@@site.footer.resources:Resources`,
    links: [
      { path: '/', anchor: 'news', label: $localize`:@@site.footer.news:What’s new` },
      {
        path: '/',
        anchor: 'security',
        label: $localize`:@@site.footer.security:Security and data`,
      },
      { path: '/', anchor: 'compare', label: $localize`:@@site.footer.compare:Comparison` },
      { path: '/help', label: $localize`:@@site.footer.help:Help` },
    ],
  },
  {
    id: 'legal',
    title: $localize`:@@site.footer.legal:Legal`,
    links: [
      { path: '/privacy', label: $localize`:@@site.footer.privacy:Privacy` },
      { path: '/terms', label: $localize`:@@site.footer.terms:Terms of use` },
    ],
  },
];
