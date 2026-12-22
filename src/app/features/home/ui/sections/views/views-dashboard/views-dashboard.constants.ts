import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

import {
  SAMPLE_PEOPLE,
  SAMPLE_TASKS,
  type SampleTask,
} from '../../../../constants/sample-workspace/sample-workspace.constants';

/**
 * Function weekLabel
 *
 * @description
 * Writes the short name of a week.
 *
 * @param {number} week - ISO week number.
 * @returns {string} The translated name, such as `W38`.
 */
function weekLabel(week: number): string {
  return $localize`:@@home.views.dashboard.week:W${String(week)}:week:`;
}

/**
 * Interface DashboardFigure
 *
 * @description
 * One of the figures at the top of the dashboard.
 */
export interface DashboardFigure {
  // #region Properties
  /**
   * Property label
   *
   * @description
   * Translated name.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property value
   *
   * @description
   * Number of tasks.
   *
   * @type {number}
   * @readonly
   */
  readonly value: number;

  /**
   * Property scope
   *
   * @description
   * Translated scope of the number.
   *
   * @type {string}
   * @readonly
   */
  readonly scope: string;

  /**
   * Property negative
   *
   * @description
   * Whether the number is a problem and takes the color of late tasks.
   *
   * @type {boolean}
   * @readonly
   */
  readonly negative?: boolean;
  // #endregion
}

/**
 * Constant DASHBOARD_FIGURES
 *
 * @description
 * The four figures of the dashboard. The open tasks are the sum of `DASHBOARD_STATUSES`, the
 * completed ones the sum of `DASHBOARD_WEEKS`.
 *
 * @type {readonly DashboardFigure[]}
 */
export const DASHBOARD_FIGURES: readonly DashboardFigure[] = [
  {
    label: $localize`:@@home.views.dashboard.open:Open tasks`,
    value: 95,
    scope: $localize`:@@home.views.dashboard.open-scope:all spaces`,
  },
  {
    label: $localize`:@@home.views.dashboard.completed:Completed`,
    value: 52,
    scope: $localize`:@@home.views.dashboard.completed-scope:last 8 weeks`,
  },
  {
    label: $localize`:@@home.views.dashboard.late:Late`,
    value: 18,
    scope: $localize`:@@home.views.dashboard.late-scope:past due`,
    negative: true,
  },
  {
    label: $localize`:@@home.views.dashboard.blocked:Blocked`,
    value: 6,
    scope: $localize`:@@home.views.dashboard.blocked-scope:to unblock`,
  },
];

/**
 * Interface DashboardWeek
 *
 * @description
 * A week of the chart of completed tasks.
 */
export interface DashboardWeek {
  // #region Properties
  /**
   * Property label
   *
   * @description
   * Translated short name, such as `W38`.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property completed
   *
   * @description
   * Tasks completed in the week.
   *
   * @type {number}
   * @readonly
   */
  readonly completed: number;

  /**
   * Property labelled
   *
   * @description
   * Whether the number is written above the bar: the best week and the current one.
   *
   * @type {boolean}
   * @readonly
   */
  readonly labelled?: boolean;

  /**
   * Property current
   *
   * @description
   * Whether the week is the current one, whose bar is lighter.
   *
   * @type {boolean}
   * @readonly
   */
  readonly current?: boolean;
  // #endregion
}

/**
 * Constant DASHBOARD_WEEKS_MAX
 *
 * @description
 * Top of the chart's scale, in tasks.
 *
 * @type {number}
 */
export const DASHBOARD_WEEKS_MAX: number = 12;

/**
 * Constant DASHBOARD_WEEKS
 *
 * @description
 * The last eight weeks, up to the week of `SAMPLE_TODAY`.
 *
 * @type {readonly DashboardWeek[]}
 */
export const DASHBOARD_WEEKS: readonly DashboardWeek[] = [
  { label: weekLabel(38), completed: 6 },
  { label: weekLabel(39), completed: 8 },
  { label: weekLabel(40), completed: 5 },
  { label: weekLabel(41), completed: 8 },
  { label: weekLabel(42), completed: 6 },
  { label: weekLabel(43), completed: 9, labelled: true },
  { label: weekLabel(44), completed: 7 },
  { label: weekLabel(45), completed: 3, labelled: true, current: true },
];

/**
 * Interface DashboardLateTask
 *
 * @description
 * A row of the late tasks.
 */
