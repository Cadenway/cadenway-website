import type { CwBadgeTone } from '@cadenway/ui/components/badge';
import type { CwChartDatum, CwChartSeries } from '@cadenway/ui/components/chart';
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
 * Colors of a goal health: the badge tone and the meter tone.
 */
export interface HomePlatformGoalTone {
  // #region Properties
  /**
   * Property badge
   *
   * @description
   * Semantic tone of the health badge.
   *
   * @type {CwBadgeTone}
   * @readonly
   */
  readonly badge: CwBadgeTone;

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
   * Tailwind class that maps the meter tone onto another hue when the data tone's own hue would
   * not stand out from the track, or an empty string.
   *
   * @type {string}
   * @readonly
   */
  readonly meterHue: string;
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
 * Colors of each goal health. The badge brick offers semantic tones only, and its contrast rules
 * exclude the mockup's cornaline and amethyst: an at-risk goal takes the warning tone (balise) and
 * an achieved goal the success tone (jade), as in the web application's goals. The at-risk meter
 * keeps the mockup's cornaline: a balise fill would barely stand out from the track in the light
 * theme (about 1.3:1), and the snippet shows no percentage beside it.
 *
 * @type {Readonly<Record<HomePlatformGoalHealth, HomePlatformGoalTone>>}
 */
export const HOME_PLATFORM_GOAL_TONES: Readonly<
  Record<HomePlatformGoalHealth, HomePlatformGoalTone>
> = {
  'on-track': { badge: 'success', meter: 'chart-2', meterHue: '' },
  'at-risk': { badge: 'warning', meter: 'chart-3', meterHue: '[--chart-3:var(--cornaline)]' },
  achieved: { badge: 'success', meter: 'chart-2', meterHue: '' },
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
export function deliveredPoints(value: number): string {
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
 * Constant HOME_PLATFORM_CURRENT_SPRINT
 *
 * @description
 * The sprint in progress, the latest of `VELOCITY`, drawn in the primary chart color.
 *
 * @type {string}
 */
export const HOME_PLATFORM_CURRENT_SPRINT: string = VELOCITY[VELOCITY.length - 1][0];

/**
 * Constant HOME_PLATFORM_VELOCITY
 *
 * @description
 * Entries of the "points delivered per sprint" chart, oldest first: the sprint name under `sprint`
 * and its points under `points`.
 *
 * @type {readonly CwChartDatum[]}
 */
export const HOME_PLATFORM_VELOCITY: readonly CwChartDatum[] = VELOCITY.map(
  (sprint: readonly [string, number]): CwChartDatum => ({ sprint: sprint[0], points: sprint[1] }),
);

/**
 * Constant HOME_PLATFORM_VELOCITY_SERIES
 *
 * @description
 * The one series of the velocity chart; past sprints use its color, the current one `chart-1`.
 *
 * @type {readonly CwChartSeries[]}
 */
export const HOME_PLATFORM_VELOCITY_SERIES: readonly CwChartSeries[] = [
  {
    key: 'points',
    label: $localize`:@@home.platform.dashboards.series:Points delivered`,
    color: 'chart-2',
  },
];
