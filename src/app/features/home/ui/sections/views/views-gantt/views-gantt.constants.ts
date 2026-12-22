import {
  SAMPLE_PEOPLE,
  SAMPLE_TASKS,
  SAMPLE_TODAY,
  type SampleTask,
} from '../../../../constants/sample-workspace/sample-workspace.constants';

/**
 * Type GanttTask
 *
 * @description
 * What a row of the drawn Gantt chart shows of a task.
 *
 * @type {Pick<SampleTask, 'id' | 'title' | 'people' | 'due'>}
 */
type GanttTask = Pick<SampleTask, 'id' | 'title' | 'people' | 'due'>;

/**
 * Interface GanttDay
 *
 * @description
 * A day of the time scale.
 */
export interface GanttDay {
  // #region Properties
  /**
   * Property date
   *
   * @description
   * The day, `YYYY-MM-DD`.
   *
   * @type {string}
   * @readonly
   */
  readonly date: string;

  /**
   * Property number
   *
   * @description
   * Day of the month.
   *
   * @type {number}
   * @readonly
   */
  readonly number: number;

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
   * Property weekStart
   *
   * @description
   * Whether the day starts a week, whose rule is stronger.
   *
   * @type {boolean}
   * @readonly
   */
  readonly weekStart: boolean;

  /**
   * Property today
   *
   * @description
   * Whether it is the day the sample workspace is shown on.
   *
   * @type {boolean}
   * @readonly
   */
  readonly today: boolean;
  // #endregion
}

/**
 * Interface GanttMonth
 *
 * @description
 * A month of the time scale.
 */
export interface GanttMonth {
  // #region Properties
  /**
   * Property label
   *
   * @description
   * Month and year, in the page's language.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property width
   *
   * @description
   * Width of its days in view, in pixels.
   *
   * @type {number}
   * @readonly
   */
  readonly width: number;
  // #endregion
}

/**
 * Interface GanttRow
 *
 * @description
 * A task row: its name, and its bar on the time scale.
 */
export interface GanttRow {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Task key.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property title
   *
   * @description
   * Translated title.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property people
   *
   * @description
   * Names of the assignees.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly people: readonly string[];

  /**
   * Property duration
   *
   * @description
   * Translated number of days, both ends included.
   *
   * @type {string}
   * @readonly
   */
  readonly duration: string;

  /**
   * Property left
   *
   * @description
   * Left edge of the bar, in pixels from the first day.
   *
   * @type {number}
   * @readonly
   */
  readonly left: number;

  /**
   * Property width
   *
   * @description
   * Width of the bar, in pixels.
   *
   * @type {number}
   * @readonly
   */
  readonly width: number;

  /**
   * Property progress
   *
   * @description
   * Part of the task that is done, in percent.
   *
   * @type {number}
   * @readonly
   */
  readonly progress: number;
  // #endregion
}

/**
 * Interface GanttLink
 *
 * @description
 * The visible part of a dependency: its other end is on a row below the window.
 */
export interface GanttLink {
  // #region Properties
  /**
   * Property arrives
   *
   * @description
   * Whether the visible end is the task that waits, which takes the arrow; otherwise it is the task
   * to wait for.
   *
   * @type {boolean}
   * @readonly
   */
  readonly arrives: boolean;

  /**
   * Property left
   *
   * @description
   * End of the task to wait for, in pixels from the first day.
   *
   * @type {number}
   * @readonly
   */
  readonly left: number;

  /**
   * Property width
   *
   * @description
   * Distance to the start of the task that waits, in pixels.
   *
   * @type {number}
   * @readonly
   */
  readonly width: number;

  /**
   * Property top
   *
   * @description
   * Middle of the row of the visible end, in pixels from the first row.
   *
   * @type {number}
   * @readonly
   */
  readonly top: number;
  // #endregion
}

/**
 * Constant DAY_MS
 *
 * @description
 * Milliseconds in a day. Every date is read in UTC, where all days have this length.
 *
 * @type {number}
 */
