import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

import {
  SAMPLE_STATUS_LABELS,
  SAMPLE_TASKS,
} from '../../../../constants/sample-workspace/sample-workspace.constants';
import { TASK_STEPS, type TaskStep, type TaskStepKey } from '../task.constants';

/**
 * Interface TaskPanelText
 *
 * @description
 * A text of the panel and the steps that show it, written as `data-on` expects them.
 */
export interface TaskPanelText {
  // #region Properties
  /**
   * Property steps
   *
   * @description
   * Statuses of the steps that show the text, separated by spaces.
   *
   * @type {string}
   * @readonly
   */
  readonly steps: string;

  /**
   * Property text
   *
   * @description
   * The text.
   *
   * @type {string}
   * @readonly
   */
  readonly text: string;
  // #endregion
}

/**
 * Interface TaskPanelTime
 *
 * @description
 * One line of Time in status: how long the task stayed in a status, at each step.
 */
export interface TaskPanelTime {
  // #region Properties
  /**
   * Property status
   *
   * @description
   * The status.
   *
   * @type {CwStatusKey}
   * @readonly
   */
  readonly status: CwStatusKey;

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
   * Property durations
   *
   * @description
   * Time spent in the status.
   *
   * @type {readonly TaskPanelText[]}
   * @readonly
   */
  readonly durations: readonly TaskPanelText[];

  /**
   * Property shares
   *
   * @description
   * The same time as a share of the time since creation.
   *
   * @type {readonly TaskPanelText[]}
   * @readonly
   */
  readonly shares: readonly TaskPanelText[];

  /**
   * Property widths
   *
   * @description
   * Width of the status in the bar at each step, as a CSS percentage.
   *
   * @type {Readonly<Record<TaskStepKey, string>>}
   * @readonly
   */
  readonly widths: Readonly<Record<TaskStepKey, string>>;
  // #endregion
}

/**
 * Interface TaskPanelChecks
 *
 * @description
 * Result of the checks of a pull request.
 */
export interface TaskPanelChecks {
  // #region Properties
  /**
   * Property running
   *
   * @description
   * Whether the checks are still running.
   *
   * @type {boolean}
   * @readonly
   */
  readonly running: boolean;

  /**
   * Property text
   *
   * @description
   * Translated result.
   *
   * @type {string}
   * @readonly
   */
  readonly text: string;
  // #endregion
}

/**
 * Interface TaskPanelLink
 *
 * @description
 * The branch or the pull request linked to the task at one step.
 */
export interface TaskPanelLink {
  // #region Properties
  /**
   * Property step
   *
   * @description
   * Step that shows the link.
   *
   * @type {TaskStepKey}
   * @readonly
   */
  readonly step: TaskStepKey;

  /**
   * Property icon
   *
   * @description
   * Icon of the link's state.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property tone
   *
   * @description
   * Color of the icon, as a class.
   *
   * @type {string}
   * @readonly
   */
  readonly tone: string;

  /**
   * Property title
   *
   * @description
   * Name of the branch or title of the pull request.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property state
   *
   * @description
   * Translated state of the link.
   *
   * @type {string}
   * @readonly
   */
  readonly state: string;

  /**
   * Property review
   *
   * @description
   * What a pull request adds to a branch: its checks and its approvals.
   *
   * @type {{ readonly checks: TaskPanelChecks; readonly approvals: string } | null}
   * @readonly
   */
  readonly review: { readonly checks: TaskPanelChecks; readonly approvals: string } | null;
  // #endregion
}

/**
 * Interface TaskPanelNotice
 *
 * @description
 * The message that appears when the status changes.
 */
export interface TaskPanelNotice {
  // #region Properties
  /**
   * Property step
   *
   * @description
   * Step that shows the message.
   *
   * @type {TaskStepKey}
   * @readonly
   */
  readonly step: TaskStepKey;

  /**
   * Property title
   *
   * @description
   * What changed.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property detail
   *
   * @description
   * What changed it.
   *
   * @type {string}
   * @readonly
   */
  readonly detail: string;
  // #endregion
}

