import {
  SAMPLE_PEOPLE,
  SAMPLE_TASKS,
} from '../../../../constants/sample-workspace/sample-workspace.constants';

/**
 * Type InboxNotificationKind
 *
 * @description
 * What a drawn notification is about.
 *
 * @type {'mention' | 'status' | 'assignment'}
 */
type InboxNotificationKind = 'mention' | 'status' | 'assignment';

/**
 * Interface InboxNotification
 *
 * @description
 * A notification of the drawn inbox.
 */
export interface InboxNotification {
  // #region Properties
  /**
   * Property kind
   *
   * @description
   * What the notification is about: a mention stands out with a colored icon.
   *
   * @type {InboxNotificationKind}
   * @readonly
   */
  readonly kind: InboxNotificationKind;

  /**
   * Property icon
   *
   * @description
   * Name of the registered icon for this kind.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property person
   *
   * @description
   * Full name of the person who caused it.
   *
   * @type {string}
   * @readonly
   */
  readonly person: string;

  /**
   * Property initials
   *
   * @description
   * Initials shown in that person's avatar.
   *
   * @type {string}
   * @readonly
   */
  readonly initials: string;

  /**
   * Property action
   *
   * @description
   * What the person did, read after the name.
   *
   * @type {string}
   * @readonly
   */
  readonly action: string;

  /**
   * Property taskId
   *
   * @description
   * Identifier of the task.
   *
   * @type {string}
   * @readonly
   */
  readonly taskId: string;

  /**
   * Property taskTitle
   *
   * @description
   * Title of the task.
   *
   * @type {string}
   * @readonly
   */
  readonly taskTitle: string;

  /**
   * Property excerpt
   *
   * @description
   * Beginning of the comment, for a mention.
   *
   * @type {string}
   * @readonly
   */
  readonly excerpt?: string;

  /**
   * Property when
   *
   * @description
   * How long ago it happened.
   *
   * @type {string}
   * @readonly
   */
  readonly when: string;
  // #endregion
}

/**
 * Constant INBOX_NOTIFICATIONS
 *
 * @description
 * Notifications of the drawn inbox, the latest first.
 *
 * @type {readonly InboxNotification[]}
 */
export const INBOX_NOTIFICATIONS: readonly InboxNotification[] = [
  {
    kind: 'mention',
    icon: 'phosphorAtBold',
    person: SAMPLE_PEOPLE.ines,
    initials: 'IR',
    action: $localize`:@@home.platform.mentions.mentioned:mentioned you`,
    taskId: SAMPLE_TASKS[482].id,
    taskTitle: SAMPLE_TASKS[482].title,
    excerpt: $localize`:@@home.platform.mentions.excerpt:@Camille can you review the SSO flow before Thursday’s demo?`,
    when: $localize`:@@home.platform.mentions.minutes:12 min`,
  },
  {
    kind: 'status',
    icon: 'phosphorArrowsClockwiseBold',
    person: SAMPLE_PEOPLE.hugo,
    initials: 'HD',
    action: $localize`:@@home.platform.mentions.blocked:moved the task to Blocked`,
    taskId: 'CAD-470',
    taskTitle: $localize`:@@home.platform.mentions.webhook:Billing webhook received twice`,
    when: $localize`:@@home.platform.mentions.hours:1 h`,
  },
  {
    kind: 'assignment',
    icon: 'phosphorUserPlusBold',
    person: SAMPLE_PEOPLE.lea,
    initials: 'LP',
    action: $localize`:@@home.platform.mentions.assigned:assigned you a task`,
    taskId: SAMPLE_TASKS[488].id,
    taskTitle: SAMPLE_TASKS[488].title,
    when: $localize`:@@home.platform.mentions.yesterday:yesterday`,
  },
];
