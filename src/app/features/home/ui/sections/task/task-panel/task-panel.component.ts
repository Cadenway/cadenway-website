import { Component, inject, LOCALE_ID } from '@angular/core';
import { provideCadenwayIcons } from '@cadenway/icons';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwBadge } from '@cadenway/ui/components/badge';
import { CwPriorityIcon } from '@cadenway/ui/components/priority-icon';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { NgIcon } from '@ng-icons/core';

import {
  SAMPLE_PRIORITY_LABELS,
  SAMPLE_TASKS,
  type SampleTask,
} from '../../../../constants/sample-workspace/sample-workspace.constants';
import { TASK_STEPS, type TaskStep } from '../task.constants';
import {
  TASK_PANEL_AGE,
  TASK_PANEL_LINKS,
  TASK_PANEL_NOTICES,
  TASK_PANEL_REPOSITORY,
  TASK_PANEL_TIMES,
  type TaskPanelLink,
  type TaskPanelNotice,
  type TaskPanelText,
  type TaskPanelTime,
} from './task-panel.constants';

/**
 * Component HomeTaskPanel
 *
 * @description
 * The application's task panel, open on CAD-482, at the four steps of the Task section: its status,
 * the branch then the pull request linked to it, the time spent in each status and the message that
 * appears when GitHub moves the task forward.
 *
 * Every step is in the markup. A part with `data-on` fades in at the steps it names and keeps its
 * place at the others; a part with `data-swap` takes no place at the others. `styles.css` reads
 * both under the section's `data-step`, so the panel needs no script and goes in a `@defer (hydrate
 * never)` block, inside a `data-drawing` box hidden from assistive technologies.
 *
 * From 760 px it is drawn at the application's size, 1136 by 528 px with the message that hangs
 * below its edge, and the section scales it. A phone shows the parts that change, at the width of
 * the page. `provideCadenwayIcons` is there for the GitHub mark, which only that set has.
 */
@Component({
  selector: 'cw-home-task-panel',
  imports: [CwAvatar, CwBadge, CwPriorityIcon, CwStatusIcon, NgIcon],
  providers: [provideCadenwayIcons()],
  host: { class: 'relative block min-[760px]:h-132 min-[760px]:w-284' },
  templateUrl: './task-panel.component.html',
})
export class HomeTaskPanel {
  // #region Properties
  /**
   * Property task
   *
   * @description
   * The task the panel shows.
   *
   * @type {SampleTask}
   * @readonly
   */
  protected readonly task: SampleTask = SAMPLE_TASKS['482'];

  /**
   * Property steps
   *
   * @description
   * The steps, whose statuses the panel shows in turn.
   *
   * @type {readonly TaskStep[]}
   * @readonly
   */
  protected readonly steps: readonly TaskStep[] = TASK_STEPS;

  /**
   * Property priority
   *
   * @description
   * Name of the task's priority.
   *
   * @type {string}
   * @readonly
   */
  protected readonly priority: string = SAMPLE_PRIORITY_LABELS[this.task.priority];

  /**
   * Property due
   *
   * @description
   * Due date with its day of the week, in the order of the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly due: string = new Intl.DateTimeFormat(inject(LOCALE_ID), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${this.task.due ?? ''}T00:00:00Z`));

  /**
   * Property links
   *
   * @description
   * The linked branch and pull request, one per step after the first.
   *
   * @type {readonly TaskPanelLink[]}
   * @readonly
   */
  protected readonly links: readonly TaskPanelLink[] = TASK_PANEL_LINKS;

  /**
   * Property repository
   *
   * @description
   * Repository of the links.
   *
   * @type {string}
   * @readonly
   */
  protected readonly repository: string = TASK_PANEL_REPOSITORY;

  /**
   * Property age
   *
   * @description
   * Time since creation, at each step.
   *
   * @type {readonly TaskPanelText[]}
   * @readonly
   */
  protected readonly age: readonly TaskPanelText[] = TASK_PANEL_AGE;

  /**
   * Property times
   *
   * @description
   * The lines of Time in status.
   *
   * @type {readonly TaskPanelTime[]}
   * @readonly
   */
  protected readonly times: readonly TaskPanelTime[] = TASK_PANEL_TIMES;

  /**
   * Property notices
   *
   * @description
   * The messages, one per change of status.
   *
   * @type {readonly TaskPanelNotice[]}
   * @readonly
   */
  protected readonly notices: readonly TaskPanelNotice[] = TASK_PANEL_NOTICES;
  // #endregion
}
