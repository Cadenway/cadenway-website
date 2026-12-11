import type { CwMeterTone } from '@cadenway/ui/components/meter';

/**
 * Type HomePlatformGoalHealth
 *
 * @description
 * Health of a demo goal, as the goals contract names it (`health` of a goal in
 * `cadenway-api-contracts`, `components/goals.yaml`). The demo shows no `behind` goal.
 *
 * @type {'on-track' | 'at-risk' | 'achieved'}
 */
export type HomePlatformGoalHealth = 'on-track' | 'at-risk' | 'achieved';

/**
 * Interface HomePlatformMenuItem
 *
 * @description
 * An entry of the "/" block menu drawn in the documents snippet.
 */
export interface HomePlatformMenuItem {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable id of the entry.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated block type name.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property icon
   *
   * @description
   * Phosphor bold icon name drawn before the label, registered by the index.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property highlighted
   *
   * @description
   * Whether the entry is drawn as the active option of the menu.
   *
   * @type {boolean}
   * @readonly
   */
  readonly highlighted: boolean;
  // #endregion
}

/**
 * Interface HomePlatformGoal
 *
 * @description
 * A demo goal of the goals snippet: its name, progress and health.
 */
export interface HomePlatformGoal {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable id of the goal.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property name
   *
   * @description
   * Translated goal name.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property progress
   *
   * @description
   * Progress of the goal, in percent from 0 to 100.
   *
   * @type {number}
   * @readonly
   */
  readonly progress: number;

  /**
   * Property health
   *
   * @description
   * Health of the goal, which picks the badge and meter colors.
   *
   * @type {HomePlatformGoalHealth}
   * @readonly
   */
  readonly health: HomePlatformGoalHealth;

  /**
   * Property healthLabel
   *
   * @description
   * Translated name of the health, shown in the badge.
   *
   * @type {string}
   * @readonly
   */
  readonly healthLabel: string;
  // #endregion
}

/**
 * Interface HomePlatformGoalTone
 *
 * @description
 * Colors of a goal health: the badge classes and the meter tone.
 */
export interface HomePlatformGoalTone {
  // #region Properties
  /**
   * Property badge
   *
   * @description
   * Tailwind classes that tint the badge text and background with the health hue.
   *
   * @type {string}
   * @readonly
   */
  readonly badge: string;

  /**
   * Property meter
   *
   * @description
   * Data tone of the meter fill.
   *
   * @type {CwMeterTone}
   * @readonly
   */
  readonly meter: CwMeterTone;

  /**
   * Property meterHue
   *
   * @description
   * Tailwind class that maps the meter tone onto the health hue when no data tone has it (the
   * cornaline of an at-risk goal), or an empty string.
   *
   * @type {string}
   * @readonly
   */
  readonly meterHue: string;
  // #endregion
}

/**
 * Interface HomePlatformSprint
 *
 * @description
 * A bar of the "points delivered per sprint" chart.
 */
export interface HomePlatformSprint {
  // #region Properties
  /**
   * Property name
   *
   * @description
   * Short sprint name, such as `S14`, the same in every language.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property points
   *
   * @description
   * Translated delivered points, such as `44 pts`.
   *
   * @type {string}
   * @readonly
   */
  readonly points: string;

  /**
   * Property width
   *
   * @description
   * Width of the bar in percent of the row: the best sprint fills 80 %, as in the mockup.
   *
   * @type {number}
   * @readonly
   */
  readonly width: number;

  /**
   * Property current
   *
   * @description
   * Whether the bar is the latest sprint, drawn in the full chart color.
   *
   * @type {boolean}
   * @readonly
   */
  readonly current: boolean;
  // #endregion
}

/**
 * Constant HOME_PLATFORM_MENU_ITEMS
 *
 * @description
 * Entries of the "/" block menu, all block types of the document editor (`DocumentMarkdown` of
 * `components/documents.yaml`, `CwBlockKind` of `@cadenway/ui` block editor). The mockup's third
 * entry, a linked task, is not a block of the editor and is replaced by the code block.
 *
 * @type {readonly HomePlatformMenuItem[]}
 */
