import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

/**
 * Type HomeImportSourceKey
 *
 * @description
 * The tools an import reads, as the imports contract names them (`source` in
 * `cadenway-api-contracts`, `openapi/public/imports.yaml`), in button order.
 *
 * @type {'trello' | 'jira' | 'csv'}
 */
export type HomeImportSourceKey = 'trello' | 'jira' | 'csv';

/**
 * Type HomeImportStatus
 *
 * @description
 * The Cadenway statuses the demo mappings lead to.
 *
 * @type {Extract<CwStatusKey, 'triage' | 'backlog' | 'todo' | 'progress' | 'review' | 'done'>}
 */
export type HomeImportStatus = Extract<
  CwStatusKey,
  'triage' | 'backlog' | 'todo' | 'progress' | 'review' | 'done'
>;

/**
 * Interface HomeImportStatusRow
 *
 * @description
 * A mapping row from a source status to a Cadenway status.
 */
export interface HomeImportStatusRow {
  // #region Properties
  /**
   * Property kind
   *
   * @description
   * Discriminates a status row from a person row.
   *
   * @type {'status'}
   * @readonly
   */
  readonly kind: 'status';

  /**
   * Property from
   *
   * @description
   * Value read in the file, such as a Trello column or a Jira status.
   *
   * @type {string}
   * @readonly
   */
  readonly from: string;

  /**
   * Property status
   *
   * @description
   * Cadenway status the value maps to, drawn with its icon.
   *
   * @type {HomeImportStatus}
   * @readonly
   */
  readonly status: HomeImportStatus;

  /**
   * Property to
   *
   * @description
   * Translated name of that status.
   *
   * @type {string}
   * @readonly
   */
  readonly to: string;
  // #endregion
}

/**
 * Interface HomeImportPersonRow
 *
 * @description
 * A mapping row from a person of the file to a member of the organization.
 */
export interface HomeImportPersonRow {
  // #region Properties
  /**
   * Property kind
   *
   * @description
   * Discriminates a person row from a status row.
   *
   * @type {'person'}
   * @readonly
   */
  readonly kind: 'person';

  /**
   * Property from
   *
   * @description
   * Person as the file names them: a username or an email address.
   *
   * @type {string}
   * @readonly
   */
  readonly from: string;

  /**
   * Property to
   *
   * @description
   * Full name of the member, drawn with an avatar. Names are demo data and stay the same in every
   * language.
   *
   * @type {string}
   * @readonly
   */
  readonly to: string;
  // #endregion
}

/**
 * Type HomeImportRow
 *
 * @description
 * A row of the mapping preview.
 *
 * @type {HomeImportStatusRow | HomeImportPersonRow}
 */
export type HomeImportRow = HomeImportStatusRow | HomeImportPersonRow;

/**
 * Interface HomeImportSource
 *
 * @description
 * A source tool of the switcher and the analysis its preview shows.
 */
export interface HomeImportSource {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * The tool.
   *
   * @type {HomeImportSourceKey}
   * @readonly
   */
  readonly key: HomeImportSourceKey;

  /**
   * Property label
   *
   * @description
   * Name of the tool on its button, the same in every language.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property icon
   *
   * @description
   * Phosphor bold icon name of the tool, registered by the section.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property file
   *
   * @description
   * Name of the uploaded demo file.
   *
   * @type {string}
   * @readonly
   */
  readonly file: string;

  /**
   * Property summary
   *
   * @description
   * Translated kind and size of the file, such as `Jira CSV export · 912 issues`.
   *
   * @type {string}
   * @readonly
   */
  readonly summary: string;

  /**
   * Property sourceHeading
   *
   * @description
   * Translated heading of the source column of the mapping.
   *
   * @type {string}
   * @readonly
   */
  readonly sourceHeading: string;

  /**
   * Property rows
   *
   * @description
   * Mapping rows, statuses then people.
   *
   * @type {readonly HomeImportRow[]}
   * @readonly
   */
  readonly rows: readonly HomeImportRow[];

  /**
   * Property note
   *
   * @description
   * Translated note on what the format carries, limited to what the imports contract reads from
   * it.
   *
   * @type {string}
   * @readonly
   */
  readonly note: string;

  /**
   * Property action
   *
   * @description
   * Translated text of the drawn import button, such as `Import 912 tasks`.
   *
   * @type {string}
   * @readonly
   */
  readonly action: string;
  // #endregion
}

/**
 * Constant HOME_IMPORT_STATUS_LABELS
 *
 * @description
 * Translated names of the Cadenway statuses the mappings lead to.
 *
 * @type {Readonly<Record<HomeImportStatus, string>>}
 */
