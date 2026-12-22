import type { CwPriorityKey } from '@cadenway/ui/components/priority-icon';
import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

/**
 * Constant SAMPLE_TODAY
 *
 * @description
 * The day the sample workspace is shown on, a Sunday in the middle of sprint 14: a task due that
 * day reads as due today, an earlier one as late.
 *
 * @type {string}
 */
export const SAMPLE_TODAY: string = '2026-11-08';

/**
 * Constant SAMPLE_STATUS_LABELS
 *
 * @description
 * Names of the statuses the drawn screens use, in the words of the application.
 *
 * @type {Readonly<Record<CwStatusKey, string>>}
 */
export const SAMPLE_STATUS_LABELS: Readonly<Record<CwStatusKey, string>> = {
  triage: $localize`:@@home.sample.status.triage:Triage`,
  backlog: $localize`:@@home.sample.status.backlog:Backlog`,
  todo: $localize`:@@home.sample.status.todo:To do`,
  progress: $localize`:@@home.sample.status.progress:In progress`,
  review: $localize`:@@home.sample.status.review:In review`,
  testing: $localize`:@@home.sample.status.testing:In testing`,
  waiting: $localize`:@@home.sample.status.waiting:Waiting`,
  blocked: $localize`:@@home.sample.status.blocked:Blocked`,
  done: $localize`:@@home.sample.status.done:Done`,
  cancelled: $localize`:@@home.sample.status.cancelled:Canceled`,
};

/**
 * Constant SAMPLE_PRIORITY_LABELS
 *
 * @description
 * Names of the priorities the drawn screens use, in the words of the application.
 *
 * @type {Readonly<Record<CwPriorityKey, string>>}
 */
export const SAMPLE_PRIORITY_LABELS: Readonly<Record<CwPriorityKey, string>> = {
  urgente: $localize`:@@home.sample.priority.urgent:Urgent`,
  haute: $localize`:@@home.sample.priority.high:High`,
  moyenne: $localize`:@@home.sample.priority.medium:Medium`,
  basse: $localize`:@@home.sample.priority.low:Low`,
};

/**
 * Constant SAMPLE_TAGS
 *
 * @description
 * Tags of the sample tasks.
 *
 * @type {Readonly< Record<'auth' | 'front' | 'back' | 'security' | 'billing' | 'design' | 'docs', string> >}
 */
export const SAMPLE_TAGS: Readonly<
  Record<'auth' | 'front' | 'back' | 'security' | 'billing' | 'design' | 'docs', string>
> = {
  auth: $localize`:@@home.sample.tag.auth:Auth`,
  front: $localize`:@@home.sample.tag.front:Front`,
  back: $localize`:@@home.sample.tag.back:Back`,
  security: $localize`:@@home.sample.tag.security:Security`,
  billing: $localize`:@@home.sample.tag.billing:Billing`,
  design: $localize`:@@home.sample.tag.design:Design`,
  docs: $localize`:@@home.sample.tag.docs:Docs`,
};

/**
 * Constant SAMPLE_PEOPLE
 *
 * @description
 * The four people of the sample team. Names are demo data and stay the same in every language.
 *
 * @type {Readonly<Record<'camille' | 'ines' | 'hugo' | 'lea', string>>}
 */
export const SAMPLE_PEOPLE: Readonly<Record<'camille' | 'ines' | 'hugo' | 'lea', string>> = {
  camille: 'Camille Martin',
  ines: 'Inès Robert',
  hugo: 'Hugo Dubois',
  lea: 'Léa Petit',
};

/**
 * Interface SampleTask
 *
 * @description
 * A task of the sample workspace, with what its card shows on the board.
 */
export interface SampleTask {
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
   * Property priority
   *
   * @description
   * Priority of the task.
   *
   * @type {CwPriorityKey}
   * @readonly
   */
  readonly priority: CwPriorityKey;

  /**
   * Property tags
   *
   * @description
   * Translated tags.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly tags: readonly string[];

  /**
   * Property due
   *
   * @description
   * Due date, `YYYY-MM-DD`, or `null` when the task has none.
   *
   * @type {string | null}
   * @readonly
   */
  readonly due: string | null;