export const HOME_PLATFORM_MENU_ITEMS: readonly HomePlatformMenuItem[] = [
  {
    id: 'heading',
    label: $localize`:@@home.platform.documents.menu.heading:Heading`,
    icon: 'phosphorTextHTwoBold',
    highlighted: true,
  },
  {
    id: 'checklist',
    label: $localize`:@@home.platform.documents.menu.checklist:Checklist`,
    icon: 'phosphorCheckSquareBold',
    highlighted: false,
  },
  {
    id: 'code-block',
    label: $localize`:@@home.platform.documents.menu.code-block:Code block`,
    icon: 'phosphorCodeBlockBold',
    highlighted: false,
  },
];

/**
 * Constant HOME_PLATFORM_GOALS
 *
 * @description
 * Demo goals of the goals snippet, one per health the mockup shows.
 *
 * @type {readonly HomePlatformGoal[]}
 */
export const HOME_PLATFORM_GOALS: readonly HomePlatformGoal[] = [
  {
    id: 'team-billing',
    name: $localize`:@@home.platform.goals.team-billing:Launch Team billing`,
    progress: 72,
    health: 'on-track',
    healthLabel: $localize`:@@home.platform.goals.on-track:On track`,
  },
  {
    id: 'support-reply',
    name: $localize`:@@home.platform.goals.support-reply:Support reply within 24 h`,
    progress: 41,
    health: 'at-risk',
    healthLabel: $localize`:@@home.platform.goals.at-risk:At risk`,
  },
  {
    id: 'pilot-teams',
    name: $localize`:@@home.platform.goals.pilot-teams:Migrate 20 pilot teams`,
    progress: 100,
    health: 'achieved',
    healthLabel: $localize`:@@home.platform.goals.achieved:Achieved`,
  },
];

/**
 * Constant HOME_PLATFORM_GOAL_TONES
 *
 * @description
 * Colors of each goal health, the mockup's: jade on track, cornaline at risk, amethyst achieved.
 *
 * @type {Readonly<Record<HomePlatformGoalHealth, HomePlatformGoalTone>>}
 */
export const HOME_PLATFORM_GOAL_TONES: Readonly<
  Record<HomePlatformGoalHealth, HomePlatformGoalTone>
> = {
  'on-track': { badge: 'bg-jade-text/12 text-jade-text!', meter: 'chart-2', meterHue: '' },
  'at-risk': {
    badge: 'bg-cornaline/12 text-cornaline!',
    meter: 'chart-3',
    meterHue: '[--chart-3:var(--cornaline)]',
  },
  achieved: { badge: 'bg-amethyste/12 text-amethyste!', meter: 'chart-1', meterHue: '' },
};

/**
 * Function deliveredPoints
 *
 * @description
 * Translates a number of delivered points.
 *
 * @param {number} value - Points delivered in the sprint.
 * @returns {string} The translated amount, such as `44 pts`.
 */
function deliveredPoints(value: number): string {
  return $localize`:@@home.platform.dashboards.points:${value}:points: pts`;
}

/**
 * Constant VELOCITY
 *
 * @description
 * Points delivered by the last five demo sprints, oldest first, as in the mockup.
 *
 * @type {readonly (readonly [string, number])[]}
 */
const VELOCITY: readonly (readonly [string, number])[] = [
  ['S10', 31],
  ['S11', 36],
  ['S12', 34],
  ['S13', 41],
  ['S14', 44],
];

/**
 * Constant BEST_SPRINT
 *
 * @description
 * Highest number of points of `VELOCITY`, which sets the scale of the bars.
 *
 * @type {number}
 */
const BEST_SPRINT: number = Math.max(
  ...VELOCITY.map((sprint: readonly [string, number]): number => sprint[1]),
);

/**
 * Constant HOME_PLATFORM_VELOCITY
 *
 * @description
 * Bars of the "points delivered per sprint" chart, oldest first; the latest is the current one.
 *
 * @type {readonly HomePlatformSprint[]}
 */
export const HOME_PLATFORM_VELOCITY: readonly HomePlatformSprint[] = VELOCITY.map(
  (sprint: readonly [string, number], index: number): HomePlatformSprint => ({
    name: sprint[0],
    points: deliveredPoints(sprint[1]),
    width: Math.round((sprint[1] / BEST_SPRINT) * 80),
    current: index === VELOCITY.length - 1,
  }),
);
