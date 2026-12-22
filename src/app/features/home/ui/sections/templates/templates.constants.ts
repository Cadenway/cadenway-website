import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

import {
  SAMPLE_PEOPLE,
  SAMPLE_STATUS_LABELS,
  SAMPLE_TAGS,
} from '../../../constants/sample-workspace/sample-workspace.constants';

/**
 * Interface HomeTemplateCard
 *
 * @description
 * A card of a drawn template board.
 */
export interface HomeTemplateCard {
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
   * Property tag
   *
   * @description
   * Translated tag.
   *
   * @type {string}
   * @readonly
   */
  readonly tag: string;

  /**
   * Property person
   *
   * @description
   * Name of the assignee.
   *
   * @type {string}
   * @readonly
   */
  readonly person: string;
  // #endregion
}

/**
 * Interface HomeTemplateColumn
 *
 * @description
 * A column of a drawn template board.
 */
export interface HomeTemplateColumn {
  // #region Properties
  /**
   * Property status
   *
   * @description
   * Status whose icon the column shows.
   *
   * @type {CwStatusKey}
   * @readonly
   */
  readonly status: CwStatusKey;

  /**
   * Property label
   *
   * @description
   * Translated name of the status, which a space can rename.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property cards
   *
   * @description
   * Cards of the column.
   *
   * @type {readonly HomeTemplateCard[]}
   * @readonly
   */
  readonly cards: readonly HomeTemplateCard[];
  // #endregion
}

/**
 * Interface HomeTemplateTask
 *
 * @description
 * A task of the drawn launch schedule.
 */
export interface HomeTemplateTask {
  // #region Properties
  /**
   * Property status
   *
   * @description
   * Status, which sets the icon and the color of the bar.
   *
   * @type {Extract<CwStatusKey, 'todo' | 'progress' | 'review' | 'done'>}
   * @readonly
   */
  readonly status: Extract<CwStatusKey, 'todo' | 'progress' | 'review' | 'done'>;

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
   * Property start
   *
   * @description
   * First day, within the month.
   *
   * @type {number}
   * @readonly
   */
  readonly start: number;

  /**
   * Property end
   *
   * @description
   * Last day, included.
   *
   * @type {number}
   * @readonly
   */
  readonly end: number;

  /**
   * Property progress
   *
   * @description
   * Progress, from 0 to 100.
   *
   * @type {number}
   * @readonly
   */
  readonly progress: number;
  // #endregion
}

/**
 * Interface HomeTemplateArrow
 *
 * @description
 * An arrow from a task to the one that waits for it.
 */
export interface HomeTemplateArrow {
  // #region Properties
  /**
   * Property line
   *
   * @description
   * SVG path of the line.
   *
   * @type {string}
   * @readonly
   */
  readonly line: string;

  /**
   * Property head
   *
   * @description
   * SVG path of the head.
   *
   * @type {string}
   * @readonly
   */
  readonly head: string;
  // #endregion
}

/**
 * Constant HOME_TEMPLATE_DEVELOPMENT
 *
 * @description
 * Board of a sprint started from the Software development template.
 *
 * @type {readonly HomeTemplateColumn[]}
 */
export const HOME_TEMPLATE_DEVELOPMENT: readonly HomeTemplateColumn[] = [
  {
    status: 'todo',
    label: SAMPLE_STATUS_LABELS.todo,
    cards: [
      {
        id: 'PRD-31',
        title: $localize`:@@home.templates.development.task.report:Export a report as a PDF`,
        tag: SAMPLE_TAGS.front,
        person: SAMPLE_PEOPLE.hugo,
      },
      {
        id: 'PRD-34',
        title: $localize`:@@home.templates.development.task.filter:Filter by tag`,
        tag: SAMPLE_TAGS.front,
        person: SAMPLE_PEOPLE.lea,
      },
    ],
  },
  {
    status: 'progress',
    label: SAMPLE_STATUS_LABELS.progress,
    cards: [
      {
        id: 'PRD-28',
        title: $localize`:@@home.templates.development.task.sign-ins:Sign-in log`,
        tag: SAMPLE_TAGS.back,
        person: SAMPLE_PEOPLE.camille,
      },
      {
        id: 'PRD-30',
        title: $localize`:@@home.templates.development.task.search:Search inside documents`,
        tag: SAMPLE_TAGS.back,
        person: SAMPLE_PEOPLE.ines,
      },
    ],
  },
];

