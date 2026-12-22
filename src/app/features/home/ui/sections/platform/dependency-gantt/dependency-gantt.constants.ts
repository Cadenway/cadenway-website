import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

/**
 * Interface DependencyTask
 *
 * @description
 * A task of the drawn Gantt, with its bar in days of the shown month.
 */
export interface DependencyTask {
  // #region Properties
  /**
   * Property title
   *
   * @description
   * Title of the task.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property status
   *
   * @description
   * Status of the task, which also colors its bar.
   *
   * @type {CwStatusKey}
   * @readonly
   */
  readonly status: CwStatusKey;

  /**
   * Property start
   *
   * @description
   * Day the task starts, between `DEPENDENCY_DAYS` bounds.
   *
   * @type {number}
   * @readonly
   */
  readonly start: number;

  /**
   * Property days
   *
   * @description
   * Number of days the task lasts.
   *
   * @type {number}
   * @readonly
   */
  readonly days: number;

  /**
   * Property progress
   *
   * @description
   * Share of the task already done, in percent.
   *
   * @type {number}
   * @readonly
   */
  readonly progress: number;
  // #endregion
}

/**
 * Interface DependencyGrid
 *
 * @description
 * Sizes of one version of the drawn Gantt, in pixels. They repeat the `--gantt-*` properties of the
 * template, which place the bars, so that the arrows meet them.
 */
interface DependencyGrid {
  // #region Properties
  /**
   * Property label
   *
   * @description
   * Width of the column that holds the titles.
   *
   * @type {number}
   * @readonly
   */
  readonly label: number;

  /**
   * Property day
   *
   * @description
   * Width of a day.
   *
   * @type {number}
   * @readonly
   */
  readonly day: number;

  /**
   * Property row
   *
   * @description
   * Height of a row.
   *
   * @type {number}
   * @readonly
   */
  readonly row: number;
  // #endregion
}

/**
 * Interface DependencyArrow
 *
 * @description
 * An arrow of the drawn Gantt, as two SVG paths.
 */
export interface DependencyArrow {
  // #region Properties
  /**
   * Property line
   *
   * @description
   * Path from the end of the awaited bar to the start of the waiting one.
   *
   * @type {string}
   * @readonly
   */
  readonly line: string;

  /**
   * Property head
   *
   * @description
   * Path of the arrowhead.
   *
   * @type {string}
   * @readonly
   */
  readonly head: string;
  // #endregion
}

/**
 * Interface DependencyArrows
 *
 * @description
 * One version of the arrows: the drawing is wide on a desktop page and tighter on a phone.
 */
export interface DependencyArrows {
  // #region Properties
  /**
   * Property visibility
   *
   * @description
   * Classes that show this version at the widths it is made for.
   *
   * @type {string}
   * @readonly
   */
  readonly visibility: string;

  /**
   * Property arrows
   *
   * @description
   * The arrows, in the order they are drawn.
   *
   * @type {readonly DependencyArrow[]}
   * @readonly
   */
  readonly arrows: readonly DependencyArrow[];
  // #endregion
}

/**
 * Constant DEPENDENCY_DAYS
 *
 * @description
 * Days shown by the Gantt.
 *
 * @type {readonly number[]}
 */
