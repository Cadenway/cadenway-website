import { Component } from '@angular/core';
import { CwAvatar, CwAvatarGroup } from '@cadenway/ui/components/avatar';
import {
  CwKanban,
  type CwKanbanColumn,
  CwKanbanCardDef,
  type CwKanbanLabels,
  provideCwKanbanLabels,
} from '@cadenway/ui/components/kanban';
import { CwPriorityIcon } from '@cadenway/ui/components/priority-icon';

import {
  HOME_VIEWS_BOARD_COLUMNS,
  HOME_VIEWS_PRIORITY_LABELS,
  HOME_VIEWS_TASKS,
  type HomeViewsTask,
} from '../views.constants';

/**
 * Function boardLabels
 *
 * @description
 * The texts of the demo board in the build's language. The board is read-only, so most of them
 * (quick add, moves) are never shown, but every text a visitor or a screen reader may meet has a
 * translation.
 *
 * @returns {Required<CwKanbanLabels>} The texts of the board.
 */
function boardLabels(): Required<CwKanbanLabels> {
  const column: string = '{column}';
  const lane: string = '{lane}';
  const item: string = '{item}';
  const count: string = '{count}';
  const limit: string = '{limit}';
  const position: string = '{position}';
  const total: string = '{total}';
  return {
    add: $localize`:@@home.views.board.add:Add a task`,
    addIn: $localize`:@@home.views.board.add-in:Add a task in ${column}:column:`,
    collapse: $localize`:@@home.views.board.collapse:Fold the column ${column}:column:`,
    expand: $localize`:@@home.views.board.expand:Unfold the column ${column}:column:, ${count}:count:`,
    column: $localize`:@@home.views.board.column:Column ${column}:column:`,
    cell: `${column}, ${lane}`,
    countOne: $localize`:@@home.views.board.count-one:${count}:count: task`,
    countOther: $localize`:@@home.views.board.count-many:${count}:count: tasks`,
    countLimit: $localize`:@@home.views.board.count-limit:${count}:count:, limit of ${limit}:limit:`,
    overLimit: $localize`:@@home.views.board.over-limit:Limit of ${limit}:limit: exceeded`,
    emptyTitle: $localize`:@@home.views.board.empty:No task`,
    emptyDescription: $localize`:@@home.views.board.empty-text:Drag a card here or create one.`,
    quickAdd: $localize`:@@home.views.board.quick-add:New task in ${column}:column:`,
    quickAddField: $localize`:@@home.views.board.quick-add-field:Task name`,
    quickAddKey: $localize`:@@home.views.board.quick-add-key:Enter`,
    quickAddHint: $localize`:@@home.views.board.quick-add-hint:create`,
    selected: $localize`:@@home.views.board.selected:selected`,
    instructions: $localize`:@@home.views.board.instructions:Space to grab the card, arrows to move it, Space to drop it, Escape to cancel.`,
    grabbed: $localize`:@@home.views.board.grabbed:${item}:item: grabbed. ${position}:position: Arrows to move, Space to drop, Escape to cancel.`,
    position: $localize`:@@home.views.board.position:Column ${column}:column:, position ${position}:position: of ${total}:total:.`,
    positionInLane: $localize`:@@home.views.board.position-in-lane:Column ${column}:column:, lane ${lane}:lane:, position ${position}:position: of ${total}:total:.`,
    dropped: $localize`:@@home.views.board.dropped:${item}:item: dropped in ${column}:column:, position ${position}:position: of ${total}:total:.`,
    cancelled: $localize`:@@home.views.board.cancelled:Move cancelled.`,
    loading: $localize`:@@home.views.board.loading:Loading the board`,
  };
}

/**
 * Component HomeViewsBoard
 *
 * @description
 * The board view of the views demo: the sprint's tasks in a read-only `cw-kanban`, one column per
 * status, To do to Done. Each card shows the task key, its title, its priority (named for
 * assistive technology), its due date and its assignees. The board brings its own keyboard model
 * and its own texts, translated here; it fills the height its host is given.
 *
 * The section loads this component only when the visitor opens the Board tab, so the board brick
 * stays out of the page's first chunks.
 */
@Component({
  selector: 'cw-home-views-board',
  imports: [CwAvatar, CwAvatarGroup, CwKanban, CwKanbanCardDef, CwPriorityIcon],
  providers: [provideCwKanbanLabels(boardLabels)],
  host: { class: 'block h-full' },
  templateUrl: './views-board.component.html',
})
export class HomeViewsBoard {
  // #region Properties
  /**
   * Property columns
   *
   * @description
   * Columns of the board.
   *
   * @type {readonly CwKanbanColumn[]}
   * @readonly
   */
  protected readonly columns: readonly CwKanbanColumn[] = HOME_VIEWS_BOARD_COLUMNS;

  /**
   * Property tasks
   *
   * @description
   * Cards of the board: every task of the sprint.
   *
   * @type {readonly HomeViewsTask[]}
   * @readonly
   */
  protected readonly tasks: readonly HomeViewsTask[] = HOME_VIEWS_TASKS;

  /**
   * Property priorityLabels
   *
   * @description
   * Names of the priorities, read after each card's priority icon.
   *
   * @type {typeof HOME_VIEWS_PRIORITY_LABELS}
   * @readonly
   */
  protected readonly priorityLabels: typeof HOME_VIEWS_PRIORITY_LABELS = HOME_VIEWS_PRIORITY_LABELS;

  /**
   * Property boardLabel
   *
   * @description
   * Accessible name of the board.
   *
   * @type {string}
   * @readonly
   */
  protected readonly boardLabel: string = $localize`:@@home.views.board.label:Sprint 14 as a board`;

  /**
   * Property assigneesLabel
   *
   * @description
   * Accessible name of a card's stack of avatars.
   *
   * @type {string}
   * @readonly
   */
  protected readonly assigneesLabel: string = $localize`:@@home.views.assignees:Assignees`;
  // #endregion

  // #region Methods
  /**
   * Method idOf
   *
   * @description
   * Identifies a card by its task key.
   *
   * @param {HomeViewsTask} task - The task.
   * @returns {string} The task key.
   */
  protected idOf(task: HomeViewsTask): string {
    return task.id;
  }

  /**
   * Method statusOf
   *
   * @description
   * Puts a card in the column of its status.
   *
   * @param {HomeViewsTask} task - The task.
   * @returns {string} The id of its column.
   */
  protected statusOf(task: HomeViewsTask): string {
    return task.status;
  }

  /**
   * Method titleOf
   *
   * @description
   * Names a card: its task key and title.
   *
   * @param {HomeViewsTask} task - The task.
   * @returns {string} The card's accessible name.
   */
  protected titleOf(task: HomeViewsTask): string {
    return `${task.id} ${task.title}`;
  }
  // #endregion
}
