import { SAMPLE_STATUS_LABELS } from '../../../../constants/sample-workspace/sample-workspace.constants';

/**
 * Interface KeyResult
 *
 * @description
 * A key result of the drawn goal.
 */
export interface KeyResult {
  // #region Properties
  /**
   * Property icon
   *
   * @description
   * Name of the registered icon for the way the result is measured.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property title
   *
   * @description
   * Title of the key result.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property hint
   *
   * @description
   * How its progress is measured.
   *
   * @type {string}
   * @readonly
   */
  readonly hint: string;

  /**
   * Property value
   *
   * @description
   * Current value.
   *
   * @type {string}
   * @readonly
   */
  readonly value: string;

  /**
   * Property progress
   *
   * @description
   * Progress, between 0 and 1.
   *
   * @type {number}
   * @readonly
   */
  readonly progress: number;
  // #endregion
}

/**
 * Constant GOAL_DUE
 *
 * @description
 * Due date of the drawn goal, as an ISO date.
 *
 * @type {string}
 */
export const GOAL_DUE: string = '2026-12-31';

/**
 * Constant GOAL_PROGRESS
 *
 * @description
 * Progress of the drawn goal, between 0 and 1: the average of its key results.
 *
 * @type {number}
 */
export const GOAL_PROGRESS: number = 0.22;

/**
 * Constant GOAL_KEY_RESULTS
 *
 * @description
 * Key results of the drawn goal: one counted from a list, one counted by hand and one that is
 * reached or not.
 *
 * @type {readonly KeyResult[]}
 */
export const GOAL_KEY_RESULTS: readonly KeyResult[] = [
  {
    icon: 'phosphorListChecksBold',
    title: $localize`:@@home.platform.goals.sprint:Sprint 14 tasks done`,
    hint: $localize`:@@home.platform.goals.sprint-hint:Counted from the Sprint 14 list`,
    value: '24 / 96',
    progress: 0.25,
  },
  {
    icon: 'phosphorHashBold',
    title: $localize`:@@home.platform.goals.organizations:Organizations using SSO`,
    hint: $localize`:@@home.platform.goals.organizations-hint:Start 0, target 10`,
    value: '4 / 10',
    progress: 0.4,
  },
  {
    icon: 'phosphorCheckSquareBold',
    title: $localize`:@@home.platform.goals.documentation:SSO documentation published`,
    hint: $localize`:@@home.platform.goals.documentation-hint:Achieved or not`,
    value: SAMPLE_STATUS_LABELS.todo,
    progress: 0,
  },
];
