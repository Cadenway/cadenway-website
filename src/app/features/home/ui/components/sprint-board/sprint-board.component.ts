import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorCursorFill } from '@ng-icons/phosphor-icons/fill';

import {
  SAMPLE_TASKS,
  type SampleTask,
} from '../../../constants/sample-workspace/sample-workspace.constants';
import { HomeBoardColumn } from '../board-column/board-column.component';
import { HomeSpaceHeader } from '../space-header/space-header.component';
import { HomeTaskCard } from '../task-card/task-card.component';

/**
 * Component HomeSprintBoard
 *
 * @description
 * Sprint 14 in the Board view, drawn at its real size: six columns of statuses, a folded Backlog,
 * and an "In progress" column that exceeds its limit of two tasks.
 *
 * Inside an element that carries `group/drawing` and `cwInView`, the SSO task travels once from "In
 * progress" to "In review" when the drawing comes into view, and the other cards make room for it:
 * the views section plays it. In the hero, and without the animation, the board stays at rest.
 *
 * The columns run past a window narrower than the hero's, which crops them, as the application's
 * board does before it scrolls.
 */
@Component({
  selector: 'cw-home-sprint-board',
  imports: [HomeBoardColumn, HomeSpaceHeader, HomeTaskCard, NgIcon],
  providers: [provideIcons({ phosphorCursorFill })],
  host: { class: 'flex min-w-0 flex-1 flex-col overflow-hidden' },
  templateUrl: './sprint-board.component.html',
})
export class HomeSprintBoard {
  // #region Properties
  /**
   * Property triage
   *
   * @description
   * Cards of the Triage column.
   *
   * @type {readonly SampleTask[]}
   * @readonly
   */
  protected readonly triage: readonly SampleTask[] = [
    SAMPLE_TASKS[493],
    SAMPLE_TASKS[511],
    SAMPLE_TASKS[531],
    SAMPLE_TASKS[551],
  ];

  /**
   * Property todo
   *
   * @description
   * Cards of the To do column.
   *
   * @type {readonly SampleTask[]}
   * @readonly
   */
  protected readonly todo: readonly SampleTask[] = [
    SAMPLE_TASKS[488],
    SAMPLE_TASKS[490],
    SAMPLE_TASKS[500],
    SAMPLE_TASKS[503],
  ];

  /**
   * Property dragged
   *
   * @description
   * The card that travels: first of the In progress column.
   *
   * @type {SampleTask}
   * @readonly
   */
  protected readonly dragged: SampleTask = SAMPLE_TASKS[482];

  /**
   * Property progress
   *
   * @description
   * The other cards of the In progress column.
   *
   * @type {readonly SampleTask[]}
   * @readonly
   */
  protected readonly progress: readonly SampleTask[] = [
    SAMPLE_TASKS[479],
    SAMPLE_TASKS[501],
    SAMPLE_TASKS[506],
  ];

  /**
   * Property review
   *
   * @description
   * Cards of the In review column.
   *
   * @type {readonly SampleTask[]}
   * @readonly
   */
  protected readonly review: readonly SampleTask[] = [
    SAMPLE_TASKS[475],
    SAMPLE_TASKS[504],
    SAMPLE_TASKS[514],
    SAMPLE_TASKS[524],
  ];

  /**
   * Property testing
   *
   * @description
   * Cards of the In testing column.
   *
   * @type {readonly SampleTask[]}
   * @readonly
   */
  protected readonly testing: readonly SampleTask[] = [
    SAMPLE_TASKS[491],
    SAMPLE_TASKS[508],
    SAMPLE_TASKS[528],
  ];
  // #endregion
}
