import { Component } from '@angular/core';
import { provideCadenwayIcons } from '@cadenway/icons';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwBadge } from '@cadenway/ui/components/badge';
import { CwMeter } from '@cadenway/ui/components/meter';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { NgIcon } from '@ng-icons/core';

import {
  HOME_PLATFORM_GOAL_TONES,
  HOME_PLATFORM_GOALS,
  HOME_PLATFORM_MENU_ITEMS,
  HOME_PLATFORM_VELOCITY,
  type HomePlatformGoal,
  type HomePlatformGoalHealth,
  type HomePlatformGoalTone,
  type HomePlatformMenuItem,
  type HomePlatformSprint,
} from './platform-index.constants';

/**
 * Component HomePlatformIndex
 *
 * @description
 * The index of the platform section: six rows (`article`), each a heading and a text on the left
 * and a decorative snippet of the product on the right (`aria-hidden`), for documents, goals, the
 * inbox, automations, dashboards and the GitHub and GitLab links. Every claim follows the public
 * contracts of `cadenway-api-contracts` (documents, goals, inbox, automations, reports and Git
 * links).
 *
 * The index holds no behavior: the section renders it in a `@defer (hydrate never)` block, so it
 * is prerendered and its code, the Cadenway icon set included, never loads in the browser. The
 * GitHub and GitLab marks come from that icon set (`@cadenway/icons`), which draws the GitHub mark
 * in the text color.
 */
@Component({
  selector: 'cw-home-platform-index',
  imports: [CwAvatar, CwBadge, CwMeter, CwStatusIcon, NgIcon],
  providers: [provideCadenwayIcons()],
  templateUrl: './platform-index.component.html',
})
export class HomePlatformIndex {
  // #region Properties
  /**
   * Property menuItems
   *
   * @description
   * Entries of the "/" block menu of the documents snippet.
   *
   * @type {readonly HomePlatformMenuItem[]}
   * @readonly
   */
  protected readonly menuItems: readonly HomePlatformMenuItem[] = HOME_PLATFORM_MENU_ITEMS;

  /**
   * Property goals
   *
   * @description
   * Demo goals of the goals snippet.
   *
   * @type {readonly HomePlatformGoal[]}
   * @readonly
   */
  protected readonly goals: readonly HomePlatformGoal[] = HOME_PLATFORM_GOALS;

  /**
   * Property goalTones
   *
   * @description
   * Badge and meter colors of each goal health.
   *
   * @type {Readonly<Record<HomePlatformGoalHealth, HomePlatformGoalTone>>}
   * @readonly
   */
  protected readonly goalTones: Readonly<Record<HomePlatformGoalHealth, HomePlatformGoalTone>> =
    HOME_PLATFORM_GOAL_TONES;

  /**
   * Property velocity
   *
   * @description
   * Bars of the "points delivered per sprint" chart.
   *
   * @type {readonly HomePlatformSprint[]}
   * @readonly
   */
  protected readonly velocity: readonly HomePlatformSprint[] = HOME_PLATFORM_VELOCITY;

  /**
   * Property rowClass
   *
   * @description
   * Classes of a row: text and snippet side by side, stacked below 1000 px.
   *
   * @type {string}
   * @readonly
   */
  protected readonly rowClass: string =
    'site-reveal grid grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] items-center gap-14 border-b border-line py-11 max-[1000px]:grid-cols-1 max-[1000px]:gap-8 max-[760px]:gap-5 max-[760px]:py-8';

  /**
   * Property titleClass
   *
   * @description
   * Classes of a row heading.
   *
   * @type {string}
   * @readonly
   */
  protected readonly titleClass: string =
    'text-[21px] leading-[1.25] font-semibold tracking-[-0.02em]';

  /**
   * Property textClass
   *
   * @description
   * Classes of a row text.
   *
   * @type {string}
   * @readonly
   */
  protected readonly textClass: string =
    'mt-2.5 max-w-[42ch] text-[15px] leading-[1.6] text-muted-foreground';

  /**
   * Property snippetClass
   *
   * @description
   * Classes of a snippet frame, whose icons are 16 px as in the mockup.
   *
   * @type {string}
   * @readonly
   */
  protected readonly snippetClass: string =
    'relative rounded-[12px] border border-line-strong bg-background px-5.5 py-5 text-base [&_ng-icon]:[--ng-icon__size:1rem]';

  /**
   * Property messageClass
   *
   * @description
   * Classes of an inbox message.
   *
   * @type {string}
   * @readonly
   */
  protected readonly messageClass: string =
    'flex gap-2.5 border-b border-line py-2.5 text-sm leading-[1.4] last:border-b-0';

  /**
   * Property whenClass
   *
   * @description
   * Classes of the second line of an inbox message (its age or kind).
   *
   * @type {string}
   * @readonly
   */
  protected readonly whenClass: string = 'mt-0.5 block text-sm text-muted-foreground';

  /**
   * Property ruleKeyClass
   *
   * @description
   * Classes of the When and Then words of the automation rule.
   *
   * @type {string}
   * @readonly
   */
  protected readonly ruleKeyClass: string = 'w-12 text-xs font-medium text-muted-foreground';

  /**
   * Property ruleValueClass
   *
   * @description
   * Classes of the trigger and action chips of the automation rule.
   *
   * @type {string}
   * @readonly
   */
  protected readonly ruleValueClass: string =
    'inline-flex h-7.5 items-center gap-1.5 rounded-[7px] border border-line-strong bg-background px-2.5';

  /**
   * Property chipClass
   *
   * @description
   * Classes of a branch or pull or merge request chip.
   *
   * @type {string}
   * @readonly
   */
  protected readonly chipClass: string =
    'inline-flex h-7 items-center gap-1.75 rounded-[7px] border border-line-strong bg-background px-2.5 text-xs whitespace-nowrap';
  // #endregion
}
