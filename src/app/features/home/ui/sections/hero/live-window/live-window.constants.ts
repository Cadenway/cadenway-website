import type { CwPriorityKey } from '@cadenway/ui/components/priority-icon';
import type { CwStatusKey } from '@cadenway/ui/components/status-icon';

/**
 * Type LivePersonId
 *
 * @description
 * Initials of a teammate of the demo workspace.
 *
 * @type {'CM' | 'IR' | 'HD' | 'LP'}
 */
export type LivePersonId = 'CM' | 'IR' | 'HD' | 'LP';

/**
 * Type LiveStatus
 *
 * @description
 * Statuses the tasks of the live window take, which are also its list groups.
 *
 * @type {Extract<CwStatusKey, 'progress' | 'review' | 'testing' | 'todo'>}
 */
export type LiveStatus = Extract<CwStatusKey, 'progress' | 'review' | 'testing' | 'todo'>;

/**
 * Interface LivePerson
 *
 * @description
 * A teammate of the demo workspace, with the hue that tells their avatar, cursor and highlighted
 * row apart. The class names are literal so that Tailwind finds them in this file.
 */
export interface LivePerson {
  // #region Properties
  /**
   * Property name
   *
   * @description
   * Full name, the same in every language.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property firstName
   *
   * @description
   * First name, written on the teammate's cursor.
   *
   * @type {string}
   * @readonly
   */
  readonly firstName: string;

  /**
   * Property avatarClass
   *
   * @description
   * Classes of the `cw-avatar` host that paint its initials disc in the teammate's hue.
   *
   * @type {string}
   * @readonly
   */
  readonly avatarClass: string;

  /**
   * Property cursorClass
   *
   * @description
   * Background of the teammate's cursor chip.
   *
   * @type {string}
   * @readonly
   */
  readonly cursorClass: string;

  /**
   * Property rowClass
   *
   * @description
   * Tint of the row the teammate is changing.
   *
   * @type {string}
   * @readonly
   */
  readonly rowClass: string;
  // #endregion
}

/**
 * Interface LiveTask
 *
 * @description
 * A task of sprint 14 as the live window lists it, before any change is replayed.
 */
export interface LiveTask {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Task key, such as `CAD-482`.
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
   * Property status
   *
   * @description
   * Status at the start of the loop.
   *
   * @type {LiveStatus}
   * @readonly
   */
  readonly status: LiveStatus;

  /**
   * Property priority
   *
   * @description
   * Priority key of the design system's priority icon.
   *
   * @type {CwPriorityKey}
   * @readonly
   */
  readonly priority: CwPriorityKey;

  /**
   * Property assignees
   *
   * @description
   * Teammates assigned to the task.
   *
   * @type {readonly LivePersonId[]}
   * @readonly
   */
  readonly assignees: readonly LivePersonId[];

  /**
   * Property due
   *
   * @description
   * Translated due date.
   *
   * @type {string}
   * @readonly
   */
  readonly due: string;

  /**
   * Property dueToday
   *
   * @description
   * Whether the task is due today, which the list highlights.
   *
   * @type {boolean}
   * @readonly
   */
  readonly dueToday: boolean;
  // #endregion
}

/**
 * Interface LiveChange
 *
 * @description
 * A status change a teammate makes during the loop.
 */
export interface LiveChange {
  // #region Properties
  /**
   * Property who
   *
   * @description
   * Teammate who makes the change.
   *
   * @type {LivePersonId}
   * @readonly
   */
  readonly who: LivePersonId;

  /**
   * Property taskId
   *
   * @description
   * Key of the changed task.
   *
   * @type {string}
   * @readonly
   */
  readonly taskId: string;

  /**
   * Property from
   *
   * @description
   * Status before the change.
   *
   * @type {LiveStatus}
   * @readonly
   */
  readonly from: LiveStatus;

  /**
   * Property to
   *
   * @description
   * Status after the change.
   *
   * @type {LiveStatus}
   * @readonly
   */
  readonly to: LiveStatus;
  // #endregion
}

/**
 * Interface LiveActivity
 *
 * @description
 * An earlier entry of the activity feed, below the replayed changes.
 */
export interface LiveActivity {
  // #region Properties
  /**
   * Property who
   *
   * @description
   * Teammate who acted.
   *
   * @type {LivePersonId}
   * @readonly
   */
  readonly who: LivePersonId;

  /**
   * Property text
   *
   * @description
   * Translated action, written after the teammate's name.
   *
   * @type {string}
   * @readonly
   */
  readonly text: string;

  /**
   * Property time
   *
   * @description
   * Translated age of the entry.
   *
   * @type {string}
   * @readonly
   */
  readonly time: string;
  // #endregion
}

/**
 * Interface LiveNavItem
 *
 * @description
 * An entry of the decorative sidebar.
 */
