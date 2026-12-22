import { Component } from '@angular/core';

import type { SampleTask } from '../../../../constants/sample-workspace/sample-workspace.constants';
import { HomeBoardColumn } from '../../../components/board-column/board-column.component';
import { HomeTaskCard } from '../../../components/task-card/task-card.component';
import { COLUMN_COUNT, COLUMN_LIMIT, COLUMN_TASKS } from './column-limit.constants';

/**
 * Component HomeColumnLimit
 *
 * @description
 * Picture of a board column above its work-in-progress limit, 272 px wide. Its fill is darker than
 * on the board, because it lies on a tile. The task cards arrive one after the other once in view.
 */
@Component({
  selector: 'cw-home-column-limit',
  imports: [HomeBoardColumn, HomeTaskCard],
  host: { class: 'block w-68 text-foreground' },
  templateUrl: './column-limit.component.html',
})
export class HomeColumnLimit {
  // #region Properties
  /**
   * Property count
   *
   * @description
   * Number of tasks in the column.
   *
   * @type {number}
   * @readonly
   */
  protected readonly count: number = COLUMN_COUNT;

  /**
   * Property limit
   *
   * @description
   * Number of tasks the column may hold.
   *
   * @type {number}
   * @readonly
   */
  protected readonly limit: number = COLUMN_LIMIT;

  /**
   * Property tasks
   *
   * @description
   * Tasks shown in the column.
   *
   * @type {readonly SampleTask[]}
   * @readonly
   */
  protected readonly tasks: readonly SampleTask[] = COLUMN_TASKS;
  // #endregion
}
