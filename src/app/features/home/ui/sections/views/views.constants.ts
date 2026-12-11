import type { CwPriorityKey } from '@cadenway/ui/components/priority-icon';
import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

/**
 * Type HomeViewKey
 *
 * @description
 * The six views of the demo, in tab order.
 *
 * @type {'list' | 'board' | 'calendar' | 'gantt' | 'workload' | 'sheet'}
 */
export type HomeViewKey = 'list' | 'board' | 'calendar' | 'gantt' | 'workload' | 'sheet';

/**
 * Type HomeViewsStatus
 *
 * @description
 * The task statuses the demo sprint uses.
 *
 * @type {Extract<CwStatusKey, 'todo' | 'progress' | 'review' | 'done'>}
 */
export type HomeViewsStatus = Extract<CwStatusKey, 'todo' | 'progress' | 'review' | 'done'>;

/**
 * Interface HomeViewTab
 *
 * @description
 * A tab of the view switcher.
 */
export interface HomeViewTab {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * View the tab shows, also the suffix of the tab's element id.
   *
   * @type {HomeViewKey}
   * @readonly
   */
  readonly key: HomeViewKey;

  /**
   * Property label
   *
   * @description
   * Translated tab text.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property icon
   *
   * @description
   * Phosphor bold icon name drawn before the label, registered by the section.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;
  // #endregion
}

/**
 * Interface HomeViewsPerson
 *
 * @description
 * A member of the demo team. Names are demo data and stay the same in every language.
 */
export interface HomeViewsPerson {
  // #region Properties
  /**
   * Property name
   *
   * @description
   * Full name, from which the avatar draws its initials.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property firstName
   *
   * @description
   * First name, shown in the Assignee column of the sheet.
   *
   * @type {string}
   * @readonly
   */
  readonly firstName: string;
  // #endregion
}

/**
 * Interface HomeViewsTask
 *
 * @description
 * A task of the demo sprint, shared by every view.
 */
export interface HomeViewsTask {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Task key, such as `CAD-482`.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property title
   *
   * @description
   * Translated task title.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property status
   *
   * @description
   * Status of the task.
   *
   * @type {HomeViewsStatus}
   * @readonly
   */
  readonly status: HomeViewsStatus;

  /**
   * Property priority
   *
   * @description
   * Priority of the task.
   *
   * @type {CwPriorityKey}
   * @readonly
   */
  readonly priority: CwPriorityKey;

  /**
   * Property assignees
   *
   * @description
   * People the task is assigned to.
   *
   * @type {readonly HomeViewsPerson[]}
   * @readonly
   */
  readonly assignees: readonly HomeViewsPerson[];

  /**
   * Property due
   *
   * @description
   * Translated due date, relative to the demo's today (Tuesday, November 10, 2026).
   *
   * @type {string}
   * @readonly
   */
  readonly due: string;

  /**
   * Property dueToday
   *
   * @description
   * Whether the task is due on the demo's today, which highlights the date.
   *
   * @type {boolean}
   * @readonly
   */
  readonly dueToday: boolean;

  /**
   * Property tags
   *
   * @description
   * Translated labels of the task.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly tags: readonly string[];

  /**
   * Property estimate
   *
   * @description
   * Translated estimate in story points.
   *
   * @type {string}
   * @readonly
   */
  readonly estimate: string;
  // #endregion
}

/**
 * Interface HomeViewsTaskGroup
 *
 * @description
 * The tasks of one status: a group of the list or a column of the board.
 */
export interface HomeViewsTaskGroup {
  // #region Properties
  /**
   * Property status
   *
   * @description
   * Status shared by the tasks.
   *
   * @type {HomeViewsStatus}
   * @readonly
   */
  readonly status: HomeViewsStatus;