/**
 * Constant HOME_TEMPLATE_AGENCY
 *
 * @description
 * Board of the client projects started from the Agency and clients template, tagged by client. The
 * first three tasks are the example tasks the application creates with it.
 *
 * @type {readonly HomeTemplateColumn[]}
 */
export const HOME_TEMPLATE_AGENCY: readonly HomeTemplateColumn[] = [
  {
    status: 'todo',
    label: SAMPLE_STATUS_LABELS.todo,
    cards: [
      {
        id: 'CLI-12',
        title: $localize`:@@home.templates.agency.task.quote:Approve the Lumen quote`,
        tag: 'Lumen',
        person: SAMPLE_PEOPLE.camille,
      },
      {
        id: 'CLI-14',
        title: $localize`:@@home.templates.agency.task.notes:Send the meeting notes`,
        tag: 'Studio Pixel',
        person: SAMPLE_PEOPLE.ines,
      },
    ],
  },
  {
    status: 'progress',
    label: SAMPLE_STATUS_LABELS.progress,
    cards: [
      {
        id: 'CLI-09',
        title: $localize`:@@home.templates.agency.task.kickoff:Kick off the Studio Pixel project`,
        tag: 'Studio Pixel',
        person: SAMPLE_PEOPLE.lea,
      },
      {
        id: 'CLI-07',
        title: $localize`:@@home.templates.agency.task.mockups:Deliver the first mockups`,
        tag: 'Lumen',
        person: SAMPLE_PEOPLE.hugo,
      },
    ],
  },
];

/**
 * Constant HOME_TEMPLATE_LAUNCH_DAYS
 *
 * @description
 * Days of the launch schedule, a working fortnight cut at the tenth.
 *
 * @type {readonly [number, ...number[]]}
 */
export const HOME_TEMPLATE_LAUNCH_DAYS: readonly [number, ...number[]] = [
  2, 3, 4, 5, 6, 7, 8, 9, 10,
];

/**
 * Constant HOME_TEMPLATE_LAUNCH_TODAY
 *
 * @description
 * Current day of the launch schedule.
 *
 * @type {number}
 */
export const HOME_TEMPLATE_LAUNCH_TODAY: number = 8;

/**
 * Constant HOME_TEMPLATE_LAUNCH_TASKS
 *
 * @description
 * Tasks of the launch plan of the Marketing card, in start order.
 *
 * @type {readonly HomeTemplateTask[]}
 */
export const HOME_TEMPLATE_LAUNCH_TASKS: readonly HomeTemplateTask[] = [
  {
    status: 'done',
    title: $localize`:@@home.templates.marketing.task.copy:Copy and visuals`,
    start: 2,
    end: 4,
    progress: 100,
  },
  {
    status: 'progress',
    title: $localize`:@@home.templates.marketing.task.page:Launch page`,
    start: 4,
    end: 8,
    progress: 60,
  },
  {
    status: 'review',
    title: $localize`:@@home.templates.marketing.task.legal:Legal review`,
    start: 6,
    end: 7,
    progress: 70,
  },
  {
    status: 'todo',
    title: $localize`:@@home.templates.marketing.task.email:Launch email`,
    start: 9,
    end: 10,
    progress: 0,
  },
  {
    status: 'todo',
    title: $localize`:@@home.templates.marketing.task.live:Go live`,
    start: 10,
    end: 10,
    progress: 0,
  },
];

/**
 * Constant HOME_TEMPLATE_LAUNCH_ARROWS
 *
 * @description
 * Arrows of the launch schedule: the legal review waits for the copy, the email for the review.
 * Their points follow the bars: rows are 42 pixels high from the 32nd, days 25 pixels wide from the
 * 170th.
 *
 * @type {readonly HomeTemplateArrow[]}
 */
export const HOME_TEMPLATE_LAUNCH_ARROWS: readonly HomeTemplateArrow[] = [
  { line: 'M243 53H257V137H269', head: 'M264 133L270 137L264 141' },
  { line: 'M318 137H332V179H344', head: 'M339 175L345 179L339 183' },
];
