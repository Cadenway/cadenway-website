import { Component, inject, LOCALE_ID } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwStatusIcon, type CwStatusKey } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorTableBold } from '@ng-icons/phosphor-icons/bold';
import { phosphorWarningCircleFill } from '@ng-icons/phosphor-icons/fill';

import { SAMPLE_STATUS_LABELS } from '../../../../constants/sample-workspace/sample-workspace.constants';
import { sampleDate } from '../../../../utils/sample-date/sample-date.utils';
import { SAMPLE_SPRINT } from '../../../components/app-window/app-window.constants';
import {
  DASHBOARD_CAPACITY,
  DASHBOARD_FIGURES,
  DASHBOARD_LATE_TASKS,
  DASHBOARD_STATUSES,
  DASHBOARD_WEEKS,
  DASHBOARD_WEEKS_MAX,
  DASHBOARD_WORKLOAD,
  type DashboardFigure,
  type DashboardLateTask,
  type DashboardLoad,
  type DashboardStatus,
  type DashboardWeek,
} from './views-dashboard.constants';

/**
 * Component HomeViewsDashboard
 *
 * @description
 * The team dashboard of the application, drawn at its real size: the figures of all spaces, the
 * tasks completed per week, the late tasks, the workload per person and the open tasks per status.
 * It goes inside a `cw-home-app-window`, which goes inside a `cw-home-drawing`, and holds no
 * behavior.
 *
 * The bars are drawn with the tokens rather than with the chart, meter and progress bricks, so each
 * one can grow from its axis. They do so every time the dashboard goes from hidden to shown, and at
 * rest or without animation they have their final size.
 *
 * Below 760 px the drawing shows 560 px of the window: the dashboard takes that width, with the
 * figures on two columns and everything else on one.
 */
@Component({
  selector: 'cw-home-views-dashboard',
  imports: [CwAvatar, CwStatusIcon, NgIcon],
  providers: [provideIcons({ phosphorTableBold, phosphorWarningCircleFill })],
  host: {
    class:
      'flex w-140 shrink-0 flex-col gap-5 overflow-hidden p-6 tabular-nums min-[760px]:w-auto min-[760px]:flex-1',
  },
  templateUrl: './views-dashboard.component.html',
})
export class HomeViewsDashboard {
  // #region Properties
  /**
   * Property figures
   *
   * @description
   * Figures at the top.
   *
   * @type {readonly DashboardFigure[]}
   * @readonly
   */
  protected readonly figures: readonly DashboardFigure[] = DASHBOARD_FIGURES;

  /**
   * Property weeks
   *
   * @description
   * Weeks of the chart.
   *
   * @type {readonly DashboardWeek[]}
   * @readonly
   */
  protected readonly weeks: readonly DashboardWeek[] = DASHBOARD_WEEKS;

  /**
   * Property marks
   *
   * @description
   * Marks of the chart's scale, from the top.
   *
   * @type {readonly number[]}
   * @readonly
   */
  protected readonly marks: readonly number[] = [DASHBOARD_WEEKS_MAX, DASHBOARD_WEEKS_MAX / 2, 0];

  /**
   * Property late
   *
   * @description
   * Late tasks.
   *
   * @type {readonly DashboardLateTask[]}
   * @readonly
   */
  protected readonly late: readonly DashboardLateTask[] = DASHBOARD_LATE_TASKS;

  /**
   * Property workload
   *
   * @description
   * Workload of the team.
   *
   * @type {readonly DashboardLoad[]}
   * @readonly
   */
  protected readonly workload: readonly DashboardLoad[] = DASHBOARD_WORKLOAD;

  /**
   * Property capacity
   *
   * @description
   * Open tasks a person takes on in a sprint.
   *
   * @type {number}
   * @readonly
   */
  protected readonly capacity: number = DASHBOARD_CAPACITY;

  /**
   * Property statuses
   *
   * @description
   * Open tasks per status.
   *
   * @type {readonly DashboardStatus[]}
   * @readonly
   */
  protected readonly statuses: readonly DashboardStatus[] = DASHBOARD_STATUSES;

  /**
   * Property statusLabels
   *
   * @description
   * Names of the statuses.
   *
   * @type {Readonly<Record<CwStatusKey, string>>}
   * @readonly
   */
  protected readonly statusLabels: Readonly<Record<CwStatusKey, string>> = SAMPLE_STATUS_LABELS;

  /**
   * Property sprint
   *
   * @description
   * Name of the sprint the late tasks are in.
   *
   * @type {string}
   * @readonly
   */
  protected readonly sprint: string = SAMPLE_SPRINT;

  /**
   * Property fullest
   *
   * @description
   * Number of tasks of the fullest status, which fills its bar.
   *
   * @type {number}
   * @readonly
   */
  private readonly fullest: number = Math.max(
    ...DASHBOARD_STATUSES.map((line: DashboardStatus) => line.count),
  );

  /**
   * Property localeId
   *
   * @description
   * Locale of the build, which writes the dates.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);
  // #endregion

  // #region Methods
  /**
   * Method weekShare
   *
   * @description
   * Measures a week's bar.
   *
   * @param {DashboardWeek} week - Week of the chart.
   * @returns {number} Height of the bar, in percent of the scale.
   */
  protected weekShare(week: DashboardWeek): number {
    return (week.completed / DASHBOARD_WEEKS_MAX) * 100;
  }

  /**
   * Method statusShare
   *
   * @description
   * Measures a status's bar.
   *
   * @param {DashboardStatus} line - Open tasks in a status.
   * @returns {number} Width of the bar, in percent of the fullest status.
   */
  protected statusShare(line: DashboardStatus): number {
    return Math.round((line.count / this.fullest) * 100);
  }

  /**
   * Method dueLabel
   *
   * @description
   * Writes the due date of a late task.
   *
   * @param {DashboardLateTask} task - The late task.
   * @returns {string} The short date.
   */
  protected dueLabel(task: DashboardLateTask): string {
    return task.due === null ? '' : sampleDate(task.due, this.localeId);
  }
  // #endregion
}
