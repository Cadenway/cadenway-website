import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  LOCALE_ID,
  signal,
  type Signal,
  viewChild,
  viewChildren,
  type WritableSignal,
} from '@angular/core';
import { CwAvatar, CwAvatarGroup } from '@cadenway/ui/components/avatar';
import { CwBadge } from '@cadenway/ui/components/badge';
import { CwPriorityIcon } from '@cadenway/ui/components/priority-icon';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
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

import {
  HOME_VIEW_TABS,
  HOME_VIEWS_BOARD_COLUMNS,
  HOME_VIEWS_CALENDAR_DAYS,
  HOME_VIEWS_EDITED_ROW,
  HOME_VIEWS_GANTT_DAYS,
  HOME_VIEWS_GANTT_ROWS,
  HOME_VIEWS_LIFTED_CARD,
  HOME_VIEWS_LIST_GROUPS,
  HOME_VIEWS_PRIORITY_LABELS,
  HOME_VIEWS_STATUS_LABELS,
  HOME_VIEWS_TASKS,
  HOME_VIEWS_WEEKDAYS,
  HOME_VIEWS_WORKLOAD_DAYS,
  HOME_VIEWS_WORKLOAD_ROWS,
  type HomeViewKey,
  type HomeViewsCalendarDay,
  type HomeViewsGanttDay,
  type HomeViewsGanttRow,
  type HomeViewsPerson,
  type HomeViewsTask,
  type HomeViewsTaskGroup,
  type HomeViewsWorkloadRow,
  type HomeViewTab,
} from './views.constants';

/**
 * Function ganttSchedulesIn
 *
 * @description
 * Writes the dates of each Gantt row in the page's locale, such as "from Monday, November 2 to
 * Friday, November 6", or the day alone for the milestone.
 *
 * @param {string} locale - The locale of the page.
 * @returns {ReadonlyMap<string, string>} The dates of each row, keyed by row.
 */
function ganttSchedulesIn(locale: string): ReadonlyMap<string, string> {
  const format: Intl.DateTimeFormat = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const dateOf: (day: number) => string = (day: number): string =>
    format.format(new Date(Date.UTC(2026, 10, day)));
  return new Map<string, string>(
    HOME_VIEWS_GANTT_ROWS.map((row: HomeViewsGanttRow): [string, string] => [
      row.key,
      row.firstDay === row.lastDay
        ? dateOf(row.firstDay)
        : $localize`:@@home.views.gantt.schedule:from ${dateOf(row.firstDay)}:start: to ${dateOf(row.lastDay)}:end:`,
    ]),
  );
}

/**
 * Function calendarDatesIn
 *
 * @description
 * Writes the full date of each calendar cell in the page's locale, such as "Tuesday, November 10".
 *
 * @param {string} locale - The locale of the page.
 * @returns {ReadonlyMap<string, string>} The date of each cell, keyed by its ISO date.
 */
function calendarDatesIn(locale: string): ReadonlyMap<string, string> {
  const format: Intl.DateTimeFormat = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
  return new Map<string, string>(
    HOME_VIEWS_CALENDAR_DAYS.map((day: HomeViewsCalendarDay): [string, string] => [
      day.key,
      format.format(new Date(`${day.key}T00:00:00Z`)),
    ]),
  );
}

/**
 * Component HomeViews
 *
 * @description
 * The views section of the home page (`#views`): the same demo sprint shown as a list, a board, a
 * calendar, a Gantt, a workload and a sheet, switched by tabs. The demo is fixed data (November
 * 2026, today Tuesday the 10th), never the real date.
 *
 * The prerendered HTML holds the intro, the tabs, the list view and the closing note. The app frame
 * hydrates on the first interaction (event replay applies that first click or key press). The tabs
 * follow the mockup's tablist pattern: `aria-selected`, one Tab stop on the selected tab (roving
 * `tabindex`), Left and Right arrows select and focus the previous or next tab and wrap; the single
 * `tabpanel` is labelled by the selected tab. The panel content is a picture of the product, except
 * the sheet, which is a `role="table"`. A view switch fades the new view in, unless motion is
 * reduced; no timer runs.
 */