  /**
   * Property people
   *
   * @description
   * Names of the assignees.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly people: readonly string[];

  /**
   * Property subtasks
   *
   * @description
   * Subtasks done and planned, such as `1/3`.
   *
   * @type {string}
   * @readonly
   */
  readonly subtasks?: string;

  /**
   * Property checklist
   *
   * @description
   * Checklist items done and planned, such as `0/2`.
   *
   * @type {string}
   * @readonly
   */
  readonly checklist?: string;

  /**
   * Property pullRequest
   *
   * @description
   * Number of the linked pull request.
   *
   * @type {number}
   * @readonly
   */
  readonly pullRequest?: number;

  /**
   * Property branch
   *
   * @description
   * Whether a branch, but no pull request yet, is linked.
   *
   * @type {boolean}
   * @readonly
   */
  readonly branch?: boolean;
  // #endregion
}

/**
 * Type SampleTaskKey
 *
 * @description
 * Keys of the sample tasks.
 *
 * @type {'475' | '479' | '482' | '488' | '490' | '491' | '493' | '500' | '501' | '503' | '504' | '506' | '508' | '511' | '514' | '524' | '528' | '531' | '551'}
 */
export type SampleTaskKey =
  | '475'
  | '479'
  | '482'
  | '488'
  | '490'
  | '491'
  | '493'
  | '500'
  | '501'
  | '503'
  | '504'
  | '506'
  | '508'
  | '511'
  | '514'
  | '524'
  | '528'
  | '531'
  | '551';

/**
 * Constant SAMPLE_TASKS
 *
 * @description
 * The tasks of sprint 14 that the drawn screens show, by number. Every screen reads them here, so a
 * task keeps its title, its dates and its people from one view to the next.
 *
 * @type {Readonly<Record<SampleTaskKey, SampleTask>>}
 */