  /**
   * Property label
   *
   * @description
   * Translated status name.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property tasks
   *
   * @description
   * Tasks of the status, in sprint order.
   *
   * @type {readonly HomeViewsTask[]}
   * @readonly
   */
  readonly tasks: readonly HomeViewsTask[];
  // #endregion
}

/**
 * Interface HomeViewsCalendarChip
 *
 * @description
 * An entry of a calendar day.
 */
export interface HomeViewsCalendarChip {
  // #region Properties
  /**
   * Property label
   *
   * @description
   * Translated text of the entry.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property tone
   *
   * @description
   * CSS color of the entry's dot and tint, a token custom property.
   *
   * @type {string}
   * @readonly
   */
  readonly tone: string;
  // #endregion
}

/**
 * Interface HomeViewsCalendarDay
 *
 * @description
 * A cell of the six-week month grid.
 */
export interface HomeViewsCalendarDay {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Stable ISO date of the cell, such as `2026-11-10`.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property day
   *
   * @description
   * Day of the month.
   *
   * @type {number}
   * @readonly
   */
  readonly day: number;

  /**
   * Property inMonth
   *
   * @description
   * Whether the day belongs to November; other days are muted.
   *
   * @type {boolean}
   * @readonly
   */
  readonly inMonth: boolean;

  /**
   * Property today
   *
   * @description
   * Whether the day is the demo's today.
   *
   * @type {boolean}
   * @readonly
   */
  readonly today: boolean;

  /**
   * Property chips
   *
   * @description
   * Entries of the day.
   *
   * @type {readonly HomeViewsCalendarChip[]}
   * @readonly
   */
  readonly chips: readonly HomeViewsCalendarChip[];
  // #endregion
}

/**
 * Interface HomeViewsGanttDay
 *
 * @description
 * A column of the Gantt timeline.
 */
export interface HomeViewsGanttDay {
  // #region Properties
  /**
   * Property day
   *
   * @description
   * Day of November.
   *
   * @type {number}
   * @readonly
   */
  readonly day: number;

  /**
   * Property letter
   *
   * @description
   * Translated initial of the weekday.
   *
   * @type {string}
   * @readonly
   */
  readonly letter: string;

  /**
   * Property weekend
   *
   * @description
   * Whether the day is a Saturday or a Sunday, which shades its column.
   *
   * @type {boolean}
   * @readonly
   */
  readonly weekend: boolean;

  /**
   * Property today
   *
   * @description
   * Whether the day is the demo's today.
   *
   * @type {boolean}
   * @readonly
   */
  readonly today: boolean;
  // #endregion
}

/**
 * Interface HomeViewsGanttRow
 *
 * @description
 * A row of the Gantt: a task bar or a milestone.
 */
export interface HomeViewsGanttRow {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Stable key of the row: the task key, or `milestone` for the milestone.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property id
   *
   * @description
   * Task key shown before the title, or null for the milestone.
   *
   * @type {string | null}
   * @readonly
   */
  readonly id: string | null;

  /**
   * Property title
   *
   * @description
   * Translated title of the task or of the milestone.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property status
   *
   * @description
   * Status drawn before the title.
   *
   * @type {HomeViewsStatus}
   * @readonly
   */
  readonly status: HomeViewsStatus;

  /**
   * Property firstDay
   *
   * @description
   * Day of November 2026 the bar starts on, or the milestone's day.
   *
   * @type {number}
   * @readonly
   */
  readonly firstDay: number;

  /**
   * Property lastDay
   *
   * @description
   * Day of November 2026 the bar ends on, or the milestone's day.
   *
   * @type {number}
   * @readonly
   */
  readonly lastDay: number;

  /**
   * Property columns
   *
   * @description
   * CSS `grid-column` of the bar or milestone on the 14-day timeline, such as `3 / span 9`.
   *
   * @type {string}
   * @readonly
   */
  readonly columns: string;

  /**
   * Property tone
   *
   * @description
   * CSS color of the bar, or null for the milestone.
   *
   * @type {string | null}
   * @readonly
   */
  readonly tone: string | null;
  // #endregion
}

/**
 * Interface HomeViewsWorkloadCell
 *
 * @description
 * The planned hours of a person on one day.
 */
export interface HomeViewsWorkloadCell {
  // #region Properties
  /**
   * Property day
   *
   * @description
   * Day of November, the cell's stable key.
   *
   * @type {number}
   * @readonly
   */
  readonly day: number;