/**
 * Constant HOURS
 *
 * @description
 * Hours the task spent in each status, as counted at each step.
 *
 * @type {Readonly< Record<'todo' | 'progress' | 'review', Readonly<Record<TaskStepKey, number>>> >}
 */
const HOURS: Readonly<
  Record<'todo' | 'progress' | 'review', Readonly<Record<TaskStepKey, number>>>
> = {
  todo: { todo: 56, progress: 56, review: 56, done: 56 },
  progress: { todo: 0, progress: 26, review: 39, done: 39 },
  review: { todo: 0, progress: 0, review: 3, done: 27 },
};

/**
 * Constant DAY_HOURS
 *
 * @description
 * Hours in a day of Time in status, which counts nights and weekends like the application.
 *
 * @type {number}
 */
const DAY_HOURS: number = 24;

/**
 * Constant PULL_REQUEST_TITLE
 *
 * @description
 * Title of the pull request, in the convention of the team's commits.
 *
 * @type {string}
 */
const PULL_REQUEST_TITLE: string = $localize`:@@home.task.panel.pull-request:feat(auth): unified SSO sign-in screen`;

/**
 * Function textsByStep
 *
 * @description
 * Calls a function for each step and gathers the steps that share a text.
 *
 * @param {(step: TaskStepKey) => string} write - Writes the text of a step.
 * @returns {readonly TaskPanelText[]} The distinct texts, in the order of the steps.
 */
function textsByStep(write: (step: TaskStepKey) => string): readonly TaskPanelText[] {
  const steps: Map<string, TaskStepKey[]> = new Map<string, TaskStepKey[]>();
  for (const { key } of TASK_STEPS) {
    const text: string = write(key);
    steps.set(text, [...(steps.get(text) ?? []), key]);
  }
  return Array.from(steps, ([text, keys]: [string, TaskStepKey[]]) => ({
    steps: keys.join(' '),
    text,
  }));
}

/**
 * Function hoursSinceCreation
 *
 * @description
 * Time since the creation of the task at a step.
 *
 * @param {TaskStepKey} step - The step.
 * @returns {number} The number of hours.
 */
function hoursSinceCreation(step: TaskStepKey): number {
  return HOURS.todo[step] + HOURS.progress[step] + HOURS.review[step];
}

/**
 * Function duration
 *
 * @description
 * Writes a time in status the way the application does: days and hours, hours alone below a day, a
 * dash when there is none.
 *
 * @param {number} hours - Number of hours.
 * @returns {string} The translated duration.
 */
function duration(hours: number): string {
  if (hours === 0) return '–';
  const days: number = Math.floor(hours / DAY_HOURS);
  return days === 0
    ? $localize`:@@home.task.panel.hours:${hours}:hours: h`
    : $localize`:@@home.task.panel.days-hours:${days}:days: d ${hours % DAY_HOURS}:hours: h`;
}

/**
 * Function share
 *
 * @description
 * Share of the time since creation that the task spent in a status, rounded to a whole percentage.
 *
 * @param {keyof typeof HOURS} status - The status.
 * @param {TaskStepKey} step - The step.
 * @returns {number} The percentage, from 0 to 100.
 */
function share(status: keyof typeof HOURS, step: TaskStepKey): number {
  return Math.round((HOURS[status][step] / hoursSinceCreation(step)) * 100);
}

/**
 * Function width
 *
 * @description
 * Width of a status in the bar at a step, the same share as the one written next to it.
 *
 * @param {keyof typeof HOURS} status - The status.
 * @param {TaskStepKey} step - The step.
 * @returns {string} The CSS percentage.
 */
function width(status: keyof typeof HOURS, step: TaskStepKey): string {
  return `${String(share(status, step))}%`;
}

/**
 * Function timeIn
 *
 * @description
 * Gathers what Time in status shows for a status.
 *
 * @param {keyof typeof HOURS} status - The status.
 * @returns {TaskPanelTime} The line.
 */
