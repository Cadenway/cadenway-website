import type { CwHeatGridRow } from '@cadenway/ui/components/heat-grid';
import type { CwKanbanColumn } from '@cadenway/ui/components/kanban';
import type { CwPriorityKey } from '@cadenway/ui/components/priority-icon';
import type { CwStatusKey } from '@cadenway/ui/components/status-icon';
import type { CwTimelineItem } from '@cadenway/ui/components/timeline';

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
   * View the tab shows, also the value of its tab and panel in the tabs brick.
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
 * The tasks of one status: a group of the list view.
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
 * Interface HomeViewsCalendarEntry
 *
 * @description
 * An entry of the demo calendar: a task on its due date, or the sprint demo.
 */
export interface HomeViewsCalendarEntry {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable key of the entry: the task key, or `sprint-demo`.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated text of the entry: the task key and title, or the event's name.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property date
   *
   * @description
   * Day of the entry, at local midnight.
   *
   * @type {Date}
   * @readonly
   */
  readonly date: Date;

  /**
   * Property status
   *
   * @description
   * Status drawn before the label, or null for an event that is not a task.
   *
   * @type {HomeViewsStatus | null}
   * @readonly
   */
  readonly status: HomeViewsStatus | null;
  // #endregion
}

/**
 * Interface HomeViewsWorkloadItem
 *
 * @description
 * A task in a day of the workload, with the hours planned on it that day.
 */
export interface HomeViewsWorkloadItem {
  // #region Properties
  /**
   * Property task
   *
   * @description
   * The task.
   *
   * @type {HomeViewsTask}
   * @readonly
   */
  readonly task: HomeViewsTask;

  /**
   * Property hours
   *
   * @description
   * Hours planned on the task that day.
   *
   * @type {number}
   * @readonly
   */
  readonly hours: number;
  // #endregion
}

/**
 * Function homeViewsHours
 *
 * @description
 * Writes a number of hours.
 *
 * @param {number} value - Number of hours.
 * @returns {string} The translated duration, such as `6 h`.
 */
