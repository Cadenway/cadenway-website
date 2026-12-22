import {
  SAMPLE_TASKS,
  type SampleTask,
} from '../../../../constants/sample-workspace/sample-workspace.constants';

/**
 * Constant COLUMN_COUNT
 *
 * @description
 * Number of tasks the drawn column holds.
 *
 * @type {number}
 */
export const COLUMN_COUNT: number = 18;

/**
 * Constant COLUMN_LIMIT
 *
 * @description
 * Number of tasks the drawn column may hold.
 *
 * @type {number}
 */
export const COLUMN_LIMIT: number = 2;

/**
 * Constant COLUMN_TASKS
 *
 * @description
 * First tasks of the drawn column; the text of the card covers the next ones.
 *
 * @type {readonly SampleTask[]}
 */
export const COLUMN_TASKS: readonly SampleTask[] = [SAMPLE_TASKS[482], SAMPLE_TASKS[479]];