const DAY_MS: number = 86_400_000;

/**
 * Constant GANTT_DAY_WIDTH
 *
 * @description
 * Width of a day at 100% in the Day scale, in pixels.
 *
 * @type {number}
 */
export const GANTT_DAY_WIDTH: number = 32;

/**
 * Constant ROW_HEIGHT
 *
 * @description
 * Height of a task row, in pixels.
 *
 * @type {number}
 */
const ROW_HEIGHT: number = 40;

/**
 * Constant GANTT_PERIOD
 *
 * @description
 * First and last days of the period on screen: five whole weeks around the sprint.
 *
 * @type {Readonly<Record<'start' | 'end', string>>}
 */
export const GANTT_PERIOD: Readonly<Record<'start' | 'end', string>> = {
  start: '2026-10-26',
  end: '2026-11-29',
};

/**
 * Constant DAYS_IN_VIEW
 *
 * @description
 * Days the window has room for beside the names; the rest of the period is out of view, on the
 * right.
 *
 * @type {number}
 */
const DAYS_IN_VIEW: number = 26;

/**
 * Function dayLeft
 *
 * @description
 * Position of the start of a day on the time scale.
 *
 * @param {string} date - Plain date, `YYYY-MM-DD`.
 * @returns {number} Pixels from the first day of the period.
 */
function dayLeft(date: string): number {
  return ((Date.parse(date) - Date.parse(GANTT_PERIOD.start)) / DAY_MS) * GANTT_DAY_WIDTH;
}

/**
 * Function dayMiddle
 *
 * @description
 * Position of the middle of a day, where a milestone or the current day draws its line.
 *
 * @param {string} date - Plain date, `YYYY-MM-DD`.
 * @returns {number} Pixels from the first day of the period.
 */
function dayMiddle(date: string): number {
  return dayLeft(date) + GANTT_DAY_WIDTH / 2;
}

/**
 * Function ganttRow
 *
 * @description
 * Places a task on the time scale, from its start to its due date.
 *
 * @param {GanttTask} task - The task.
 * @param {string} start - First day, `YYYY-MM-DD`.
 * @param {number} progress - Part that is done, in percent.
 * @returns {GanttRow} The row.
 */
function ganttRow(task: GanttTask, start: string, progress: number): GanttRow {
  const left: number = dayLeft(start);
  const width: number = dayLeft(task.due ?? start) + GANTT_DAY_WIDTH - left;
  const days: string = String(width / GANTT_DAY_WIDTH);
  return {
    id: task.id,
    title: task.title,
    people: task.people,
    duration: $localize`:@@home.views.gantt.duration:${days}:days: d`,
    left,
    width,
    progress,
  };
}

/**
 * Function ganttLink
 *
 * @description
 * Draws a dependency between the end of a task and the start of the one that waits for it.
 *
 * @param {number} row - Index of the row of the visible end.
 * @param {string} end - Last day of the task to wait for, `YYYY-MM-DD`.
 * @param {string} start - First day of the task that waits, `YYYY-MM-DD`.
 * @param {boolean} arrives - Whether the visible end is the task that waits.
 * @returns {GanttLink} The link.
 */
function ganttLink(row: number, end: string, start: string, arrives: boolean): GanttLink {
  const left: number = dayLeft(end) + GANTT_DAY_WIDTH;
  return {
    arrives,
    left,
    width: Math.max(2, dayLeft(start) - left),
    top: (row + 0.5) * ROW_HEIGHT,
  };
}

/**
 * Constant GANTT_DAYS
 *
 * @description
 * Days of the time scale that are in view.
 *
 * @type {readonly GanttDay[]}
 */
