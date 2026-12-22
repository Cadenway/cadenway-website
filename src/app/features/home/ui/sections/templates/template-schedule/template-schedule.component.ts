import { Component } from '@angular/core';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';

import {
  HOME_TEMPLATE_LAUNCH_ARROWS,
  HOME_TEMPLATE_LAUNCH_DAYS,
  HOME_TEMPLATE_LAUNCH_TASKS,
  HOME_TEMPLATE_LAUNCH_TODAY,
  type HomeTemplateArrow,
  type HomeTemplateTask,
} from '../templates.constants';

/**
 * Component HomeTemplateSchedule
 *
 * @description
 * Schedule of the marketing launch template in the Gantt view, drawn at its real size, 395 by 243
 * pixels: a row per task with its bar and progress, two arrows for the tasks that wait for another
 * one, and the line of the current day. A day is 25 pixels wide after a 170 pixel column of names.
 *
 * Inside an element that carries `group/drawing` and `cwInView`, the bars grow, then the arrows
 * draw themselves, the first time the schedule comes into view. It holds no behavior.
 */
@Component({
  selector: 'cw-home-template-schedule',
  imports: [CwStatusIcon],
  host: {
    class:
      'relative block h-[243px] w-[395px] overflow-hidden rounded-[14px] border border-border bg-card text-[13.5px] text-foreground',
  },
  templateUrl: './template-schedule.component.html',
})
export class HomeTemplateSchedule {
  // #region Properties
  /**
   * Property days
   *
   * @description
   * Days of the header, numbers within the month.
   *
   * @type {readonly number[]}
   * @readonly
   */
  protected readonly days: readonly number[] = HOME_TEMPLATE_LAUNCH_DAYS;

  /**
   * Property today
   *
   * @description
   * The day marked as the current one.
   *
   * @type {number}
   * @readonly
   */
  protected readonly today: number = HOME_TEMPLATE_LAUNCH_TODAY;

  /**
   * Property tasks
   *
   * @description
   * Tasks, one per row.
   *
   * @type {readonly HomeTemplateTask[]}
   * @readonly
   */
  protected readonly tasks: readonly HomeTemplateTask[] = HOME_TEMPLATE_LAUNCH_TASKS;

  /**
   * Property arrows
   *
   * @description
   * Arrows between dependent tasks.
   *
   * @type {readonly HomeTemplateArrow[]}
   * @readonly
   */
  protected readonly arrows: readonly HomeTemplateArrow[] = HOME_TEMPLATE_LAUNCH_ARROWS;
  // #endregion

  // #region Methods
  /**
   * Method dayStart
   *
   * @description
   * Finds where a day starts on the time axis.
   *
   * @param {number} day - Day of the month.
   * @returns {number} Its left edge, in pixels from the left of the schedule.
   */
  protected dayStart(day: number): number {
    return 170 + (day - this.days[0]) * 25;
  }
  // #endregion
}