export interface DashboardLateTask extends Pick<SampleTask, 'title' | 'due' | 'people'> {
  // #region Properties
  /**
   * Property status
   *
   * @description
   * Status of the task.
   *
   * @type {CwStatusKey}
   * @readonly
   */
  readonly status: CwStatusKey;
  // #endregion
}

/**
 * Constant DASHBOARD_LATE_TASKS
 *
 * @description
 * The first late tasks of the team, all in sprint 14, oldest due date first.
 *
 * @type {readonly DashboardLateTask[]}
 */
export const DASHBOARD_LATE_TASKS: readonly DashboardLateTask[] = [
  { ...SAMPLE_TASKS[500], status: 'todo' },
  {
    title: $localize`:@@home.views.dashboard.task.entra:Guide: set up Entra ID`,
    status: 'waiting',
    due: '2026-11-03',
    people: [SAMPLE_PEOPLE.lea],
  },
  {
    title: $localize`:@@home.views.dashboard.task.tokens:Revoke tokens unused for 90 days`,
    status: 'todo',
    due: '2026-11-03',
    people: [SAMPLE_PEOPLE.ines],
  },
  {
    title: $localize`:@@home.views.dashboard.task.guests:External guests: badge and limited access`,
    status: 'todo',
    due: '2026-11-03',
    people: [SAMPLE_PEOPLE.camille],
  },
  {
    title: $localize`:@@home.views.dashboard.task.release-notes:Sprint 14 release notes`,
    status: 'waiting',
    due: '2026-11-03',
    people: [SAMPLE_PEOPLE.lea],
  },
  { ...SAMPLE_TASKS[528], status: 'testing' },
  {
    title: $localize`:@@home.views.dashboard.task.goals:Goals: measurable key results`,
    status: 'blocked',
    due: '2026-11-04',
    people: [SAMPLE_PEOPLE.lea, SAMPLE_PEOPLE.ines],
  },
];

/**
 * Constant DASHBOARD_CAPACITY
 *
 * @description
 * Open tasks a person takes on in a sprint, above which the dashboard says they are overloaded.
 *
 * @type {number}
 */
export const DASHBOARD_CAPACITY: number = 6;

/**
 * Interface DashboardLoad
 *
 * @description
 * Open tasks assigned to a person.
 */
export interface DashboardLoad {
  // #region Properties
  /**
   * Property person
   *
   * @description
   * Name of the person.
   *
   * @type {string}
   * @readonly
   */
  readonly person: string;

  /**
   * Property open
   *
   * @description
   * Number of open tasks.
   *
   * @type {number}
   * @readonly
   */
  readonly open: number;
  // #endregion
}

/**
 * Constant DASHBOARD_WORKLOAD
 *
 * @description
 * Workload of the team, each person above `DASHBOARD_CAPACITY`.
 *
 * @type {readonly DashboardLoad[]}
 */
export const DASHBOARD_WORKLOAD: readonly DashboardLoad[] = [
  { person: SAMPLE_PEOPLE.camille, open: 25 },
  { person: SAMPLE_PEOPLE.ines, open: 27 },
  { person: SAMPLE_PEOPLE.hugo, open: 27 },
  { person: SAMPLE_PEOPLE.lea, open: 21 },
];

/**
 * Interface DashboardStatus
 *
 * @description
 * Open tasks in a status.
 */
export interface DashboardStatus {
  // #region Properties
  /**
   * Property status
   *
   * @description
   * The status.
   *
   * @type {CwStatusKey}
   * @readonly
   */
  readonly status: CwStatusKey;

  /**
   * Property count
   *
   * @description
   * Number of tasks.
   *
   * @type {number}
   * @readonly
   */
  readonly count: number;
  // #endregion
}

/**
 * Constant DASHBOARD_STATUSES
 *
 * @description
 * Open tasks per status, in the order of the workflow.
 *
 * @type {readonly DashboardStatus[]}
 */
export const DASHBOARD_STATUSES: readonly DashboardStatus[] = [
  { status: 'triage', count: 5 },
  { status: 'backlog', count: 5 },
  { status: 'todo', count: 34 },
  { status: 'progress', count: 24 },
  { status: 'review', count: 11 },
  { status: 'testing', count: 5 },
  { status: 'waiting', count: 5 },
  { status: 'blocked', count: 6 },
];