export interface LiveNavItem {
  // #region Properties
  /**
   * Property icon
   *
   * @description
   * Name of the Phosphor bold icon, registered by the live window.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property label
   *
   * @description
   * Translated label.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property count
   *
   * @description
   * Counter shown at the end of the entry, empty when there is none.
   *
   * @type {string}
   * @readonly
   */
  readonly count: string;

  /**
   * Property nested
   *
   * @description
   * Whether the entry is a list inside a space, indented below it.
   *
   * @type {boolean}
   * @readonly
   */
  readonly nested: boolean;

  /**
   * Property current
   *
   * @description
   * Whether the entry is the list the window shows.
   *
   * @type {boolean}
   * @readonly
   */
  readonly current: boolean;
  // #endregion
}

/**
 * Constant LIVE_STEPS
 *
 * @description
 * Steps of one loop: each of the three changes is pending on an odd step and applied on the next
 * one, then the last step holds the result before the loop starts over.
 *
 * @type {number}
 */
export const LIVE_STEPS: number = 8;

/**
 * Constant LIVE_STEP_MS
 *
 * @description
 * Duration of a step, in milliseconds.
 *
 * @type {number}
 */
export const LIVE_STEP_MS: number = 2200;

/**
 * Constant LIVE_SETTLED_STEP
 *
 * @description
 * Step shown when the visitor asked to reduce motion: every change applied and no cursor left.
 *
 * @type {number}
 */
export const LIVE_SETTLED_STEP: number = 7;

/**
 * Constant LIVE_PEOPLE
 *
 * @description
 * Teammates of the demo workspace (`Vitrine.dc.html`, `PEOPLE`), each with one of the token hues.
 *
 * @type {Readonly<Record<LivePersonId, LivePerson>>}
 */
export const LIVE_PEOPLE: Readonly<Record<LivePersonId, LivePerson>> = {
  CM: {
    name: 'Camille Martin',
    firstName: 'Camille',
    avatarClass: '[&>span>span]:bg-amethyste [&>span>span]:text-white',
    cursorClass: 'bg-amethyste',
    rowClass: 'bg-amethyste/7',
  },
  IR: {
    name: 'Inès Roux',
    firstName: 'Inès',
    avatarClass: '[&>span>span]:bg-azur [&>span>span]:text-white',
    cursorClass: 'bg-azur',
    rowClass: 'bg-azur/7',
  },
  HD: {
    name: 'Hugo Dubois',
    firstName: 'Hugo',
    avatarClass: '[&>span>span]:bg-ardoise [&>span>span]:text-white',
    cursorClass: 'bg-ardoise',
    rowClass: 'bg-ardoise/7',
  },
  LP: {
    name: 'Léa Petit',
    firstName: 'Léa',
    avatarClass: '[&>span>span]:bg-lagon [&>span>span]:text-white',
    cursorClass: 'bg-lagon',
    rowClass: 'bg-lagon/7',
  },
};

/**
 * Constant LIVE_ONLINE
 *
 * @description
 * Teammates shown online in the toolbar, in order.
 *
 * @type {readonly LivePersonId[]}
 */
export const LIVE_ONLINE: readonly LivePersonId[] = ['CM', 'IR', 'HD', 'LP'];

/**
 * Constant LIVE_STATUS_LABELS
 *
 * @description
 * Translated names of the statuses the live window shows.
 *
 * @type {Readonly<Record<LiveStatus, string>>}
 */
export const LIVE_STATUS_LABELS: Readonly<Record<LiveStatus, string>> = {
  progress: $localize`:@@home.hero.status.progress:In progress`,
  review: $localize`:@@home.hero.status.review:In review`,
  testing: $localize`:@@home.hero.status.testing:In testing`,
  todo: $localize`:@@home.hero.status.todo:To do`,
};

/**
 * Constant LIVE_GROUP_ORDER
 *
 * @description
 * Order of the status groups of the list; a group without tasks is not shown.
 *
 * @type {readonly LiveStatus[]}
 */
export const LIVE_GROUP_ORDER: readonly LiveStatus[] = ['progress', 'review', 'testing', 'todo'];

/**
 * Constant LIVE_TASKS
 *
 * @description
 * Tasks of sprint 14 the list shows, in order (`Vitrine.dc.html`, `TASKS` and `HERO_IDS`).
 *
 * @type {readonly LiveTask[]}
 */
