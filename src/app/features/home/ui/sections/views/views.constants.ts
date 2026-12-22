/**
 * Type HomeViewKey
 *
 * @description
 * Keys of the views shown in the window: the board, the Gantt chart and the team dashboard.
 *
 * @type {'board' | 'gantt' | 'dashboard'}
 */
export type HomeViewKey = 'board' | 'gantt' | 'dashboard';

/**
 * Interface HomeView
 *
 * @description
 * A role of the team, with the view it works in.
 */
export interface HomeView {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * View the role opens, and value of its tab.
   *
   * @type {HomeViewKey}
   * @readonly
   */
  readonly key: HomeViewKey;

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
   * Property role
   *
   * @description
   * Translated name of the role.
   *
   * @type {string}
   * @readonly
   */
  readonly role: string;

  /**
   * Property text
   *
   * @description
   * Translated sentence on how the role uses the view.
   *
   * @type {string}
   * @readonly
   */
  readonly text: string;

  /**
   * Property picture
   *
   * @description
   * Translated description of the picture, for assistive technologies.
   *
   * @type {string}
   * @readonly
   */
  readonly picture: string;
  // #endregion
}

/**
 * Constant HOME_VIEWS
 *
 * @description
 * The three roles, in the order of their tabs. The first one is on screen until the visitor picks
 * another.
 *
 * @type {readonly [HomeView, ...HomeView[]]}
 */
export const HOME_VIEWS: readonly [HomeView, ...HomeView[]] = [
  {
    key: 'board',
    icon: 'phosphorCodeBold',
    role: $localize`:@@home.views.development.role:Development`,
    text: $localize`:@@home.views.development.text:Works on the board, with one column per status, a work-in-progress limit and the pull requests linked to each task.`,
    picture: $localize`:@@home.views.development.picture:The board of sprint 14: task CAD-482 moves from In progress to In review.`,
  },
  {
    key: 'gantt',
    icon: 'phosphorChartBarHorizontalBold',
    role: $localize`:@@home.views.product.role:Product`,
    text: $localize`:@@home.views.product.text:Plans on the Gantt: bars are dragged to reschedule, and dependencies show what has to wait.`,
    picture: $localize`:@@home.views.product.picture:The Gantt of sprint 14 in November 2026: tasks as bars, the line of November 8 and dependency arrows.`,
  },
  {
    key: 'dashboard',
    icon: 'phosphorUsersThreeBold',
    role: $localize`:@@home.views.lead.role:Team lead`,
    text: $localize`:@@home.views.lead.text:Follows the dashboard: tasks completed per week, late and blocked work, and each person’s workload.`,
    picture: $localize`:@@home.views.lead.picture:The team dashboard: 95 open tasks, 52 completed, 18 late, 6 blocked, the tasks completed per week and the workload of four people, each above their capacity of 6.`,
  },
];

/**
 * Constant HOME_VIEWS_PANEL_ID
 *
 * @description
 * Id of the panel the tabs control.
 *
 * @type {string}
 */
export const HOME_VIEWS_PANEL_ID: string = 'home-views-panel';

/**
 * Function homeViewLabelId
 *
 * @description
 * Id of the name of a role, which labels its tab and, while it is selected, the panel.
 *
 * @param {HomeViewKey} key - View of the role.
 * @returns {string} The id.
 */
export function homeViewLabelId(key: HomeViewKey): string {
  return `home-views-${key}-label`;
}