export const GANTT_DAYS: readonly GanttDay[] = Array.from(
  { length: DAYS_IN_VIEW },
  (_: unknown, index: number): GanttDay => {
    const day: Date = new Date(Date.parse(GANTT_PERIOD.start) + index * DAY_MS);
    const date: string = day.toISOString().slice(0, 10);
    const weekday: number = day.getUTCDay();
    return {
      date,
      number: day.getUTCDate(),
      weekend: weekday === 0 || weekday === 6,
      weekStart: weekday === 1,
      today: date === SAMPLE_TODAY,
    };
  },
);

/**
 * Constant GANTT_MILESTONES
 *
 * @description
 * Lines of the four milestones of the sprint, in pixels from the first day.
 *
 * @type {readonly number[]}
 */
export const GANTT_MILESTONES: readonly number[] = [
  '2026-11-05',
  '2026-11-13',
  '2026-11-16',
  '2026-11-17',
].map(dayMiddle);

/**
 * Constant GANTT_TODAY
 *
 * @description
 * Line of the current day, in pixels from the first day.
 *
 * @type {number}
 */
export const GANTT_TODAY: number = dayMiddle(SAMPLE_TODAY);

/**
 * Constant GANTT_NARROW_SCROLL
 *
 * @description
 * How far the time scale is scrolled below 760 px, in pixels: November then starts beside the
 * names, so the narrow part of the window shown there holds the current day and the first bars.
 *
 * @type {number}
 */
export const GANTT_NARROW_SCROLL: number = dayLeft('2026-11-01');

/**
 * Constant GANTT_ROWS
 *
 * @description
 * Tasks in progress, as many as the window shows; the last one is cut by its lower edge. A task
 * that is also on the board is read from `SAMPLE_TASKS`, so its title, its due date and its people
 * are the same in both views.
 *
 * @type {readonly GanttRow[]}
 */
export const GANTT_ROWS: readonly GanttRow[] = [
  ganttRow(SAMPLE_TASKS[482], '2026-11-06', 33),
  ganttRow(SAMPLE_TASKS[479], '2026-11-05', 50),
  ganttRow(SAMPLE_TASKS[501], '2026-11-10', 40),
  ganttRow(SAMPLE_TASKS[506], '2026-11-13', 25),
  ganttRow(
    {
      id: 'CAD-512',
      title: $localize`:@@home.views.gantt.task-512:End-to-end test of the SAML flow`,
      people: [SAMPLE_PEOPLE.camille],
      due: '2026-11-12',
    },
    '2026-11-12',
    33,
  ),
  ganttRow(
    {
      id: 'CAD-519',
      title: $localize`:@@home.views.gantt.task-519:Alert at 80% of the storage quota`,
      people: [],
      due: '2026-11-16',
    },
    '2026-11-15',
    40,
  ),
  ganttRow(
    {
      id: 'CAD-521',
      title: $localize`:@@home.views.gantt.task-521:Quota history over six months`,
      people: [SAMPLE_PEOPLE.camille],
      due: '2026-11-15',
    },
    '2026-11-15',
    0,
  ),
  ganttRow(
    {
      id: 'CAD-526',
      title: $localize`:@@home.views.gantt.task-526:“Storage nearly full” banner`,
      people: [SAMPLE_PEOPLE.hugo],
      due: '2026-11-05',
    },
    '2026-11-05',
    40,
  ),
  ganttRow(
    {
      id: 'CAD-532',
      title: $localize`:@@home.views.gantt.task-532:Token shown only once, when it is created`,
      people: [SAMPLE_PEOPLE.hugo],
      due: '2026-11-17',
    },
    '2026-11-17',
    40,
  ),
];

/**
 * Constant GANTT_LINKS
 *
 * @description
 * Dependencies that touch the rows in view: two tasks wait for the SSO screen, and the rate limit
 * waits for one that ended on November 3.
 *
 * @type {readonly GanttLink[]}
 */
export const GANTT_LINKS: readonly GanttLink[] = [
  ganttLink(0, '2026-11-12', '2026-11-16', false),
  ganttLink(1, '2026-11-03', '2026-11-05', true),
  ganttLink(0, '2026-11-12', '2026-11-13', false),
];