@Component({
  selector: 'cw-home-views',
  imports: [CwAvatar, CwAvatarGroup, CwBadge, CwPriorityIcon, CwStatusIcon, NgIcon],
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
   * Property boardColumns
   *
   * @description
   * Columns of the board view.
   *
   * @type {readonly HomeViewsTaskGroup[]}
   * @readonly
   */
  protected readonly boardColumns: readonly HomeViewsTaskGroup[] = HOME_VIEWS_BOARD_COLUMNS;

  /**
   * Property liftedCard
   *
   * @description
   * Key of the board card drawn as being dragged.
   *
   * @type {string}
   * @readonly
   */
  protected readonly liftedCard: string = HOME_VIEWS_LIFTED_CARD;

  /**
   * Property weekdays
   *
   * @description
   * Headings of the calendar columns.
   *
   * @type {readonly string[]}
   * @readonly
   */
  protected readonly weekdays: readonly string[] = HOME_VIEWS_WEEKDAYS;

  /**
   * Property calendarDays
   *
   * @description
   * Cells of the calendar view.
   *
   * @type {readonly HomeViewsCalendarDay[]}
   * @readonly
   */
  protected readonly calendarDays: readonly HomeViewsCalendarDay[] = HOME_VIEWS_CALENDAR_DAYS;

  /**
   * Property ganttDays
   *
   * @description
   * Columns of the Gantt timeline.
   *
   * @type {readonly HomeViewsGanttDay[]}
   * @readonly
   */
  protected readonly ganttDays: readonly HomeViewsGanttDay[] = HOME_VIEWS_GANTT_DAYS;

  /**
   * Property ganttRows
   *
   * @description
   * Rows of the Gantt.
   *
   * @type {readonly HomeViewsGanttRow[]}
   * @readonly
   */
  protected readonly ganttRows: readonly HomeViewsGanttRow[] = HOME_VIEWS_GANTT_ROWS;

  /**
   * Property ganttSchedules
   *
   * @description
   * The dates of each Gantt row in words, keyed by row: the dates a bar covers or the milestone's
   * day, read by assistive technology beside the task name since the timeline only places them.
   *
   * @type {ReadonlyMap<string, string>}
   * @readonly
   */
  protected readonly ganttSchedules: ReadonlyMap<string, string> = ganttSchedulesIn(
    inject(LOCALE_ID),
  );

  /**
   * Property calendarDates
   *
   * @description
   * The full date of each calendar cell in the page's locale, keyed by cell, read by assistive
   * technology in place of the bare day number, since the grid spans three months.
   *
   * @type {ReadonlyMap<string, string>}
   * @readonly
   */
  protected readonly calendarDates: ReadonlyMap<string, string> = calendarDatesIn(
    inject(LOCALE_ID),
  );

  /**
   * Property injector
   *
   * @description
   * Runs the focus move after a view switch has rendered.
   *
   * @type {Injector}
   * @readonly
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property workloadDays
   *
   * @description
   * Headings of the workload day columns.
   *
   * @type {readonly string[]}
   * @readonly
   */
  protected readonly workloadDays: readonly string[] = HOME_VIEWS_WORKLOAD_DAYS;

  /**
   * Property workloadRows
   *
   * @description
   * Rows of the workload view.
   *
   * @type {readonly HomeViewsWorkloadRow[]}
   * @readonly
   */
  protected readonly workloadRows: readonly HomeViewsWorkloadRow[] = HOME_VIEWS_WORKLOAD_ROWS;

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
   * Property editedRow
   *
   * @description
   * Key of the sheet row whose estimate is drawn as being edited.
   *
   * @type {string}
   * @readonly
   */
  protected readonly editedRow: string = HOME_VIEWS_EDITED_ROW;

  /**
   * Property statusLabels
   *
   * @description
   * Names of the statuses, for the sheet.
   *
   * @type {typeof HOME_VIEWS_STATUS_LABELS}
   * @readonly
   */
  protected readonly statusLabels: typeof HOME_VIEWS_STATUS_LABELS = HOME_VIEWS_STATUS_LABELS;

  /**
   * Property priorityLabels
   *
   * @description
   * Names of the priorities, for the sheet.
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
   * View shown in the panel; the list until the visitor picks another tab.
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

  /**
   * Property selectedTabId
   *
   * @description
   * Element id of the selected tab, which labels the panel.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly selectedTabId: Signal<string> = computed(() => this.tabId(this.selected()));

  /**
   * Property panel
   *
   * @description
   * The tab panel that holds the selected view.
   *
   * @type {Signal<ElementRef<HTMLElement> | undefined>}
   * @readonly
   */
  private readonly panel: Signal<ElementRef<HTMLElement> | undefined> =
    viewChild<ElementRef<HTMLElement>>('panel');

  /**
   * Property tabButtons
   *
   * @description
   * The tab buttons, in order, focused by the arrow keys.
   *
   * @type {Signal<readonly ElementRef<HTMLButtonElement>[]>}
   * @readonly
   */
  private readonly tabButtons: Signal<readonly ElementRef<HTMLButtonElement>[]> = viewChildren<
    string,
    ElementRef<HTMLButtonElement>
  >('tab', { read: ElementRef });
  // #endregion

  // #region Methods
  /**
   * Method tabId
   *
   * @description
   * Element id of a tab.
   *
   * @param {HomeViewKey} key - View of the tab.
   * @returns {string} The id, such as `home-views-tab-list`.
   */
  protected tabId(key: HomeViewKey): string {
    return `home-views-tab-${key}`;
  }

  /**
   * Method select
   *
   * @description
   * Shows a view. When focus was inside the view being replaced, as after a key press or click
   * replayed once the visitor had tabbed into the view, it moves to the new view instead of
   * falling back to the page.
   *
   * @param {HomeViewKey} key - View to show.
   */
  protected select(key: HomeViewKey): void {
    if (key === this.selected()) return;
    const panel: HTMLElement | undefined = this.panel()?.nativeElement;
    const focusInPanel: boolean = panel?.contains(panel.ownerDocument.activeElement) ?? false;
    this.switched.set(true);
    this.selected.set(key);
    if (panel === undefined || !focusInPanel) return;
    afterNextRender(
      () => {
        panel.querySelector<HTMLElement>('[role="region"]')?.focus();
      },
      { injector: this.injector },
    );
  }

  /**
   * Method onTabKeydown
   *
   * @description
   * Moves the selection and the focus to the previous (Left) or next (Right) tab, wrapping at the
   * ends. Each step starts from the selected tab, not from the tab that received the key, so
   * presses replayed together after hydration (all aimed at the prerendered tab) still advance one
   * tab each. Focus follows only while it is still on a tab: a press replayed after the visitor
   * tabbed away changes the view without pulling focus back. Event replay forbids
   * `preventDefault()` (it throws) on a press made before the page booted, so the selection is
   * applied first and that call comes last. Other keys keep their default behavior.
   *
   * @param {KeyboardEvent} event - Key press on a tab.
   */
  protected onTabKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const step: number = event.key === 'ArrowRight' ? 1 : this.tabs.length - 1;
    const current: number = this.tabs.findIndex((tab: HomeViewTab) => tab.key === this.selected());
    const next: number = (current + step) % this.tabs.length;
    const buttons: HTMLButtonElement[] = this.tabButtons().map(
      (button: ElementRef<HTMLButtonElement>) => button.nativeElement,
    );
    const focusInTabs: boolean = buttons.some(
      (button: HTMLButtonElement) => button === button.ownerDocument.activeElement,
    );
    this.select(this.tabs[next].key);
    if (focusInTabs) buttons[next]?.focus();
    try {
      event.preventDefault();
    } catch {
      return;
    }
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