export const SAMPLE_TASKS: Readonly<Record<SampleTaskKey, SampleTask>> = {
  475: {
    id: 'CAD-475',
    title: $localize`:@@home.sample.task.475:CSV export of filtered tasks`,
    priority: 'moyenne',
    tags: [SAMPLE_TAGS.back],
    due: '2026-11-14',
    people: [SAMPLE_PEOPLE.lea],
    subtasks: '0/3',
    pullRequest: 209,
  },
  479: {
    id: 'CAD-479',
    title: $localize`:@@home.sample.task.479:Rate-limit API tokens`,
    priority: 'urgente',
    tags: [SAMPLE_TAGS.back, SAMPLE_TAGS.security],
    due: SAMPLE_TODAY,
    people: [SAMPLE_PEOPLE.hugo],
    branch: true,
  },
  482: {
    id: 'CAD-482',
    title: $localize`:@@home.sample.task.482:Redesign the SSO sign-in screen`,
    priority: 'haute',
    tags: [SAMPLE_TAGS.auth, SAMPLE_TAGS.front],
    due: '2026-11-12',
    people: [SAMPLE_PEOPLE.camille, SAMPLE_PEOPLE.ines],
    subtasks: '1/3',
    pullRequest: 214,
  },
  488: {
    id: 'CAD-488',
    title: $localize`:@@home.sample.task.488:Organization quotas page`,
    priority: 'haute',
    tags: [SAMPLE_TAGS.front, SAMPLE_TAGS.billing],
    due: '2026-11-18',
    people: [SAMPLE_PEOPLE.camille],
    subtasks: '0/2',
  },
  490: {
    id: 'CAD-490',
    title: $localize`:@@home.sample.task.490:Regenerate MFA backup codes`,
    priority: 'moyenne',
    tags: [SAMPLE_TAGS.security],
    due: '2026-11-20',
    people: [SAMPLE_PEOPLE.hugo, SAMPLE_PEOPLE.camille],
    checklist: '0/2',
  },
  491: {
    id: 'CAD-491',
    title: $localize`:@@home.sample.task.491:Transactional emails in the dark theme`,
    priority: 'moyenne',
    tags: [SAMPLE_TAGS.design],
    due: '2026-11-21',
    people: [SAMPLE_PEOPLE.ines],
  },
  493: {
    id: 'CAD-493',
    title: $localize`:@@home.sample.task.493:Invite links that expire`,
    priority: 'moyenne',
    tags: [SAMPLE_TAGS.back],
    due: '2026-11-22',
    people: [SAMPLE_PEOPLE.lea],
    subtasks: '0/3',
  },
  500: {
    id: 'CAD-500',
    title: $localize`:@@home.sample.task.500:“Continue with Microsoft” button`,
    priority: 'moyenne',
    tags: [SAMPLE_TAGS.auth, SAMPLE_TAGS.front],
    due: '2026-11-03',
    people: [SAMPLE_PEOPLE.camille],
    subtasks: '0/2',
  },
  501: {
    id: 'CAD-501',
    title: $localize`:@@home.sample.task.501:SSO provider logo in the workspace picker`,
    priority: 'haute',
    tags: [SAMPLE_TAGS.front, SAMPLE_TAGS.design],
    due: '2026-11-10',
    people: [SAMPLE_PEOPLE.ines],
  },
  503: {
    id: 'CAD-503',
    title: $localize`:@@home.sample.task.503:Detect the domain as the address is typed`,
    priority: 'moyenne',
    tags: [SAMPLE_TAGS.auth, SAMPLE_TAGS.back],
    due: '2026-11-19',
    people: [SAMPLE_PEOPLE.hugo],
  },
  504: {
    id: 'CAD-504',
    title: $localize`:@@home.sample.task.504:SAML metadata imported from a URL`,
    priority: 'urgente',
    tags: [SAMPLE_TAGS.auth, SAMPLE_TAGS.back],
    due: '2026-11-16',
    people: [SAMPLE_PEOPLE.camille, SAMPLE_PEOPLE.ines],
  },
  506: {
    id: 'CAD-506',
    title: $localize`:@@home.sample.task.506:SSO sign-in log`,
    priority: 'haute',
    tags: [SAMPLE_TAGS.auth, SAMPLE_TAGS.security],
    due: '2026-11-15',
    people: [SAMPLE_PEOPLE.ines],
  },
  508: {
    id: 'CAD-508',
    title: $localize`:@@home.sample.task.508:Account provisioning from the directory`,
    priority: 'haute',
    tags: [SAMPLE_TAGS.back],
    due: '2026-11-14',
    people: [SAMPLE_PEOPLE.hugo],
  },
  511: {
    id: 'CAD-511',
    title: $localize`:@@home.sample.task.511:“Sign in another way” link below the SSO button`,
    priority: 'moyenne',
    tags: [SAMPLE_TAGS.front],
    due: null,
    people: [SAMPLE_PEOPLE.hugo],
  },
  514: {
    id: 'CAD-514',
    title: $localize`:@@home.sample.task.514:Guide: set up Google Workspace`,
    priority: 'haute',
    tags: [SAMPLE_TAGS.docs, SAMPLE_TAGS.auth],
    due: '2026-11-11',
    people: [SAMPLE_PEOPLE.hugo],
  },
  524: {
    id: 'CAD-524',
    title: $localize`:@@home.sample.task.524:Daily storage total for each organization`,
    priority: 'moyenne',
    tags: [SAMPLE_TAGS.back],
    due: '2026-11-15',
    people: [SAMPLE_PEOPLE.lea],
  },
  528: {
    id: 'CAD-528',
    title: $localize`:@@home.sample.task.528:Retry-After header on 429 responses`,
    priority: 'basse',
    tags: [SAMPLE_TAGS.back],
    due: '2026-11-04',
    people: [SAMPLE_PEOPLE.camille, SAMPLE_PEOPLE.ines],
  },
  531: {
    id: 'CAD-531',
    title: $localize`:@@home.sample.task.531:Name and expiry date of tokens`,
    priority: 'basse',
    tags: [SAMPLE_TAGS.front, SAMPLE_TAGS.security],
    due: '2026-11-10',
    people: [],
  },
  551: {
    id: 'CAD-551',
    title: $localize`:@@home.sample.task.551:Reminders in the inbox`,
    priority: 'moyenne',
    tags: [SAMPLE_TAGS.front],
    due: '2026-11-24',
    people: [SAMPLE_PEOPLE.ines],
  },
};
