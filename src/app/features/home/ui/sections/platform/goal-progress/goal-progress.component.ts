import { PercentPipe } from '@angular/common';
import { Component, inject, LOCALE_ID } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCheckSquareBold,
  phosphorHashBold,
  phosphorListChecksBold,
  phosphorTargetBold,
} from '@ng-icons/phosphor-icons/bold';

import { SAMPLE_PEOPLE } from '../../../../constants/sample-workspace/sample-workspace.constants';
import { sampleDate } from '../../../../utils/sample-date/sample-date.utils';
import {
  GOAL_DUE,
  GOAL_KEY_RESULTS,
  GOAL_PROGRESS,
  type KeyResult,
} from './goal-progress.constants';

/**
 * Component HomeGoalProgress
 *
 * @description
 * Picture of a goal and its key results, one of them counted from the tasks of a list. It is 512 px
 * wide, and 392 px wide on a phone. Its progress bars fill once in view.
 */
@Component({
  selector: 'cw-home-goal-progress',
  imports: [NgIcon, PercentPipe],
  providers: [
    provideIcons({
      phosphorCheckSquareBold,
      phosphorHashBold,
      phosphorListChecksBold,
      phosphorTargetBold,
    }),
  ],
  host: {
    class:
      'block w-lg overflow-hidden rounded-xl border border-border bg-card text-foreground max-[760px]:w-98',
  },
  templateUrl: './goal-progress.component.html',
})
export class HomeGoalProgress {
  // #region Properties
  /**
   * Property owner
   *
   * @description
   * Person responsible for the goal.
   *
   * @type {string}
   * @readonly
   */
  protected readonly owner: string = SAMPLE_PEOPLE.camille;

  /**
   * Property due
   *
   * @description
   * Due date of the goal, in the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly due: string = sampleDate(GOAL_DUE, inject(LOCALE_ID));

  /**
   * Property progress
   *
   * @description
   * Progress of the goal, between 0 and 1.
   *
   * @type {number}
   * @readonly
   */
  protected readonly progress: number = GOAL_PROGRESS;

  /**
   * Property results
   *
   * @description
   * Key results of the goal.
   *
   * @type {readonly KeyResult[]}
   * @readonly
   */
  protected readonly results: readonly KeyResult[] = GOAL_KEY_RESULTS;
  // #endregion
}
