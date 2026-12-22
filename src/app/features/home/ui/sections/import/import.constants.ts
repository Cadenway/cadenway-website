import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

/**
 * Type HomeImportStatus
 *
 * @description
 * A Cadenway status the drawn import leads to.
 *
 * @type {Extract<CwStatusKey, 'todo' | 'progress' | 'review' | 'done'>}
 */
export type HomeImportStatus = Extract<CwStatusKey, 'todo' | 'progress' | 'review' | 'done'>;

/**
 * Interface HomeImportSourceStatus
 *
 * @description
 * A status read in the drawn Jira export.
 */
export interface HomeImportSourceStatus {
  // #region Properties
  /**
   * Property name
   *
   * @description
   * Name in Jira, the same in every language: the importer reads exports with English headers.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property count
   *
   * @description
   * Tasks of the export in that status.
   *
   * @type {number}
   * @readonly
   */
  readonly count: number;

  /**
   * Property status
   *
   * @description
   * Cadenway status it becomes.
   *
   * @type {HomeImportStatus}
   * @readonly
   */
  readonly status: HomeImportStatus;
  // #endregion
}

/**
 * Interface HomeImportTargetStatus
 *
 * @description
 * A Cadenway status and the tasks it receives.
 */
export interface HomeImportTargetStatus {
  // #region Properties
  /**
   * Property status
   *
   * @description
   * The status.
   *
   * @type {HomeImportStatus}
   * @readonly
   */
  readonly status: HomeImportStatus;

  /**
   * Property count
   *
   * @description
   * Tasks it receives, the sum of the Jira statuses that lead to it.
   *
   * @type {number}
   * @readonly
   */
  readonly count: number;
  // #endregion
}

/**
 * Constant HOME_IMPORT_SOURCE_STATUSES
 *
 * @description
 * Statuses of the drawn Jira export, 1,240 tasks in all. Each one is a name the importer matches on
 * its own in a space with the default statuses (`openapi/public/imports.yaml` in
 * `cadenway-api-contracts`): `Open` and `To Do` both become To do. `Backlog` would not, it becomes
 * Backlog.
 *
 * @type {readonly HomeImportSourceStatus[]}
 */
export const HOME_IMPORT_SOURCE_STATUSES: readonly HomeImportSourceStatus[] = [
  { name: 'Open', count: 412, status: 'todo' },
  { name: 'To Do', count: 318, status: 'todo' },
  { name: 'In Progress', count: 64, status: 'progress' },
  { name: 'Code Review', count: 27, status: 'review' },
  { name: 'Done', count: 419, status: 'done' },
];

/**
 * Constant HOME_IMPORT_TARGET_STATUSES
 *
 * @description
 * The Cadenway statuses those become, in board order.
 *
 * @type {readonly HomeImportTargetStatus[]}
 */
export const HOME_IMPORT_TARGET_STATUSES: readonly HomeImportTargetStatus[] = [
  { status: 'todo', count: 730 },
  { status: 'progress', count: 64 },
  { status: 'review', count: 27 },
  { status: 'done', count: 419 },
];

/**
 * Constant HOME_IMPORT_LINKS
 *
 * @description
 * Lines from each Jira status to its Cadenway status, as SVG paths in a box 100 wide and 208 high.
 * A row is 32 high and 12 from the next one; the four rows on the right are centered on the five on
 * the left.
 *
 * @type {readonly string[]}
 */
export const HOME_IMPORT_LINKS: readonly string[] = HOME_IMPORT_SOURCE_STATUSES.map(
  (source: HomeImportSourceStatus, row: number): string => {
    const from: number = 16 + row * 44;
    const target: number = HOME_IMPORT_TARGET_STATUSES.findIndex(
      (candidate: HomeImportTargetStatus): boolean => candidate.status === source.status,
    );
    const to: number = 38 + target * 44;
    return `M0 ${String(from)}C52 ${String(from)} 48 ${String(to)} 100 ${String(to)}`;
  },
);
