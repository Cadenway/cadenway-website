/**
 * Type LegalSection
 *
 * @description
 * A page of the legal feature, which the section links of `cw-legal-layout` mark as current.
 *
 * @type {'privacy' | 'terms' | 'help'}
 */
export type LegalSection = 'privacy' | 'terms' | 'help';

/**
 * Interface LegalSectionLink
 *
 * @description
 * A link of the legal section navigation to one of its pages.
 */
export interface LegalSectionLink {
  // #region Properties
  /**
   * Property section
   *
   * @description
   * The page the link opens.
   *
   * @type {LegalSection}
   * @readonly
   */
  readonly section: LegalSection;

  /**
   * Property path
   *
   * @description
   * Route of the page, below the locale of the build.
   *
   * @type {string}
   * @readonly
   */
  readonly path: string;

  /**
   * Property label
   *
   * @description
   * Name of the page in the language of the build.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property icon
   *
   * @description
   * Phosphor icon of the link, bold weight.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property currentIcon
   *
   * @description
   * Phosphor icon of the link when its page is the one shown, fill weight.
   *
   * @type {string}
   * @readonly
   */
  readonly currentIcon: string;
  // #endregion
}

/**
 * Constant LEGAL_SECTION_LINKS
 *
 * @description
 * The pages of the legal feature in the mockup's order (`Legal.dc.html`): privacy, terms, help.
 *
 * @type {readonly LegalSectionLink[]}
 */
export const LEGAL_SECTION_LINKS: readonly LegalSectionLink[] = [
  {
    section: 'privacy',
    path: '/privacy',
    label: $localize`:@@legal.nav.privacy:Privacy`,
    icon: 'phosphorShieldCheckBold',
    currentIcon: 'phosphorShieldCheckFill',
  },
  {
    section: 'terms',
    path: '/terms',
    label: $localize`:@@legal.nav.terms:Terms of use`,
    icon: 'phosphorFileTextBold',
    currentIcon: 'phosphorFileTextFill',
  },
  {
    section: 'help',
    path: '/help',
    label: $localize`:@@legal.nav.help:Help`,
    icon: 'phosphorQuestionBold',
    currentIcon: 'phosphorQuestionFill',
  },
];