export function homeViewsHours(value: number): string {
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
 * The columns of the board, To do to Done; each column's id is the status its cards share.
 *
 * @type {readonly CwKanbanColumn[]}
 */
export const HOME_VIEWS_BOARD_COLUMNS: readonly CwKanbanColumn[] = (
  ['todo', 'progress', 'review', 'done'] as const
).map((status: HomeViewsStatus): CwKanbanColumn => ({
  id: status,
  label: HOME_VIEWS_STATUS_LABELS[status],
  status,
}));

/**
 * Constant DEMO_YEAR
 *
 * @description
 * Year of the demo sprint, which runs in November 2026.
 *
 * @type {number}
 */
const DEMO_YEAR: number = 2026;

/**
 * Constant DEMO_MONTH
 *
 * @description
 * Zero-based month of the demo sprint: November.
 *
 * @type {number}
 */
const DEMO_MONTH: number = 10;

/**
 * Constant HOME_VIEWS_TODAY_DAY
 *
 * @description
 * Day of November 2026 that is the demo's today, a Tuesday. The demo never follows the real date.
 *
 * @type {number}
 */
export const HOME_VIEWS_TODAY_DAY: number = 10;

/**
 * Function demoDay
 *
 * @description
 * Builds a day of the demo month at local midnight, the form the calendar and timeline bricks
 * compare days in.
 *
 * @param {number} day - Day of November 2026; days past the month roll into December.
 * @returns {Date} A new date, safe for the caller to keep.
 */
export function demoDay(day: number): Date {
  return new Date(DEMO_YEAR, DEMO_MONTH, day);
}

/**
 * Function calendarEntryOf
 *
 * @description
 * Puts a task on the calendar on its due date, with its key and title.
 *
 * @param {string} id - Task key.
 * @param {number} day - Day of November 2026 the task is due.
 * @returns {HomeViewsCalendarEntry} The calendar entry.
 */
function calendarEntryOf(id: string, day: number): HomeViewsCalendarEntry {
  const item: HomeViewsTask = task(id);
  return {
    id: item.id,
    label: `${item.id} ${item.title}`,
    date: demoDay(day),
    status: item.status,
  };
}

/**
 * Constant HOME_VIEWS_CALENDAR_ENTRIES
 *
 * @description
 * Entries of the November calendar: the tasks on their due dates, then the sprint demo on Friday
 * November 20.
 *
 * @type {readonly HomeViewsCalendarEntry[]}
 */
export const HOME_VIEWS_CALENDAR_ENTRIES: readonly HomeViewsCalendarEntry[] = [
  calendarEntryOf('CAD-471', 6),
  calendarEntryOf('CAD-479', 10),
  calendarEntryOf('CAD-482', 12),
  calendarEntryOf('CAD-484', 13),
  calendarEntryOf('CAD-475', 14),
  calendarEntryOf('CAD-488', 18),
  calendarEntryOf('CAD-490', 20),
  {
    id: 'sprint-demo',
    label: $localize`:@@home.views.calendar.sprint-demo:Sprint 14 demo`,
    date: demoDay(20),
    status: null,
  },
];

/**
 * Function barOf
 *
 * @description
 * Draws a task on the Gantt, from its first to its last day, both included. The demo has no late
 * task: the timeline would otherwise mark a finished bar that ended before today.
 *
 * @param {string} id - Task key.
 * @param {number} firstDay - Day of November 2026 the bar starts on.
 * @param {number} lastDay - Day of November 2026 the bar ends on.
 * @returns {CwTimelineItem} The timeline item.
 */
function barOf(id: string, firstDay: number, lastDay: number): CwTimelineItem {
  const item: HomeViewsTask = task(id);
  return {
    id: item.id,
    name: item.title,
    start: demoDay(firstDay),
    end: demoDay(lastDay),
    status: item.status,
    late: false,
  };
}

/**
 * Constant HOME_VIEWS_GANTT_ITEMS
 *
 * @description
 * The bars of the Gantt, then the feature-freeze milestone on Friday November 13.
 *
 * @type {readonly CwTimelineItem[]}
 */
export const HOME_VIEWS_GANTT_ITEMS: readonly CwTimelineItem[] = [
  barOf('CAD-471', 2, 6),
  barOf('CAD-482', 4, 12),
  barOf('CAD-479', 9, 10),
  barOf('CAD-475', 6, 14),
  barOf('CAD-484', 9, 13),
  barOf('CAD-488', 11, 15),
  {
    id: 'milestone',
    name: $localize`:@@home.views.gantt.feature-freeze:Feature freeze`,
    start: demoDay(13),
    end: demoDay(13),
    milestone: true,
  },
];

/**
 * Constant HOME_VIEWS_GANTT_FIRST_DAY
 *
 * @description
 * First day of the Gantt window, Monday November 2; the window runs two weeks, to Sunday the 15th.
 *
 * @type {number}
 */
export const HOME_VIEWS_GANTT_FIRST_DAY: number = 2;

/**
 * Constant HOME_VIEWS_GANTT_LAST_DAY
 *
 * @description
 * Last day of the Gantt window, Sunday November 15.
 *
 * @type {number}
 */
export const HOME_VIEWS_GANTT_LAST_DAY: number = 15;

/**
 * Constant HOME_VIEWS_WORKLOAD_DAYS
 *
 * @description
 * The days of the workload columns, Monday November 9 to Friday November 13.
 *
 * @type {readonly number[]}
 */
export const HOME_VIEWS_WORKLOAD_DAYS: readonly number[] = [9, 10, 11, 12, 13];

/**
 * Constant HOME_VIEWS_DAY_CAPACITY
 *
 * @description
 * Hours a person can take a day; above it the day is overloaded.
 *
 * @type {number}
 */
export const HOME_VIEWS_DAY_CAPACITY: number = 8;

/**
 * Type HomeViewsPlannedDay
 *
 * @description
 * The work a person plans on one day: pairs of a task key and the hours given to it.
 *
 * @type {readonly (readonly [string, number])[]}
 */
type HomeViewsPlannedDay = readonly (readonly [string, number])[];

/**
 * Function workloadOf
 *
 * @description
 * Builds the week of a person from the tasks they plan each day, keyed by day of the month: each
 * cell holds those tasks with their hours and sums them, and the row carries the week's capacity
 * for its total.
 *
 * @param {HomeViewsPerson} person - The person.
 * @param {readonly HomeViewsPlannedDay[]} planned - The work planned Monday to Friday.
 * @returns {CwHeatGridRow<HomeViewsWorkloadItem>} The workload row.
 */
function workloadOf(
  person: HomeViewsPerson,
  planned: readonly HomeViewsPlannedDay[],
): CwHeatGridRow<HomeViewsWorkloadItem> {
  return {
    key: person.name,
    label: person.name,
    cells: Object.fromEntries(
      HOME_VIEWS_WORKLOAD_DAYS.map((day: number, index: number) => {
        const items: HomeViewsWorkloadItem[] = (planned[index] ?? []).map(
          ([id, hours]: readonly [string, number]): HomeViewsWorkloadItem => ({
            task: task(id),
            hours,
          }),
        );
        const value: number = items.reduce(
          (sum: number, item: HomeViewsWorkloadItem): number => sum + item.hours,
          0,
        );
        return [String(day), { value, items }];
      }),
    ),
    capacity: HOME_VIEWS_DAY_CAPACITY * HOME_VIEWS_WORKLOAD_DAYS.length,
  };
}

/**
 * Constant HOME_VIEWS_WORKLOAD_ROWS
 *
 * @description
 * The planned work of the team for the week of November 9, each person on the tasks assigned to
 * them; above 8 hours a day is overload (Camille on Thursday, Hugo on Wednesday).
 *
 * @type {readonly CwHeatGridRow<HomeViewsWorkloadItem>[]}
 */
export const HOME_VIEWS_WORKLOAD_ROWS: readonly CwHeatGridRow<HomeViewsWorkloadItem>[] = [
  workloadOf(PEOPLE.cm, [
    [
      ['CAD-482', 4],
      ['CAD-484', 2],
    ],
    [
      ['CAD-482', 5],
      ['CAD-484', 3],
    ],
    [
      ['CAD-482', 4],
      ['CAD-488', 3],
    ],
    [
      ['CAD-482', 5],
      ['CAD-488', 4],
    ],
    [['CAD-488', 5]],
  ]),
  workloadOf(PEOPLE.ir, [
    [['CAD-482', 4]],
    [['CAD-482', 6]],
    [['CAD-482', 8]],
    [['CAD-482', 6]],
    [['CAD-482', 3]],
  ]),
  workloadOf(PEOPLE.hd, [
    [['CAD-479', 8]],
    [
      ['CAD-479', 6],
      ['CAD-490', 2],
    ],
    [['CAD-490', 10]],
    [['CAD-490', 7]],
    [['CAD-490', 6]],
  ]),
  workloadOf(PEOPLE.lp, [
    [['CAD-475', 3]],
    [
      ['CAD-475', 3],
      ['CAD-484', 2],
    ],
    [['CAD-484', 4]],
    [
      ['CAD-475', 4],
      ['CAD-484', 2],
    ],
    [['CAD-475', 2]],
  ]),
];
