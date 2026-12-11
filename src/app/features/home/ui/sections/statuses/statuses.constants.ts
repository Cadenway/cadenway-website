import type { CwPriorityKey } from '@cadenway/ui/components/priority-icon';
import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

/**
 * Interface TaskStatus
 *
 * @description
 * One of the ten task statuses as the statuses section shows it: its key, its word and the hint
 * written beside the chosen status on the task card.
 */
export interface TaskStatus {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Status key shared with the design system icon and the web application.
   *
   * @type {CwStatusKey}
   * @readonly
   */
  readonly key: CwStatusKey;

  /**
   * Property label
   *
   * @description
   * Translated status word.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property hint
   *
   * @description
   * Translated sentence saying what the status means.
   *
   * @type {string}
   * @readonly
   */
  readonly hint: string;
  // #endregion
}

/**
 * Interface StatusCategory
 *
 * @description
 * A category of statuses: how the counters treat the statuses it holds.
 */
export interface StatusCategory {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable English id, used to build the id of the category heading.
   *
   * @type {'not-started' | 'started' | 'closed'}
   * @readonly
   */
  readonly id: 'not-started' | 'started' | 'closed';

  /**
   * Property label
   *
   * @description
   * Translated category name, the `h3` of the group.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property description
   *
   * @description
   * Translated note on how the counters read the category.
   *
   * @type {string}
   * @readonly
   */
  readonly description: string;

  /**
   * Property statuses
   *
   * @description
   * Statuses of the category, in workflow order.
   *
   * @type {readonly TaskStatus[]}
   * @readonly
   */
  readonly statuses: readonly TaskStatus[];
  // #endregion
}

/**
 * Interface TaskPriority
 *
 * @description
 * One of the four task priorities, with its translated word.
 */
export interface TaskPriority {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Priority key shared with the design system icon and the web application.
   *
   * @type {CwPriorityKey}
   * @readonly
   */
  readonly key: CwPriorityKey;

  /**
   * Property label
   *
   * @description
   * Translated priority word.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;
  // #endregion
}

/**
 * Constant TASK_STATUSES
 *
 * @description
 * The ten statuses by key, with the words and hints of the mockup (`Vitrine.dc.html`, `STATUS`).
 *
 * @type {Readonly<Record<CwStatusKey, TaskStatus>>}
 */
export const TASK_STATUSES: Readonly<Record<CwStatusKey, TaskStatus>> = {
  triage: {
    key: 'triage',
    label: $localize`:@@home.statuses.status.triage:Triage`,
    hint: $localize`:@@home.statuses.hint.triage:Request received, not yet qualified`,
  },
  backlog: {
    key: 'backlog',
    label: $localize`:@@home.statuses.status.backlog:Backlog`,
    hint: $localize`:@@home.statuses.hint.backlog:Kept, with no work date yet`,
  },
  todo: {
    key: 'todo',
    label: $localize`:@@home.statuses.status.todo:To do`,
    hint: $localize`:@@home.statuses.hint.todo:Ready to start`,
  },
  progress: {
    key: 'progress',
    label: $localize`:@@home.statuses.status.progress:In progress`,
    hint: $localize`:@@home.statuses.hint.progress:Someone is working on it`,
  },
  review: {
    key: 'review',
    label: $localize`:@@home.statuses.status.review:In review`,
    hint: $localize`:@@home.statuses.hint.review:Being reviewed by a peer`,
  },
  testing: {
    key: 'testing',
    label: $localize`:@@home.statuses.status.testing:In testing`,
    hint: $localize`:@@home.statuses.hint.testing:Being checked by the requester`,
  },
  waiting: {
    key: 'waiting',
    label: $localize`:@@home.statuses.status.waiting:Waiting`,
    hint: $localize`:@@home.statuses.hint.waiting:Waiting for an outside answer`,
  },
  blocked: {
    key: 'blocked',
    label: $localize`:@@home.statuses.status.blocked:Blocked`,
    hint: $localize`:@@home.statuses.hint.blocked:Something keeps it from moving`,
  },
  done: {
    key: 'done',
    label: $localize`:@@home.statuses.status.done:Done`,
    hint: $localize`:@@home.statuses.hint.done:Delivered and approved`,
  },
  cancelled: {
    key: 'cancelled',
    label: $localize`:@@home.statuses.status.cancelled:Canceled`,
    hint: $localize`:@@home.statuses.hint.cancelled:Will not be done`,
  },
};

/**
 * Constant STATUS_CATEGORIES
 *
 * @description
 * The three categories that sort the ten statuses (mockup `CATS`), in the order the section lists
 * them.
 *
 * @type {readonly StatusCategory[]}
 */
export const STATUS_CATEGORIES: readonly StatusCategory[] = [
  {
    id: 'not-started',
    label: $localize`:@@home.statuses.category.not-started:Not started`,
    description: $localize`:@@home.statuses.category.not-started-note:count toward the work left`,
    statuses: [TASK_STATUSES.triage, TASK_STATUSES.backlog, TASK_STATUSES.todo],
  },
  {
    id: 'started',
    label: $localize`:@@home.statuses.category.started:In progress`,
    description: $localize`:@@home.statuses.category.started-note:count toward the workload`,
    statuses: [
      TASK_STATUSES.progress,
      TASK_STATUSES.review,
      TASK_STATUSES.testing,
      TASK_STATUSES.waiting,
      TASK_STATUSES.blocked,
    ],
  },
  {
    id: 'closed',
    label: $localize`:@@home.statuses.category.closed:Closed`,
    description: $localize`:@@home.statuses.category.closed-note:leave the counters`,
    statuses: [TASK_STATUSES.done, TASK_STATUSES.cancelled],
  },
];

/**
 * Constant TASK_PRIORITIES
 *
 * @description
 * The four priorities, from the most to the least pressing (mockup `PRIO`).
 *
 * @type {readonly TaskPriority[]}
 */
export const TASK_PRIORITIES: readonly TaskPriority[] = [
  { key: 'urgente', label: $localize`:@@home.statuses.priority.urgent:Urgent` },
  { key: 'haute', label: $localize`:@@home.statuses.priority.high:High` },
  { key: 'moyenne', label: $localize`:@@home.statuses.priority.medium:Medium` },
  { key: 'basse', label: $localize`:@@home.statuses.priority.low:Low` },
];