export const LIVE_TASKS: readonly LiveTask[] = [
  {
    id: 'CAD-482',
    title: $localize`:@@home.hero.task.cad-482.title:Redesign the SSO sign-in screen`,
    status: 'progress',
    priority: 'haute',
    assignees: ['CM', 'IR'],
    due: $localize`:@@home.hero.task.cad-482.due:Nov 12`,
    dueToday: false,
  },
  {
    id: 'CAD-479',
    title: $localize`:@@home.hero.task.cad-479.title:Rate-limit API tokens`,
    status: 'progress',
    priority: 'urgente',
    assignees: ['HD'],
    due: $localize`:@@home.hero.task.cad-479.due:Today`,
    dueToday: true,
  },
  {
    id: 'CAD-475',
    title: $localize`:@@home.hero.task.cad-475.title:CSV export of filtered tasks`,
    status: 'review',
    priority: 'moyenne',
    assignees: ['LP'],
    due: $localize`:@@home.hero.task.cad-475.due:Nov 14`,
    dueToday: false,
  },
  {
    id: 'CAD-484',
    title: $localize`:@@home.hero.task.cad-484.title:Email notifications for mentions`,
    status: 'review',
    priority: 'basse',
    assignees: ['LP', 'CM'],
    due: $localize`:@@home.hero.task.cad-484.due:Nov 13`,
    dueToday: false,
  },
  {
    id: 'CAD-488',
    title: $localize`:@@home.hero.task.cad-488.title:Organization quotas page`,
    status: 'todo',
    priority: 'haute',
    assignees: ['CM'],
    due: $localize`:@@home.hero.task.cad-488.due:Nov 18`,
    dueToday: false,
  },
  {
    id: 'CAD-490',
    title: $localize`:@@home.hero.task.cad-490.title:Regenerate MFA backup codes`,
    status: 'todo',
    priority: 'moyenne',
    assignees: ['HD'],
    due: $localize`:@@home.hero.task.cad-490.due:Nov 20`,
    dueToday: false,
  },
];

/**
 * Constant LIVE_CHANGES
 *
 * @description
 * The three changes other teammates make, replayed in this order (`Vitrine.dc.html`, `LIVE`).
 *
 * @type {readonly LiveChange[]}
 */
export const LIVE_CHANGES: readonly LiveChange[] = [
  { who: 'IR', taskId: 'CAD-475', from: 'review', to: 'testing' },
  { who: 'HD', taskId: 'CAD-479', from: 'progress', to: 'review' },
  { who: 'CM', taskId: 'CAD-488', from: 'todo', to: 'progress' },
];

/**
 * Constant LIVE_EARLIER_ACTIVITY
 *
 * @description
 * Entries of the activity feed older than the replayed changes (`Vitrine.dc.html`, `FEED_OLD`).
 *
 * @type {readonly LiveActivity[]}
 */
export const LIVE_EARLIER_ACTIVITY: readonly LiveActivity[] = [
  {
    who: 'LP',
    text: $localize`:@@home.hero.feed.commented:commented on CAD-475`,
    time: $localize`:@@home.hero.feed.twelve-minutes-ago:12 min ago`,
  },
  {
    who: 'CM',
    text: $localize`:@@home.hero.feed.created:created CAD-490`,
    time: $localize`:@@home.hero.feed.one-hour-ago:1 h ago`,
  },
];

/**
 * Constant LIVE_SHORTCUTS
 *
 * @description
 * Personal entries at the top of the sidebar.
 *
 * @type {readonly LiveNavItem[]}
 */
export const LIVE_SHORTCUTS: readonly LiveNavItem[] = [
  {
    icon: 'phosphorHouseBold',
    label: $localize`:@@home.hero.sidebar.home:Home`,
    count: '',
    nested: false,
    current: false,
  },
  {
    icon: 'phosphorCheckSquareBold',
    label: $localize`:@@home.hero.sidebar.my-tasks:My tasks`,
    count: '4',
    nested: false,
    current: false,
  },
  {
    icon: 'phosphorTrayBold',
    label: $localize`:@@home.hero.sidebar.inbox:Inbox`,
    count: '3',
    nested: false,
    current: false,
  },
];

/**
 * Constant LIVE_SPACES
 *
 * @description
 * Spaces of the sidebar, with the lists of the Product space nested below it.
 *
 * @type {readonly LiveNavItem[]}
 */
export const LIVE_SPACES: readonly LiveNavItem[] = [
  {
    icon: 'phosphorRocketBold',
    label: $localize`:@@home.hero.space.product:Product`,
    count: '',
    nested: false,
    current: false,
  },
  {
    icon: 'phosphorListBulletsBold',
    label: $localize`:@@home.hero.space.sprint-14:Sprint 14`,
    count: '',
    nested: true,
    current: true,
  },
  {
    icon: 'phosphorListBulletsBold',
    label: $localize`:@@home.hero.space.sprint-15:Sprint 15`,
    count: '',
    nested: true,
    current: false,
  },
  {
    icon: 'phosphorFileTextBold',
    label: $localize`:@@home.hero.space.specifications:Specifications`,
    count: '',
    nested: true,
    current: false,
  },
  {
    icon: 'phosphorMegaphoneBold',
    label: $localize`:@@home.hero.space.marketing:Marketing`,
    count: '',
    nested: false,
    current: false,
  },
  {
    icon: 'phosphorChatsCircleBold',
    label: $localize`:@@home.hero.space.support:Support`,
    count: '',
    nested: false,
    current: false,
  },
];
