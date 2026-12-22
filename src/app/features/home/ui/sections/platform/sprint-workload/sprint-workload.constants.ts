import { SAMPLE_PEOPLE } from '../../../../constants/sample-workspace/sample-workspace.constants';

/**
 * Interface WorkloadPerson
 *
 * @description
 * A person of the drawn workload.
 */
export interface WorkloadPerson {
  // #region Properties
  /**
   * Property name
   *
   * @description
   * Full name of the person.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property tasks
   *
   * @description
   * Number of tasks assigned to the person.
   *
   * @type {number}
   * @readonly
   */
  readonly tasks: number;

  /**
   * Property level
   *
   * @description
   * Whether the person is close to the capacity or above it; none when there is room left.
   *
   * @type {'high' | 'over' | null}
   * @readonly
   */
  readonly level: 'high' | 'over' | null;

  /**
   * Property note
   *
   * @description
   * Remark read after the name, when the level calls for one.
   *
   * @type {string}
   * @readonly
   */
  readonly note?: string;
  // #endregion
}

/**
 * Constant WORKLOAD_CAPACITY
 *
 * @description
 * Number of tasks one person can take in a sprint.
 *
 * @type {number}
 */
export const WORKLOAD_CAPACITY: number = 6;

/**
 * Constant WORKLOAD_PEOPLE
 *
 * @description
 * People of the drawn workload, the busiest first.
 *
 * @type {readonly WorkloadPerson[]}
 */
export const WORKLOAD_PEOPLE: readonly WorkloadPerson[] = [
  {
    name: SAMPLE_PEOPLE.camille,
    tasks: 7,
    level: 'over',
    note: $localize`:@@home.platform.workload.over:Overloaded`,
  },
  {
    name: SAMPLE_PEOPLE.ines,
    tasks: 5,
    level: 'high',
    note: $localize`:@@home.platform.workload.high:High load`,
  },
  { name: SAMPLE_PEOPLE.hugo, tasks: 4, level: null },
  { name: SAMPLE_PEOPLE.lea, tasks: 3, level: null },
];