export const DEPENDENCY_DAYS: readonly number[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/**
 * Constant DEPENDENCY_TODAY
 *
 * @description
 * Day of the vertical line that marks today.
 *
 * @type {number}
 */
export const DEPENDENCY_TODAY: number = 8;

/**
 * Constant HEADER_HEIGHT
 *
 * @description
 * Height of the row of days, in pixels.
 *
 * @type {number}
 */
const HEADER_HEIGHT: number = 32;

/**
 * Constant BAR_INSET
 *
 * @description
 * Gap between a bar and the edges of its first and last days, in pixels.
 *
 * @type {number}
 */
const BAR_INSET: number = 2;

/**
 * Constant DEPENDENCY_TASKS
 *
 * @description
 * Tasks of the drawn Gantt, in row order.
 *
 * @type {readonly DependencyTask[]}
 */
export const DEPENDENCY_TASKS: readonly DependencyTask[] = [
  {
    title: $localize`:@@home.platform.deps.mockup:Screen mockup`,
    status: 'done',
    start: 2,
    days: 3,
    progress: 100,
  },
  {
    title: $localize`:@@home.platform.deps.build:Screen build`,
    status: 'progress',
    start: 4,
    days: 5,
    progress: 60,
  },
  {
    title: $localize`:@@home.platform.deps.copy:Screen copy`,
    status: 'review',
    start: 6,
    days: 3,
    progress: 80,
  },
  {
    title: $localize`:@@home.platform.deps.acceptance:Test with a customer`,
    status: 'todo',
    start: 10,
    days: 3,
    progress: 0,
  },
  {
    title: $localize`:@@home.platform.deps.help:Online help`,
    status: 'todo',
    start: 10,
    days: 2,
    progress: 0,
  },
  {
    title: $localize`:@@home.platform.deps.announcement:Customer notice`,
    status: 'todo',
    start: 12,
    days: 1,
    progress: 0,
  },
];

/**
 * Constant DEPENDENCY_LINKS
 *
 * @description
 * Dependencies, as pairs of indexes in `DEPENDENCY_TASKS`: the awaited task, then the waiting one.
 *
 * @type {readonly (readonly [number, number])[]}
 */
const DEPENDENCY_LINKS: readonly (readonly [number, number])[] = [
  [0, 2],
  [1, 3],
  [2, 4],
];

/**
 * Function dependencyArrow
 *
 * @description
 * Draws the arrow between two bars: out of the first one, down halfway between them, then into the
 * second one.
 *
 * @param {readonly [number, number]} link - Indexes of the awaited and waiting tasks.
 * @param {DependencyGrid} grid - Sizes the bars are placed with.
 * @returns {DependencyArrow} The paths of the line and of its head.
 */
function dependencyArrow(link: readonly [number, number], grid: DependencyGrid): DependencyArrow {
  const [from, to]: readonly [number, number] = link;
  const awaited: DependencyTask = DEPENDENCY_TASKS[from];
  const waiting: DependencyTask = DEPENDENCY_TASKS[to];
  const dayLeft: (day: number) => number = (day: number): number =>
    grid.label + (day - DEPENDENCY_DAYS[0]) * grid.day;
  const rowCenter: (index: number) => number = (index: number): number =>
    HEADER_HEIGHT + index * grid.row + grid.row / 2;
  const startX: number = dayLeft(awaited.start + awaited.days) - BAR_INSET;
  const endX: number = dayLeft(waiting.start) + BAR_INSET;
  const middleX: number = startX + Math.floor((endX - startX) / 2);
  const startY: number = rowCenter(from);
  const endY: number = rowCenter(to);
  return {
    line: `M${String(startX)} ${String(startY)}H${String(middleX)}V${String(endY)}H${String(endX - 3)}`,
    head: `M${String(endX - 8)} ${String(endY - 4)}l6 4l-6 4`,
  };
}

/**
 * Function dependencyArrows
 *
 * @description
 * Draws every dependency for one version of the Gantt.
 *
 * @param {string} visibility - Classes that show this version at the widths it is made for.
 * @param {DependencyGrid} grid - Sizes the bars are placed with.
 * @returns {DependencyArrows} The version's arrows.
 */
function dependencyArrows(visibility: string, grid: DependencyGrid): DependencyArrows {
  return {
    visibility,
    arrows: DEPENDENCY_LINKS.map((link: readonly [number, number]) => dependencyArrow(link, grid)),
  };
}

/**
 * Constant DEPENDENCY_ARROWS
 *
 * @description
 * The arrows for each version of the Gantt: from 760 px, then on a phone.
 *
 * @type {readonly DependencyArrows[]}
 */
export const DEPENDENCY_ARROWS: readonly DependencyArrows[] = [
  dependencyArrows('max-[760px]:hidden', { label: 206, day: 34, row: 42 }),
  dependencyArrows('min-[760px]:hidden', { label: 184, day: 15, row: 46 }),
];
