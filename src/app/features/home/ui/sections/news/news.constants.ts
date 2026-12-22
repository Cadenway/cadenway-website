/**
 * Interface HomeNewsEntry
 *
 * @description
 * An entry of the News section.
 */
export interface HomeNewsEntry {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable key of the entry.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property title
   *
   * @description
   * What changed, the entry's heading.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property text
   *
   * @description
   * One sentence on what it does.
   *
   * @type {string}
   * @readonly
   */
  readonly text: string;

  /**
   * Property month
   *
   * @description
   * Month it shipped, as `YYYY-MM`, or null while it is announced and not shipped.
   *
   * @type {string | null}
   * @readonly
   */
  readonly month: string | null;
  // #endregion
}

/**
 * Constant HOME_NEWS
 *
 * @description
 * The entries of the News section, the shipped ones first. Each month is the one the change was
 * merged in the web application or the task service.
 *
 * @type {readonly HomeNewsEntry[]}
 */
export const HOME_NEWS: readonly HomeNewsEntry[] = [
  {
    id: 'time-per-status',
    title: $localize`:@@home.news.time-per-status.title:Time in each status`,
    text: $localize`:@@home.news.time-per-status.text:How long every task has spent in each status.`,
    month: '2026-12',
  },
  {
    id: 'gantt-dependencies',
    title: $localize`:@@home.news.gantt-dependencies.title:Dependencies in the Gantt`,
    text: $localize`:@@home.news.gantt-dependencies.text:The arrows follow the bars when you reschedule.`,
    month: '2026-12',
  },
  {
    id: 'import',
    title: $localize`:@@home.news.import.title:Trello, Jira and CSV import`,
    text: $localize`:@@home.news.import.text:Up to 5,000 tasks, statuses and people included.`,
    month: '2026-12',
  },
  {
    id: 'linux',
    title: $localize`:@@home.news.linux.title:The Linux app leaves beta`,
    text: $localize`:@@home.news.linux.text:As soon as every screen has been checked on Linux.`,
    month: null,
  },
];