function timeIn(status: keyof typeof HOURS): TaskPanelTime {
  return {
    status,
    label: SAMPLE_STATUS_LABELS[status],
    durations: textsByStep((step: TaskStepKey) => duration(HOURS[status][step])),
    shares: textsByStep((step: TaskStepKey) => {
      const percent: number = share(status, step);
      return percent === 0 ? '–' : $localize`:@@home.task.panel.percent:${percent}:percent:%`;
    }),
    widths: {
      todo: width(status, 'todo'),
      progress: width(status, 'progress'),
      review: width(status, 'review'),
      done: width(status, 'done'),
    },
  };
}

/**
 * Constant TASK_PANEL_TIMES
 *
 * @description
 * The lines of Time in status.
 *
 * @type {readonly TaskPanelTime[]}
 */
export const TASK_PANEL_TIMES: readonly TaskPanelTime[] = [
  timeIn('todo'),
  timeIn('progress'),
  timeIn('review'),
];

/**
 * Constant TASK_PANEL_AGE
 *
 * @description
 * Time since the creation of the task.
 *
 * @type {readonly TaskPanelText[]}
 */
export const TASK_PANEL_AGE: readonly TaskPanelText[] = textsByStep((step: TaskStepKey) =>
  duration(hoursSinceCreation(step)),
);

/**
 * Constant TASK_PANEL_REPOSITORY
 *
 * @description
 * Name of the sample repository, the same in every language.
 *
 * @type {string}
 */
export const TASK_PANEL_REPOSITORY: string = 'atelier-nord/cadenway-web';

/**
 * Constant TASK_PANEL_LINKS
 *
 * @description
 * The branch, then the pull request open and merged.
 *
 * @type {readonly TaskPanelLink[]}
 */
export const TASK_PANEL_LINKS: readonly TaskPanelLink[] = [
  {
    step: 'progress',
    icon: 'phosphorGitBranchBold',
    tone: 'text-muted-foreground',
    title: $localize`:@@home.task.panel.branch-name:cad-482-sso-sign-in-screen`,
    state: $localize`:@@home.sample.branch:Branch`,
    review: null,
  },
  {
    step: 'review',
    icon: 'phosphorGitPullRequestBold',
    tone: 'text-jade',
    title: PULL_REQUEST_TITLE,
    state: $localize`:@@home.task.panel.open:Open`,
    review: {
      checks: { running: true, text: $localize`:@@home.task.panel.checks-running:Running` },
      approvals: $localize`:@@home.task.panel.one-approval:1 approval of 2`,
    },
  },
  {
    step: 'done',
    icon: 'phosphorGitMergeBold',
    tone: 'text-amethyste',
    title: PULL_REQUEST_TITLE,
    state: $localize`:@@home.task.panel.merged:Merged`,
    review: {
      checks: { running: false, text: '12/12' },
      approvals: $localize`:@@home.task.panel.two-approvals:2 approvals of 2`,
    },
  },
];

/**
 * Function noticeTitle
 *
 * @description
 * Writes the title of the message shown when the task reaches a status.
 *
 * @param {TaskStepKey} step - The step the task reaches.
 * @returns {string} The translated title.
 */
function noticeTitle(step: TaskStepKey): string {
  const status: string = TASK_STEPS.find((item: TaskStep) => item.key === step)?.label ?? '';
  return $localize`:@@home.task.panel.notice.title:${SAMPLE_TASKS['482'].id}:task: moves to “${status}:status:”`;
}

/**
 * Constant TASK_PANEL_NOTICES
 *
 * @description
 * The messages, one per change of status.
 *
 * @type {readonly TaskPanelNotice[]}
 */
export const TASK_PANEL_NOTICES: readonly TaskPanelNotice[] = [
  {
    step: 'progress',
    title: noticeTitle('progress'),
    detail: $localize`:@@home.task.panel.notice.branch:From GitHub: branch created.`,
  },
  {
    step: 'review',
    title: noticeTitle('review'),
    detail: $localize`:@@home.task.panel.notice.open:From GitHub: PR #214 opened.`,
  },
  {
    step: 'done',
    title: noticeTitle('done'),
    detail: $localize`:@@home.task.panel.notice.merged:From GitHub: PR #214 merged.`,
  },
];