  /**
   * Property hours
   *
   * @description
   * Translated number of hours.
   *
   * @type {string}
   * @readonly
   */
  readonly hours: string;

  /**
   * Property fill
   *
   * @description
   * Height of the bar, a CSS percentage (10 % per hour, capped at 100 %).
   *
   * @type {string}
   * @readonly
   */
  readonly fill: string;

  /**
   * Property over
   *
   * @description
   * Whether the day exceeds 8 hours, drawn in grenat.
   *
   * @type {boolean}
   * @readonly
   */
  readonly over: boolean;
  // #endregion
}

/**
 * Interface HomeViewsWorkloadRow
 *
 * @description
 * The week of one person in the workload view.
 */
export interface HomeViewsWorkloadRow {
  // #region Properties
  /**
   * Property person
   *
   * @description
   * The person.
   *
   * @type {HomeViewsPerson}
   * @readonly
   */
  readonly person: HomeViewsPerson;

  /**
   * Property cells
   *
   * @description
   * Monday to Friday.
   *
   * @type {readonly HomeViewsWorkloadCell[]}
   * @readonly
   */
  readonly cells: readonly HomeViewsWorkloadCell[];

  /**
   * Property total
   *
   * @description
   * Translated total of the week.
   *
   * @type {string}
   * @readonly
   */
  readonly total: string;
  // #endregion
}

/**
 * Function hours
 *
 * @description
 * Writes a number of hours.
 *
 * @param {number} value - Number of hours.
 * @returns {string} The translated duration, such as `6 h`.
 */
function hours(value: number): string {
  return $localize`:@@home.views.hours:${value}:hours: h`;
}

/**
 * Function points
 *
 * @description
 * Writes an estimate in story points.
 *
 * @param {number} value - Number of points.
 * @returns {string} The translated estimate, such as `8 pts`.
 */
function points(value: number): string {
  return $localize`:@@home.views.points:${value}:points: pts`;
}

/**
 * Constant PEOPLE
 *
 * @description
 * The demo team.
 *
 * @type {Readonly<Record<'cm' | 'ir' | 'hd' | 'lp', HomeViewsPerson>>}
 */
const PEOPLE: Readonly<Record<'cm' | 'ir' | 'hd' | 'lp', HomeViewsPerson>> = {
  cm: { name: 'Camille Martin', firstName: 'Camille' },
  ir: { name: 'Inès Roux', firstName: 'Inès' },
  hd: { name: 'Hugo Dubois', firstName: 'Hugo' },
  lp: { name: 'Léa Petit', firstName: 'Léa' },
};

/**
 * Constant TAGS
 *
 * @description
 * Translated labels of the demo tasks.
 *
 * @type {Readonly<Record<'auth' | 'front' | 'back' | 'security' | 'notifications' | 'billing', string>>}
 */
const TAGS: Readonly<
  Record<'auth' | 'front' | 'back' | 'security' | 'notifications' | 'billing', string>
> = {
  auth: $localize`:@@home.views.tag.auth:Auth`,
  front: $localize`:@@home.views.tag.front:Front`,
  back: $localize`:@@home.views.tag.back:Back`,
  security: $localize`:@@home.views.tag.security:Security`,
  notifications: $localize`:@@home.views.tag.notifications:Notifications`,
  billing: $localize`:@@home.views.tag.billing:Billing`,
};

/**
 * Constant HOME_VIEWS_STATUS_LABELS
 *
 * @description
 * Translated names of the statuses of the demo sprint.
 *
 * @type {Readonly<Record<HomeViewsStatus, string>>}
 */
export const HOME_VIEWS_STATUS_LABELS: Readonly<Record<HomeViewsStatus, string>> = {
  todo: $localize`:@@home.views.status.todo:To do`,
  progress: $localize`:@@home.views.status.progress:In progress`,
  review: $localize`:@@home.views.status.review:In review`,
  done: $localize`:@@home.views.status.done:Done`,
};

/**
 * Constant HOME_VIEWS_PRIORITY_LABELS
 *
 * @description
 * Translated names of the priorities.
 *
 * @type {Readonly<Record<CwPriorityKey, string>>}
 */
export const HOME_VIEWS_PRIORITY_LABELS: Readonly<Record<CwPriorityKey, string>> = {
  urgente: $localize`:@@home.views.priority.urgent:Urgent`,
  haute: $localize`:@@home.views.priority.high:High`,
  moyenne: $localize`:@@home.views.priority.medium:Medium`,
  basse: $localize`:@@home.views.priority.low:Low`,
};

/**
 * Constant STATUS_TONES
 *
 * @description
 * Color of each status on the calendar and the Gantt, as in the mockup.
 *
 * @type {Readonly<Record<HomeViewsStatus, string>>}
 */
const STATUS_TONES: Readonly<Record<HomeViewsStatus, string>> = {
  todo: 'var(--ink-muted)',
  progress: 'var(--balise)',
  review: 'var(--cornaline)',
  done: 'var(--jade)',
};

/**
 * Constant HOME_VIEW_TABS
 *
 * @description
 * The tabs of the view switcher, in order.
 *
 * @type {readonly HomeViewTab[]}
 */
export const HOME_VIEW_TABS: readonly HomeViewTab[] = [
  { key: 'list', label: $localize`:@@home.views.tab.list:List`, icon: 'phosphorListBulletsBold' },
  { key: 'board', label: $localize`:@@home.views.tab.board:Board`, icon: 'phosphorKanbanBold' },
  {
    key: 'calendar',
    label: $localize`:@@home.views.tab.calendar:Calendar`,
    icon: 'phosphorCalendarBlankBold',
  },
  {
    key: 'gantt',
    label: $localize`:@@home.views.tab.gantt:Gantt`,
    icon: 'phosphorChartBarHorizontalBold',
  },
  {
    key: 'workload',
    label: $localize`:@@home.views.tab.workload:Workload`,
    icon: 'phosphorUsersThreeBold',
  },
  { key: 'sheet', label: $localize`:@@home.views.tab.sheet:Sheet`, icon: 'phosphorTableBold' },
];

/**
 * Constant HOME_VIEWS_TASKS
 *
 * @description
 * The tasks of sprint 14, shared by every view, in sprint order.
 *
 * @type {readonly HomeViewsTask[]}
 */
export const HOME_VIEWS_TASKS: readonly HomeViewsTask[] = [
  {
    id: 'CAD-482',
    title: $localize`:@@home.views.task.cad-482:Redesign the SSO sign-in screen`,
    status: 'progress',
    priority: 'haute',
    assignees: [PEOPLE.cm, PEOPLE.ir],
    due: $localize`:@@home.views.due.nov-12:Nov 12`,
    dueToday: false,
    tags: [TAGS.auth, TAGS.front],
    estimate: points(8),
  },
  {
    id: 'CAD-479',
    title: $localize`:@@home.views.task.cad-479:Rate-limit API tokens`,
    status: 'progress',
    priority: 'urgente',
    assignees: [PEOPLE.hd],
    due: $localize`:@@home.views.due.today:Today`,
    dueToday: true,
    tags: [TAGS.back, TAGS.security],
    estimate: points(5),
  },
  {
    id: 'CAD-475',
    title: $localize`:@@home.views.task.cad-475:CSV export of filtered tasks`,
    status: 'review',
    priority: 'moyenne',
    assignees: [PEOPLE.lp],
    due: $localize`:@@home.views.due.nov-14:Nov 14`,
    dueToday: false,
    tags: [TAGS.back],
    estimate: points(3),
  },
  {
    id: 'CAD-484',
    title: $localize`:@@home.views.task.cad-484:Email notifications for mentions`,
    status: 'review',
    priority: 'basse',
    assignees: [PEOPLE.lp, PEOPLE.cm],
    due: $localize`:@@home.views.due.nov-13:Nov 13`,
    dueToday: false,
    tags: [TAGS.notifications],
    estimate: points(3),
  },
  {
    id: 'CAD-488',
    title: $localize`:@@home.views.task.cad-488:Organization quotas page`,
    status: 'todo',
    priority: 'haute',
    assignees: [PEOPLE.cm],
    due: $localize`:@@home.views.due.nov-18:Nov 18`,
    dueToday: false,
    tags: [TAGS.front, TAGS.billing],
    estimate: points(5),
  },
  {
    id: 'CAD-490',
    title: $localize`:@@home.views.task.cad-490:Regenerate MFA backup codes`,
    status: 'todo',
    priority: 'moyenne',
    assignees: [PEOPLE.hd],
    due: $localize`:@@home.views.due.nov-20:Nov 20`,
    dueToday: false,
    tags: [TAGS.security],
    estimate: points(2),
  },
  {
    id: 'CAD-471',
    title: $localize`:@@home.views.task.cad-471:Gantt: drag to reschedule`,
    status: 'done',
    priority: 'haute',
    assignees: [PEOPLE.ir],
    due: $localize`:@@home.views.due.nov-6:Nov 6`,
    dueToday: false,
    tags: [TAGS.front],
    estimate: points(8),
  },
];

/**
 * Function task
 *
 * @description
 * Finds a task of the sprint by key.
 *
 * @param {string} id - Task key, such as `CAD-482`.
 * @returns {HomeViewsTask} The task.
 * @throws {Error} When the sprint has no such task, a mistake in these constants.
 */
function task(id: string): HomeViewsTask {
  const found: HomeViewsTask | undefined = HOME_VIEWS_TASKS.find(
    (candidate: HomeViewsTask): boolean => candidate.id === id,
  );
  if (found === undefined) throw new Error(`The demo sprint has no task ${id}.`);
  return found;
}

/**
 * Function groupsOf
 *
 * @description
 * Groups the sprint's tasks by status, in the given status order, keeping empty groups.
 *
 * @param {readonly HomeViewsStatus[]} statuses - Statuses of the groups, in order.
 * @returns {readonly HomeViewsTaskGroup[]} One group per status.
 */
function groupsOf(statuses: readonly HomeViewsStatus[]): readonly HomeViewsTaskGroup[] {
  return statuses.map((status: HomeViewsStatus): HomeViewsTaskGroup => ({
    status,
    label: HOME_VIEWS_STATUS_LABELS[status],
    tasks: HOME_VIEWS_TASKS.filter((item: HomeViewsTask): boolean => item.status === status),
  }));
}

/**
 * Constant HOME_VIEWS_LIST_GROUPS
 *
 * @description
 * The open tasks of the list view, grouped In progress, In review, then To do.
 *
 * @type {readonly HomeViewsTaskGroup[]}
 */
export const HOME_VIEWS_LIST_GROUPS: readonly HomeViewsTaskGroup[] = groupsOf([
  'progress',
  'review',
  'todo',
]);

/**
 * Constant HOME_VIEWS_BOARD_COLUMNS
 *
 * @description
 * The columns of the board, To do to Done.
 *
 * @type {readonly HomeViewsTaskGroup[]}
 */
export const HOME_VIEWS_BOARD_COLUMNS: readonly HomeViewsTaskGroup[] = groupsOf([
  'todo',
  'progress',
  'review',
  'done',
]);

/**
 * Constant HOME_VIEWS_LIFTED_CARD
 *
 * @description
 * Key of the board card drawn as being dragged.
 *
 * @type {string}
 */
export const HOME_VIEWS_LIFTED_CARD: string = 'CAD-475';

/**
 * Constant HOME_VIEWS_WEEKDAYS
 *
 * @description
 * Translated short weekday names, Monday first.
 *
 * @type {readonly string[]}
 */
export const HOME_VIEWS_WEEKDAYS: readonly string[] = [
  $localize`:@@home.views.weekday.mon:Mon`,
  $localize`:@@home.views.weekday.tue:Tue`,
  $localize`:@@home.views.weekday.wed:Wed`,
  $localize`:@@home.views.weekday.thu:Thu`,
  $localize`:@@home.views.weekday.fri:Fri`,
  $localize`:@@home.views.weekday.sat:Sat`,
  $localize`:@@home.views.weekday.sun:Sun`,
];

/**
 * Constant WEEKDAY_LETTERS
 *
 * @description
 * Translated weekday initials, Monday first, for the Gantt timeline.
 *
 * @type {readonly string[]}
 */
const WEEKDAY_LETTERS: readonly string[] = [
  $localize`:@@home.views.weekday-letter.mon:M`,
  $localize`:@@home.views.weekday-letter.tue:T`,
  $localize`:@@home.views.weekday-letter.wed:W`,
  $localize`:@@home.views.weekday-letter.thu:T`,
  $localize`:@@home.views.weekday-letter.fri:F`,
  $localize`:@@home.views.weekday-letter.sat:S`,
  $localize`:@@home.views.weekday-letter.sun:S`,
];

/**
 * Constant TODAY
 *
 * @description
 * The demo's today: Tuesday, November 10, 2026. The demo never follows the real date.
 *
 * @type {number}
 */
const TODAY: number = 10;

/**
 * Function chipOf
 *
 * @description
 * Draws a task on the calendar: its key and title, in the color of its status.
 *
 * @param {string} id - Task key.
 * @returns {HomeViewsCalendarChip} The calendar entry.
 */
function chipOf(id: string): HomeViewsCalendarChip {
  const item: HomeViewsTask = task(id);
  return { label: `${item.id} ${item.title}`, tone: STATUS_TONES[item.status] };
}

/**
 * Constant CALENDAR_ENTRIES
 *
 * @description
 * Entries of the November calendar by day: the tasks due that day, then the sprint demo.
 *
 * @type {ReadonlyMap<number, readonly HomeViewsCalendarChip[]>}
 */
const CALENDAR_ENTRIES: ReadonlyMap<number, readonly HomeViewsCalendarChip[]> = new Map<
  number,
  readonly HomeViewsCalendarChip[]
>([
  [6, [chipOf('CAD-471')]],
  [10, [chipOf('CAD-479')]],
  [12, [chipOf('CAD-482')]],
  [13, [chipOf('CAD-484')]],
  [14, [chipOf('CAD-475')]],
  [18, [chipOf('CAD-488')]],
  [
    20,
    [
      chipOf('CAD-490'),
      {
        label: $localize`:@@home.views.calendar.sprint-demo:Sprint 14 demo`,
        tone: 'var(--amethyste)',
      },
    ],
  ],
]);

/**
 * Constant HOME_VIEWS_CALENDAR_DAYS
 *
 * @description
 * The six weeks that show November 2026 whole, Monday October 26 to Sunday December 6: 42 cells,
 * the days outside November muted.
 *
 * @type {readonly HomeViewsCalendarDay[]}
 */
export const HOME_VIEWS_CALENDAR_DAYS: readonly HomeViewsCalendarDay[] = Array.from(
  { length: 42 },
  (_: unknown, index: number): HomeViewsCalendarDay => {
    const date: Date = new Date(Date.UTC(2026, 9, 26 + index));
    const day: number = date.getUTCDate();
    const inMonth: boolean = date.getUTCMonth() === 10;
    return {
      key: date.toISOString().slice(0, 10),
      day,
      inMonth,
      today: inMonth && day === TODAY,
      chips: inMonth ? (CALENDAR_ENTRIES.get(day) ?? []) : [],
    };
  },
);

/**
 * Constant HOME_VIEWS_GANTT_DAYS
 *
 * @description
 * The Gantt timeline: Monday November 2 to Sunday November 15, today in the ninth column.
 *
 * @type {readonly HomeViewsGanttDay[]}
 */
export const HOME_VIEWS_GANTT_DAYS: readonly HomeViewsGanttDay[] = Array.from(
  { length: 14 },
  (_: unknown, index: number): HomeViewsGanttDay => ({
    day: index + 2,
    letter: WEEKDAY_LETTERS[index % 7] ?? '',
    weekend: index % 7 >= 5,
    today: index + 2 === TODAY,
  }),
);

/**
 * Function barOf
 *
 * @description
 * Draws a task on the Gantt.
 *
 * @param {string} id - Task key.
 * @param {number} column - Timeline column the bar starts in, 1 for Monday November 2.
 * @param {number} span - Number of days the bar covers.
 * @returns {HomeViewsGanttRow} The Gantt row.
 */
function barOf(id: string, column: number, span: number): HomeViewsGanttRow {
  const item: HomeViewsTask = task(id);
  return {
    key: item.id,
    id: item.id,
    title: item.title,
    status: item.status,
    firstDay: column + 1,
    lastDay: column + span,
    columns: `${String(column)} / span ${String(span)}`,
    tone: STATUS_TONES[item.status],
  };
}

/**
 * Constant HOME_VIEWS_GANTT_ROWS
 *
 * @description
 * The bars of the Gantt, then the feature-freeze milestone on Friday November 13.
 *
 * @type {readonly HomeViewsGanttRow[]}
 */
export const HOME_VIEWS_GANTT_ROWS: readonly HomeViewsGanttRow[] = [
  barOf('CAD-471', 1, 5),
  barOf('CAD-482', 3, 9),
  barOf('CAD-479', 8, 2),
  barOf('CAD-475', 5, 9),
  barOf('CAD-484', 8, 5),
  barOf('CAD-488', 10, 5),
  {
    key: 'milestone',
    id: null,
    title: $localize`:@@home.views.gantt.feature-freeze:Feature freeze`,
    status: 'todo',
    firstDay: 13,
    lastDay: 13,
    columns: '12 / span 1',
    tone: null,
  },
];

/**
 * Constant HOME_VIEWS_WORKLOAD_DAYS
 *
 * @description
 * Translated headings of the workload columns, Monday November 9 to Friday November 13.
 *
 * @type {readonly string[]}
 */
export const HOME_VIEWS_WORKLOAD_DAYS: readonly string[] = HOME_VIEWS_WEEKDAYS.slice(0, 5).map(
  (weekday: string, index: number): string => `${weekday} ${String(index + 9)}`,
);

/**
 * Function workloadOf
 *
 * @description
 * Builds the week of a person from their planned hours.
 *
 * @param {HomeViewsPerson} person - The person.
 * @param {readonly number[]} planned - Hours planned Monday to Friday.
 * @returns {HomeViewsWorkloadRow} The workload row.
 */
function workloadOf(person: HomeViewsPerson, planned: readonly number[]): HomeViewsWorkloadRow {
  return {
    person,
    cells: planned.map((value: number, index: number): HomeViewsWorkloadCell => ({
      day: index + 9,
      hours: hours(value),
      fill: `${String(Math.min(100, value * 10))}%`,
      over: value > 8,
    })),
    total: hours(planned.reduce((sum: number, value: number): number => sum + value, 0)),
  };
}

/**
 * Constant HOME_VIEWS_WORKLOAD_ROWS
 *
 * @description
 * The planned hours of the team for the week of November 9; above 8 hours a day is overload.
 *
 * @type {readonly HomeViewsWorkloadRow[]}
 */
export const HOME_VIEWS_WORKLOAD_ROWS: readonly HomeViewsWorkloadRow[] = [
  workloadOf(PEOPLE.cm, [6, 8, 7, 9, 5]),
  workloadOf(PEOPLE.ir, [4, 6, 8, 6, 3]),
  workloadOf(PEOPLE.hd, [8, 8, 10, 7, 6]),
  workloadOf(PEOPLE.lp, [3, 5, 4, 6, 2]),
];

/**
 * Constant HOME_VIEWS_EDITED_ROW
 *
 * @description
 * Key of the sheet row whose estimate is drawn as being edited.
 *
 * @type {string}
 */
export const HOME_VIEWS_EDITED_ROW: string = 'CAD-475';
