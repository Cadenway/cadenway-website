import { Component, input, type InputSignal } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCaretRightBold,
  phosphorChartBarHorizontalBold,
  phosphorChartLineDownBold,
  phosphorColumnsBold,
  phosphorDotsThreeBold,
  phosphorFunnelSimpleBold,
  phosphorKanbanBold,
  phosphorLightningBold,
  phosphorListBulletsBold,
  phosphorMagnifyingGlassBold,
  phosphorPlusBold,
  phosphorSortAscendingBold,
  phosphorStackBold,
  phosphorTargetBold,
  phosphorTreeStructureBold,
  phosphorUsersBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  phosphorChartBarHorizontalFill,
  phosphorKanbanFill,
  phosphorRocketFill,
  phosphorStarFill,
} from '@ng-icons/phosphor-icons/fill';

import { SAMPLE_PEOPLE } from '../../../constants/sample-workspace/sample-workspace.constants';
import { SAMPLE_SPRINT } from '../app-window/app-window.constants';

/**
 * Component HomeSpaceHeader
 *
 * @description
 * The head of sprint 14 in the application, drawn at its real size: the breadcrumb, the title with
 * the sprint's progress and goal, the views with the one on screen underlined, and the toolbar. It
 * sits above the board and the Gantt chart of the drawn screens and holds no behavior.
 */
@Component({
  selector: 'cw-home-space-header',
  imports: [CwAvatar, NgIcon],
  providers: [
    provideIcons({
      phosphorCaretRightBold,
      phosphorChartBarHorizontalBold,
      phosphorChartBarHorizontalFill,
      phosphorChartLineDownBold,
      phosphorColumnsBold,
      phosphorDotsThreeBold,
      phosphorFunnelSimpleBold,
      phosphorKanbanBold,
      phosphorKanbanFill,
      phosphorLightningBold,
      phosphorListBulletsBold,
      phosphorMagnifyingGlassBold,
      phosphorPlusBold,
      phosphorRocketFill,
      phosphorSortAscendingBold,
      phosphorStackBold,
      phosphorStarFill,
      phosphorTargetBold,
      phosphorTreeStructureBold,
      phosphorUsersBold,
    }),
  ],
  host: { class: 'flex shrink-0 flex-col gap-3 px-6 pt-3 whitespace-nowrap' },
  templateUrl: './space-header.component.html',
})
export class HomeSpaceHeader {
  // #region Properties
  /**
   * Property view
   *
   * @description
   * View on screen.
   *
   * @type {InputSignal<'board' | 'gantt'>}
   * @readonly
   */
  public readonly view: InputSignal<'board' | 'gantt'> = input.required<'board' | 'gantt'>();

  /**
   * Property sprint
   *
   * @description
   * Name of the sprint.
   *
   * @type {string}
   * @readonly
   */
  protected readonly sprint: string = SAMPLE_SPRINT;

  /**
   * Property people
   *
   * @description
   * Members of the space.
   *
   * @type {readonly string[]}
   * @readonly
   */
  protected readonly people: readonly string[] = Object.values(SAMPLE_PEOPLE);
  // #endregion
}