export const HOME_IMPORT_STATUS_LABELS: Readonly<Record<HomeImportStatus, string>> = {
  triage: $localize`:@@home.import.status.triage:Triage`,
  backlog: $localize`:@@home.import.status.backlog:Backlog`,
  todo: $localize`:@@home.import.status.todo:To do`,
  progress: $localize`:@@home.import.status.progress:In progress`,
  review: $localize`:@@home.import.status.review:In review`,
  done: $localize`:@@home.import.status.done:Done`,
};

/**
 * Function statusRow
 *
 * @description
 * Builds a status mapping row with the translated name of its status.
 *
 * @param {string} from - Value read in the file.
 * @param {HomeImportStatus} status - Cadenway status it maps to.
 * @returns {HomeImportStatusRow} The row.
 */
function statusRow(from: string, status: HomeImportStatus): HomeImportStatusRow {
  return { kind: 'status', from, status, to: HOME_IMPORT_STATUS_LABELS[status] };
}

/**
 * Constant HOME_IMPORT_SOURCES
 *
 * @description
 * The three source tools, in button order. Each preview follows the imports contract: Trello
 * keeps checklists and the comments the export still holds (its latest 1,000 actions), Jira keeps
 * subtasks and comments, a generic CSV file maps recognized columns only (no comments). Every
 * source status shown is one the importer matches on its own in a default space, by a status key,
 * one of its English names or a default French name (`openapi/public/imports.yaml`), in both
 * locales; an unmatched value would land in To do as a label instead.
 *
 * @type {readonly HomeImportSource[]}
 */
export const HOME_IMPORT_SOURCES: readonly HomeImportSource[] = [
  {
    key: 'trello',
    label: 'Trello',
    icon: 'phosphorKanbanBold',
    file: $localize`:@@home.import.trello.file:atelier-nord-product.json`,
    summary: $localize`:@@home.import.trello.summary:Trello JSON export · 1 board, 486 cards`,
    sourceHeading: $localize`:@@home.import.trello.source:Trello column`,
    rows: [
      statusRow($localize`:@@home.import.trello.backlog:Backlog`, 'backlog'),
      statusRow($localize`:@@home.import.trello.to-do:To do`, 'todo'),
      statusRow($localize`:@@home.import.trello.doing:Doing`, 'progress'),
      statusRow($localize`:@@home.import.trello.review:Review`, 'review'),
      statusRow($localize`:@@home.import.trello.done:Done`, 'done'),
    ],
    note: $localize`:@@home.import.trello.note:Recent comments and checklists kept.`,
    action: $localize`:@@home.import.trello.action:Import 486 tasks`,
  },
  {
    key: 'jira',
    label: 'Jira',
    icon: 'phosphorBugBold',
    file: 'jira-export-cad.csv',
    summary: $localize`:@@home.import.jira.summary:Jira CSV export · 912 issues`,
    sourceHeading: $localize`:@@home.import.jira.source:Jira status or person`,
    rows: [
      statusRow('To Do', 'todo'),
      statusRow('In Progress', 'progress'),
      statusRow('Code Review', 'review'),
      statusRow('Done', 'done'),
      { kind: 'person', from: 'hugo.dubois', to: 'Hugo Dubois' },
    ],
    note: $localize`:@@home.import.jira.note:Subtasks and comments kept.`,
    action: $localize`:@@home.import.jira.action:Import 912 tasks`,
  },
  {
    key: 'csv',
    label: 'CSV',
    icon: 'phosphorFileCsvBold',
    file: $localize`:@@home.import.csv.file:projects-2026.csv`,
    summary: $localize`:@@home.import.csv.summary:CSV file · 214 rows, 7 columns`,
    sourceHeading: $localize`:@@home.import.csv.source:Value in the file`,
    rows: [
      statusRow($localize`:@@home.import.csv.new:New`, 'triage'),
      statusRow($localize`:@@home.import.csv.open:Open`, 'todo'),
      statusRow($localize`:@@home.import.csv.ongoing:Ongoing`, 'progress'),
      statusRow($localize`:@@home.import.csv.done:Done`, 'done'),
      { kind: 'person', from: 'camille@atelier-nord.fr', to: 'Camille Martin' },
    ],
    note: $localize`:@@home.import.csv.note:Recognized columns: title, status, due date, assignee.`,
    action: $localize`:@@home.import.csv.action:Import 214 tasks`,
  },
];

/**
 * Constant HOME_IMPORT_DEFAULT_SOURCE
 *
 * @description
 * Source shown until the visitor picks another: Jira, as in the mockup.
 *
 * @type {HomeImportSourceKey}
 */
export const HOME_IMPORT_DEFAULT_SOURCE: HomeImportSourceKey = 'jira';
