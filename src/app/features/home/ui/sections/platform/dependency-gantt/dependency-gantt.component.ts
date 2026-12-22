import { Component } from '@angular/core';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';

import {
  DEPENDENCY_ARROWS,
  DEPENDENCY_DAYS,
  DEPENDENCY_TASKS,
  DEPENDENCY_TODAY,
  type DependencyArrows,
  type DependencyTask,
} from './dependency-gantt.constants';

/**
 * Component HomeDependencyGantt
 *
 * @description
 * Picture of a Gantt whose arrows link each task to the one it waits for. It is 580 px wide, and
 * 349 px wide with tighter days on a phone. Once in view the bars grow, then the arrows are drawn.
 */
@Component({
  selector: 'cw-home-dependency-gantt',
  imports: [CwStatusIcon],
  host: {
    class:
      'relative block w-[580px] overflow-hidden rounded-[14px] border border-border bg-card pt-8 text-[13.5px] text-foreground [--gantt-day:34px] [--gantt-label:206px] [--gantt-row:42px] max-[760px]:w-[349px] max-[760px]:text-[12.8px] max-[760px]:[--gantt-day:15px] max-[760px]:[--gantt-label:184px] max-[760px]:[--gantt-row:46px]',
  },
  templateUrl: './dependency-gantt.component.html',
})
export class HomeDependencyGantt {
  // #region Properties
  /**
   * Property days
   *
   * @description
   * Days of the header, in order.
   *
   * @type {readonly number[]}
   * @readonly
   */
  protected readonly days: readonly number[] = DEPENDENCY_DAYS;

  /**
   * Property today
   *
   * @description
   * Day marked as today.
   *
   * @type {number}
   * @readonly
   */
  protected readonly today: number = DEPENDENCY_TODAY;

  /**
   * Property tasks
   *
   * @description
   * Tasks, one a row.
   *
   * @type {readonly DependencyTask[]}
   * @readonly
   */
  protected readonly tasks: readonly DependencyTask[] = DEPENDENCY_TASKS;

  /**
   * Property versions
   *
   * @description
   * Arrows for the wide drawing and for the tighter one.
   *
   * @type {readonly DependencyArrows[]}
   * @readonly
   */
  protected readonly versions: readonly DependencyArrows[] = DEPENDENCY_ARROWS;
  // #endregion
}
