import { Component, computed, signal, type Signal, type WritableSignal } from '@angular/core';

import { HomeAppWindow } from '../../components/app-window/app-window.component';
import { HomeDrawing } from '../../components/drawing/drawing.component';
import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { HomeSprintBoard } from '../../components/sprint-board/sprint-board.component';
import { InView } from '../../directives/in-view/in-view.directive';
import { HomeViewsDashboard } from './views-dashboard/views-dashboard.component';
import { HomeViewsGantt } from './views-gantt/views-gantt.component';
import { HomeViewsTabs } from './views-tabs/views-tabs.component';
import {
  HOME_VIEWS,
  HOME_VIEWS_PANEL_ID,
  type HomeView,
  type HomeViewKey,
  homeViewLabelId,
} from './views.constants';

/**
 * Component HomeViews
 *
 * @description
 * Views section of the home page (`#views`): one window of the application that shows the same
 * sprint on the board, on the Gantt chart or on the team dashboard, and below it one tab per role
 * to switch between them. The tabs come first in the page, so that the panel follows the tab that
 * controls it for the keyboard and for screen readers.
 *
 * The three pictures are prerendered in a `@defer (hydrate never)` block and cost no script: the
 * panel carries the selected view in `data-view`, outside the block, and CSS shows the picture of
 * that view. The tabs stay outside any block, so they answer as soon as the page hydrates. A
 * picture fades in when it is shown. The Gantt chart and the dashboard draw themselves again each
 * time; the board stays laid out, only invisible, under them, since hiding it with `display: none`
 * would start the move of its card over: the card changes column once and stays there.
 *
 * Below 760 px the window is cropped to the part right of the sidebar. The board and the Gantt
 * chart run past it and fade out on the right; the dashboard is laid out for that width.
 */
@Component({
  selector: 'cw-home-views',
  imports: [
    HomeAppWindow,
    HomeDrawing,
    HomeSectionHeading,
    HomeSprintBoard,
    HomeViewsDashboard,
    HomeViewsGantt,
    HomeViewsTabs,
    InView,
  ],
  templateUrl: './views.component.html',
})
export class HomeViews {
  // #region Properties
  /**
   * Property panelId
   *
   * @description
   * Id of the panel, which the tabs name in `aria-controls`.
   *
   * @type {string}
   * @readonly
   */
  protected readonly panelId: string = HOME_VIEWS_PANEL_ID;

  /**
   * Property selected
   *
   * @description
   * View on screen; the board until the visitor picks another role.
   *
   * @type {WritableSignal<HomeViewKey>}
   * @readonly
   */
  protected readonly selected: WritableSignal<HomeViewKey> = signal<HomeViewKey>(HOME_VIEWS[0].key);

  /**
   * Property labelId
   *
   * @description
   * Id of the selected role's name, which labels the panel.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly labelId: Signal<string> = computed(() => homeViewLabelId(this.selected()));

  /**
   * Property picture
   *
   * @description
   * What the picture on screen shows, for assistive technologies.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly picture: Signal<string> = computed(
    () =>
      (HOME_VIEWS.find((view: HomeView) => view.key === this.selected()) ?? HOME_VIEWS[0]).picture,
  );
  // #endregion
}
