/**
 * Interface AppWindowRow
 *
 * @description
 * A row of the drawn sidebar.
 */
export interface AppWindowRow {
  // #region Properties
  /**
   * Property icon
   *
   * @description
   * Icon name.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property tint
   *
   * @description
   * Utility class of the icon's color; the muted text color when absent.
   *
   * @type {string}
   * @readonly
   */
  readonly tint?: string;

  /**
   * Property label
   *
   * @description
   * Translated label.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property count
   *
   * @description
   * Number at the end of the row.
   *
   * @type {number}
   * @readonly
   */
  readonly count?: number;

  /**
   * Property current
   *
   * @description
   * Whether the row is the list on screen.
   *
   * @type {boolean}
   * @readonly
   */
  readonly current?: boolean;

  /**
   * Property restricted
   *
   * @description
   * Whether only invited members see the space, which its row marks with a lock.
   *
   * @type {boolean}
   * @readonly
   */
  readonly restricted?: boolean;
  // #endregion
}

/**
 * Constant SAMPLE_SPRINT
 *
 * @description
 * Name of the sprint on screen, which the sidebar, the breadcrumb and the title repeat.
 *
 * @type {string}
 */
export const SAMPLE_SPRINT: string = $localize`:@@home.sample.sprint:Sprint 14`;

/**
 * Constant APP_WINDOW_RAIL
 *
 * @description
 * Icons of the rail above the search: the personal pages, then the current area.
 *
 * @type {readonly string[]}
 */
export const APP_WINDOW_RAIL: readonly string[] = [
  'phosphorHouseBold',
  'phosphorTrayBold',
  'phosphorCheckSquareBold',
  'phosphorSquaresFourFill',
  'phosphorChartBarBold',
  'phosphorTargetBold',
  'phosphorFileTextBold',
];

/**
 * Constant APP_WINDOW_DASHBOARD_RAIL
 *
 * @description
 * The same icons on the dashboard, where the dashboard is the current area.
 *
 * @type {readonly string[]}
 */
export const APP_WINDOW_DASHBOARD_RAIL: readonly string[] = [
  'phosphorHouseBold',
  'phosphorTrayBold',
  'phosphorCheckSquareBold',
  'phosphorSquaresFourBold',
  'phosphorChartBarFill',
  'phosphorTargetBold',
  'phosphorFileTextBold',
];

/**
 * Constant APP_WINDOW_FAVORITES
 *
 * @description
 * Favorite lists of the sidebar.
 *
 * @type {readonly AppWindowRow[]}
 */
export const APP_WINDOW_FAVORITES: readonly AppWindowRow[] = [
  { icon: 'phosphorLightningFill', tint: 'text-amethyste', label: SAMPLE_SPRINT, current: true },
  { icon: 'phosphorBugBold', label: $localize`:@@home.sample.nav.critical-bugs:Critical bugs` },
  { icon: 'phosphorFlagBold', label: $localize`:@@home.sample.nav.roadmap:Roadmap` },
];

/**
 * Constant APP_WINDOW_LISTS
 *
 * @description
 * Lists of the Product space, which the sidebar shows open.
 *
 * @type {readonly AppWindowRow[]}
 */
export const APP_WINDOW_LISTS: readonly AppWindowRow[] = [
  {
    icon: 'phosphorListBulletsBold',
    label: $localize`:@@home.sample.nav.backlog:Backlog`,
    count: 4,
  },
  {
    icon: 'phosphorLightningFill',
    tint: 'text-amethyste',
    label: SAMPLE_SPRINT,
    count: 98,
    current: true,
  },
  {
    icon: 'phosphorBugBold',
    tint: 'text-grenat',
    label: $localize`:@@home.sample.nav.bugs:Bugs`,
    count: 3,
  },
  {
    icon: 'phosphorFlagBold',
    label: $localize`:@@home.sample.nav.roadmap:Roadmap`,
    count: 3,
  },
];

/**
 * Constant APP_WINDOW_SPACES
 *
 * @description
 * The other spaces of the sidebar, closed.
 *
 * @type {readonly AppWindowRow[]}
 */
export const APP_WINDOW_SPACES: readonly AppWindowRow[] = [
  {
    icon: 'phosphorPaintBrushFill',
    tint: 'text-cornaline',
    label: $localize`:@@home.sample.nav.design:Design`,
    count: 5,
    restricted: true,
  },
  {
    icon: 'phosphorMegaphoneFill',
    tint: 'text-balise',
    label: $localize`:@@home.sample.nav.marketing:Marketing`,
    count: 5,
  },
  {
    icon: 'phosphorGearFill',
    tint: 'text-jade',
    label: $localize`:@@home.sample.nav.operations:Operations`,
    count: 6,
  },
];

/**
 * Constant APP_WINDOW_FOOTER
 *
 * @description
 * Links at the foot of the sidebar.
 *
 * @type {readonly AppWindowRow[]}
 */
export const APP_WINDOW_FOOTER: readonly AppWindowRow[] = [
  {
    icon: 'phosphorUsersThreeBold',
    label: $localize`:@@home.sample.nav.plan:Team plan · 18 / 25 seats`,
  },
  { icon: 'phosphorTrashBold', label: $localize`:@@home.sample.nav.trash:Trash`, count: 2 },
  { icon: 'phosphorArchiveBold', label: $localize`:@@home.sample.nav.archives:Archives`, count: 3 },
];
