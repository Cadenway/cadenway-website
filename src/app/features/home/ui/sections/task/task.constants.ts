import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

import { SAMPLE_STATUS_LABELS } from '../../../constants/sample-workspace/sample-workspace.constants';

/**
 * Type TaskStepKey
 *
 * @description
 * Statuses task CAD-482 goes through in the Task section, which also name its steps.
 *
 * @type {Extract<CwStatusKey, 'todo' | 'progress' | 'review' | 'done'>}
 */
export type TaskStepKey = Extract<CwStatusKey, 'todo' | 'progress' | 'review' | 'done'>;

/**
 * Interface TaskStep
 *
 * @description
 * One step of the Task section: the status the task reaches and what happens in the code.
 */
export interface TaskStep {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Status the task has at this step, the value of `data-step` while it shows.
   *
   * @type {TaskStepKey}
   * @readonly
   */
  readonly key: TaskStepKey;

  /**
   * Property label
   *
   * @description
   * Translated name of the status.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property event
   *
   * @description
   * What moves the task to this status, in a few words.
   *
   * @type {string}
   * @readonly
   */
  readonly event: string;

  /**
   * Property description
   *
   * @description
   * What the drawn task panel shows at this step, for a visitor who does not see it.
   *
   * @type {string}
   * @readonly
   */
  readonly description: string;
  // #endregion
}

/**
 * Constant TASK_STEPS
 *
 * @description
 * The steps of the Task section, in the order the task goes through them.
 *
 * @type {readonly TaskStep[]}
 */
export const TASK_STEPS: readonly TaskStep[] = [
  {
    key: 'todo',
    label: SAMPLE_STATUS_LABELS.todo,
    event: $localize`:@@home.task.todo.event:The task is created`,
    description: $localize`:@@home.task.todo.description:The panel of task CAD-482, Redesign the SSO sign-in screen, with the status To do: no branch or pull request, two days and eight hours since creation.`,
  },
  {
    key: 'progress',
    label: SAMPLE_STATUS_LABELS.progress,
    event: $localize`:@@home.task.progress.event:The branch is created`,
    description: $localize`:@@home.task.progress.description:The same task with the status In progress: the branch cad-482-sso-sign-in-screen is linked, and a message says that GitHub moved the status forward.`,
  },
  {
    key: 'review',
    label: SAMPLE_STATUS_LABELS.review,
    event: $localize`:@@home.task.review.event:The pull request is open`,
    description: $localize`:@@home.task.review.description:The same task with the status In review: pull request 214 is open, with one approval of two.`,
  },
  {
    key: 'done',
    label: SAMPLE_STATUS_LABELS.done,
    event: $localize`:@@home.task.done.event:The pull request is merged`,
    description: $localize`:@@home.task.done.description:The same task with the status Done: pull request 214 is merged, twelve checks of twelve passed, five days and two hours since creation.`,
  },
];
