import { Component, inject, LOCALE_ID, signal, type WritableSignal } from '@angular/core';
import { CwAvatar, CwAvatarGroup } from '@cadenway/ui/components/avatar';
import { CwBadge, CwPriorityBadge, CwStatusBadge } from '@cadenway/ui/components/badge';
import { CwPriorityIcon, provideCwPriorityLabels } from '@cadenway/ui/components/priority-icon';
import { CwStatusIcon, provideCwStatusLabels } from '@cadenway/ui/components/status-icon';
import {
  CwTable,
  CwTableBody,
  CwTableCell,
  CwTableHead,
  CwTableHeader,
  CwTableRow,
} from '@cadenway/ui/components/table';
import { CwTab, CwTabPanel, CwTabs, CwTabsList } from '@cadenway/ui/components/tabs';
import { provideCwLocale } from '@cadenway/ui/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCalendarBlankBold,
  phosphorChartBarHorizontalBold,
  phosphorKanbanBold,
  phosphorListBulletsBold,
  phosphorRocketBold,
  phosphorTableBold,
  phosphorUsersThreeBold,
} from '@ng-icons/phosphor-icons/bold';

import { HomeViewsBoard } from './views-board/views-board.component';
import { HomeViewsCalendar } from './views-calendar/views-calendar.component';
import { HomeViewsGantt } from './views-gantt/views-gantt.component';
import { HomeViewsWorkload } from './views-workload/views-workload.component';
import {
  HOME_VIEW_TABS,
  HOME_VIEWS_LIST_GROUPS,
  HOME_VIEWS_PRIORITY_LABELS,
  HOME_VIEWS_STATUS_LABELS,
  HOME_VIEWS_TASKS,
  type HomeViewKey,
  type HomeViewsPerson,
  type HomeViewsTask,
  type HomeViewsTaskGroup,
  type HomeViewTab,
} from './views.constants';

/**
 * Component HomeViews
 *
 * @description
 * The views section of the home page (`#views`): the same demo sprint shown as a list, a board, a
 * calendar, a Gantt, a workload and a sheet, switched by the `cw-tabs` brick. The demo is fixed
 * data (November 2026, today Tuesday the 10th), never the real date.
 *
 * The prerendered HTML holds the intro, the tabs, the list view and the closing note. The app frame
 * hydrates on the first interaction (event replay applies that first click). The tabs brick gives
 * the tab semantics, one Tab stop and the arrow keys; each view is a `tabpanel` named by its tab,
 * and only the selected view is rendered, so the page carries the list alone. The board, the
 * calendar, the Gantt and the workload are drawn by the `cw-kanban`, `cw-calendar-view`,
 * `cw-timeline` and `cw-heat-grid` bricks, each in a component loaded on its own when its tab is
 * first opened; the list composes the status, priority, badge and avatar bricks and the sheet is a
 * native `cwTable`. A view switch fades the new view in, unless motion is reduced; no timer runs.
 *
 * The section gives every brick inside it the page's locale and the demo's status and priority
 * names, so dates and words follow the build's language.
 */
@Component({
  selector: 'cw-home-views',
  imports: [
    CwAvatar,
    CwAvatarGroup,
    CwBadge,
    CwPriorityBadge,
    CwPriorityIcon,
    CwStatusBadge,
    CwStatusIcon,
    CwTab,
    CwTabPanel,
    CwTable,
    CwTableBody,
    CwTableCell,
    CwTableHead,
    CwTableHeader,
    CwTableRow,
    CwTabs,
    CwTabsList,
    HomeViewsBoard,
    HomeViewsCalendar,
    HomeViewsGantt,
    HomeViewsWorkload,
    NgIcon,
  ],
  providers: [
    provideIcons({
      phosphorCalendarBlankBold,
      phosphorChartBarHorizontalBold,
      phosphorKanbanBold,
      phosphorListBulletsBold,
      phosphorRocketBold,
      phosphorTableBold,
      phosphorUsersThreeBold,
    }),
    provideCwLocale(() => inject(LOCALE_ID)),
    provideCwStatusLabels(() => HOME_VIEWS_STATUS_LABELS),
    provideCwPriorityLabels(() => HOME_VIEWS_PRIORITY_LABELS),
  ],
  templateUrl: './views.component.html',
})
export class HomeViews {
  // #region Properties
  /**
   * Property tabs
   *
   * @description
   * Tabs of the view switcher.
   *
   * @type {readonly HomeViewTab[]}
   * @readonly
   */
  protected readonly tabs: readonly HomeViewTab[] = HOME_VIEW_TABS;

  /**
   * Property listGroups
   *
   * @description
   * Groups of the list view.
   *
   * @type {readonly HomeViewsTaskGroup[]}
   * @readonly
   */
  protected readonly listGroups: readonly HomeViewsTaskGroup[] = HOME_VIEWS_LIST_GROUPS;

  /**
   * Property sheetRows
   *
   * @description
   * Rows of the sheet view: every task of the sprint.
   *
   * @type {readonly HomeViewsTask[]}
   * @readonly
   */
  protected readonly sheetRows: readonly HomeViewsTask[] = HOME_VIEWS_TASKS;

  /**
   * Property priorityLabels
   *
   * @description
   * Names of the priorities, read after each priority icon of the list.
   *
   * @type {typeof HOME_VIEWS_PRIORITY_LABELS}
   * @readonly
   */
  protected readonly priorityLabels: typeof HOME_VIEWS_PRIORITY_LABELS = HOME_VIEWS_PRIORITY_LABELS;

  /**
   * Property assigneesLabel
   *
   * @description
   * Accessible name of a task's stack of avatars.
   *
   * @type {string}
   * @readonly
   */
  protected readonly assigneesLabel: string = $localize`:@@home.views.assignees:Assignees`;

  /**
   * Property selected
   *
   * @description
   * View shown; the list until the visitor picks another tab.
   *
   * @type {WritableSignal<HomeViewKey>}
   * @readonly
   */
  protected readonly selected: WritableSignal<HomeViewKey> = signal<HomeViewKey>('list');

  /**
   * Property switched
   *
   * @description
   * Whether the visitor has switched views, which turns on the fade-in of the view shown: the
   * prerendered list is legible at once.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly switched: WritableSignal<boolean> = signal(false);
  // #endregion

  // #region Methods
  /**
   * Method select
   *
   * @description
   * Shows the view of the tab the brick activated; a value that names no view is ignored.
   *
   * @param {string} value - Value of the activated tab, a view key.
   */
  protected select(value: string): void {
    const tab: HomeViewTab | undefined = this.tabs.find(
      (candidate: HomeViewTab): boolean => candidate.key === value,
    );
    if (tab === undefined || tab.key === this.selected()) return;
    this.switched.set(true);
    this.selected.set(tab.key);
  }

  /**
   * Method firstNames
   *
   * @description
   * Lists the first names of a task's assignees, for the sheet.
   *
   * @param {readonly HomeViewsPerson[]} people - The assignees.
   * @returns {string} The first names, comma-separated.
   */
  protected firstNames(people: readonly HomeViewsPerson[]): string {
    return people.map((person: HomeViewsPerson): string => person.firstName).join(', ');
  }
  // #endregion
}
