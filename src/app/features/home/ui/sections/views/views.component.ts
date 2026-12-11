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
  type WritableSignal,
} from '@angular/core';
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

import { LazyBrickStyles } from '@core/browser';

import { HomeViewsBoard } from './views-board/views-board.component';
import { HomeViewsCalendar } from './views-calendar/views-calendar.component';
import { HomeViewsError } from './views-error/views-error.component';
import { HomeViewsGantt } from './views-gantt/views-gantt.component';
import { HomeViewsLoading } from './views-loading/views-loading.component';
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
 * Type HomeViewsBrickStyles
 *
 * @description
 * Where the stylesheet of the heavy view bricks stands for the demo: not loaded yet, ready to
 * draw, or given up on by the demo's last attempt.
 *
 * @type {'loading' | 'ready' | 'failed'}
 */
type HomeViewsBrickStyles = 'loading' | 'ready' | 'failed';

/**
 * Constant HEAVY_VIEWS
 *
 * @description
 * The views drawn by bricks whose styles are in that stylesheet.
 *
 * @type {ReadonlySet<HomeViewKey>}
 */
const HEAVY_VIEWS: ReadonlySet<HomeViewKey> = new Set<HomeViewKey>([
  'board',
  'calendar',
  'gantt',
  'workload',
]);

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
 * native `cwTable`. Those four bricks draw with a stylesheet of their own, `views-bricks.css`,
 * kept out of the initial one and loaded by the site's single loader, `LazyBrickStyles`: the first
 * heavy tab opened asks for it, and its view waits for it. A view whose chunk or stylesheet takes
 * over 300 ms shows a skeleton. One whose chunk fails, or whose stylesheet fails or exceeds the
 * loader's deadline, shows an error with a button that reloads the page; opening a heavy tab
 * again asks for the stylesheet again, and a load that succeeds for anyone (such as a settings
 * panel's retry) draws the view at once. A view switch fades the new view in, unless motion is
 * reduced; no timer runs.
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
    HomeViewsError,
    HomeViewsGantt,
    HomeViewsLoading,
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

  /**
   * Property host
   *
   * @description
   * The section's element, where the panel to focus is looked up.
   *
   * @type {ElementRef<HTMLElement>}
   * @readonly
   */
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Property injector
   *
   * @description
   * Injector that schedules the focus move after the incoming view renders.
   *
   * @type {Injector}
   * @readonly
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property lazyBrickStyles
   *
   * @description
   * The site's loader of the views bricks' stylesheet, shared with the shell's panels.
   *
   * @type {LazyBrickStyles}
   * @readonly
   */
  private readonly lazyBrickStyles: LazyBrickStyles = inject(LazyBrickStyles);

  /**
   * Property stylesFailed
   *
   * @description
   * Whether the demo's last request for the views bricks' stylesheet failed or timed out. The next
   * heavy tab opened clears it and asks again.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly stylesFailed: WritableSignal<boolean> = signal(false);

  /**
   * Property brickStyles
   *
   * @description
   * Where the views bricks' stylesheet stands. Board, Calendar, Gantt and Workload are drawn only
   * once it is ready, whoever loaded it, so no brick paints unstyled; while the demo's last
   * request has failed and no other succeeded, the panel shows the error state.
   *
   * @type {Signal<HomeViewsBrickStyles>}
   * @readonly
   */
  protected readonly brickStyles: Signal<HomeViewsBrickStyles> = computed(
    (): HomeViewsBrickStyles => {
      if (this.lazyBrickStyles.ready()) return 'ready';
      return this.stylesFailed() ? 'failed' : 'loading';
    },
  );

  /**
   * Property focusInPanel
   *
   * @description
   * Whether the key the tabs are handling was pressed on a tab the visitor has since left for the
   * panel shown: a key pressed before the section hydrated and replayed after the visitor tabbed
   * into the view. The view it switches to then takes the focus back from the tabs; a visitor who
   * left for anywhere else gets the focus back there (see `noteKey`).
   *
   * @type {boolean}
   */
  private focusInPanel: boolean = false;
  // #endregion

  // #region Methods
  /**
   * Method select
   *
   * @description
   * Shows the view of the tab the brick activated; a value that names no view is ignored. When
   * the switch comes from a replayed key and the visitor was already in the outgoing view, the
   * incoming view gets the focus the tabs took, so the visitor stays in the demo.
   *
   * @param {string} value - Value of the activated tab, a view key.
   */
  protected select(value: string): void {
    const focusInPanel: boolean = this.focusInPanel;
    this.focusInPanel = false;
    const tab: HomeViewTab | undefined = this.tabs.find(
      (candidate: HomeViewTab): boolean => candidate.key === value,
    );
    if (tab === undefined || tab.key === this.selected()) return;
    if (HEAVY_VIEWS.has(tab.key)) this.loadBrickStyles();
    this.switched.set(true);
    this.selected.set(tab.key);
    if (focusInPanel) {
      afterNextRender(
        (): void =>
          this.host.nativeElement
            .querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')
            ?.focus({ preventScroll: true }),
        { injector: this.injector },
      );
    }
  }

  /**
   * Method loadBrickStyles
   *
   * @description
   * Asks `LazyBrickStyles` for the views bricks' stylesheet when a heavy view opens and it is not
   * loaded yet, sharing a request in flight, and notes a failure or a timeout. Opening a heavy view
   * after a failure asks again. The prerendered page and the list view never ask for it.
   */
  private loadBrickStyles(): void {
    if (this.lazyBrickStyles.ready()) return;
    this.stylesFailed.set(false);
    void this.lazyBrickStyles.load().then((styled: boolean): void => {
      if (!styled) this.stylesFailed.set(true);
    });
  }

  /**
   * Method noteKey
   *
   * @description
   * Notes, before the tabs handle a key pressed on a tab, where the focus has gone since: off the
   * tabs only for a key pressed before the section hydrated and replayed after the visitor moved
   * on (an earlier replayed key may have moved it to another tab, which is no departure).
   * The tabs then move the focus to a tab, so it goes back where the visitor left it: into the
   * view shown when they had tabbed into the outgoing one (see `select`), otherwise to the element
   * they focused, inside the section or out of it. The note lasts until the tabs have handled
   * that key.
   */
  protected noteKey(): void {
    const section: HTMLElement = this.host.nativeElement;
    const document: Document = section.ownerDocument;
    const left: Element | null = document.activeElement;
    const onTab: boolean = left?.getAttribute('role') === 'tab' && section.contains(left);
    if (left === null || onTab) {
      this.focusInPanel = false;
      return;
    }
    const inPanel: boolean = left.closest('[role="tabpanel"]') !== null && section.contains(left);
    this.focusInPanel = inPanel;
    setTimeout((): void => {
      this.focusInPanel = false;
      const taken: Element | null = document.activeElement;
      if (inPanel || !(taken instanceof HTMLElement) || taken.getAttribute('role') !== 'tab')
        return;
      if (!section.contains(taken)) return;
      if (left instanceof HTMLElement && left !== document.body && left.isConnected) {
        left.focus({ preventScroll: true });
      } else {
        taken.blur();
      }
    });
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
