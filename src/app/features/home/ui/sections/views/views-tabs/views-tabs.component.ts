import {
  Component,
  ElementRef,
  inject,
  input,
  type InputSignal,
  model,
  type ModelSignal,
  type Signal,
  viewChildren,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorChartBarHorizontalBold,
  phosphorCodeBold,
  phosphorUsersThreeBold,
} from '@ng-icons/phosphor-icons/bold';

import { HOME_VIEWS, type HomeView, type HomeViewKey, homeViewLabelId } from '../views.constants';

/**
 * Constant REPLAY_PHASE
 *
 * @description
 * `eventPhase` Angular gives an event it replays after hydration. Calling `preventDefault` on such
 * an event throws, since the browser has long finished with it.
 *
 * @type {number}
 */
const REPLAY_PHASE: number = 101;

/**
 * Component HomeViewsTabs
 *
 * @description
 * Tabs of the views section: one per role, with a sentence on how it uses its view. From 760 px
 * they stand in equal columns; a phone stacks them and shows the sentence of the selected one only.
 *
 * They follow the tabs pattern with automatic activation: one stop in the tab order, the arrow keys
 * in both directions (the tabs are stacked on a phone), Home and End. The name of a tab is its
 * role, and its sentence is its description, also while it is hidden.
 */
@Component({
  selector: 'cw-home-views-tabs',
  imports: [NgIcon],
  providers: [
    provideIcons({ phosphorChartBarHorizontalBold, phosphorCodeBold, phosphorUsersThreeBold }),
  ],
  host: { class: 'block' },
  templateUrl: './views-tabs.component.html',
})
export class HomeViewsTabs {
  // #region Properties
  /**
   * Property panelId
   *
   * @description
   * Id of the panel the tabs control.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly panelId: InputSignal<string> = input.required<string>();

  /**
   * Property selected
   *
   * @description
   * View of the selected tab.
   *
   * @type {ModelSignal<HomeViewKey>}
   * @readonly
   */
  public readonly selected: ModelSignal<HomeViewKey> = model.required<HomeViewKey>();

  /**
   * Property views
   *
   * @description
   * The roles, one per tab.
   *
   * @type {readonly HomeView[]}
   * @readonly
   */
  protected readonly views: readonly HomeView[] = HOME_VIEWS;

  /**
   * Property labelId
   *
   * @description
   * Id of a role's name.
   *
   * @type {(key: HomeViewKey) => string}
   * @readonly
   */
  protected readonly labelId: (key: HomeViewKey) => string = homeViewLabelId;

  /**
   * Property host
   *
   * @description
   * Element of the tabs, whose document tells where the focus is.
   *
   * @type {ElementRef<HTMLElement>}
   * @readonly
   */
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Property tabs
   *
   * @description
   * The tab buttons, in order.
   *
   * @type {Signal<readonly ElementRef<HTMLButtonElement>[]>}
   * @readonly
   */
  private readonly tabs: Signal<readonly ElementRef<HTMLButtonElement>[]> =
    viewChildren<ElementRef<HTMLButtonElement>>('tab');
  // #endregion

  // #region Methods
  /**
   * Method move
   *
   * @description
   * Selects the tab a key points to and moves the focus to it. A key pressed before the page
   * hydrated is replayed later: the focus then stays where the visitor has moved it since, and the
   * browser's own action, already done, can no longer be prevented.
   *
   * @param {KeyboardEvent} event - The key pressed on a tab.
   */
  protected move(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const count: number = this.views.length;
    const current: number = this.views.findIndex((view: HomeView) => view.key === this.selected());
    const targets: Partial<Record<string, number>> = {
      ArrowRight: (current + 1) % count,
      ArrowDown: (current + 1) % count,
      ArrowLeft: (current - 1 + count) % count,
      ArrowUp: (current - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    const target: number | undefined = targets[event.key];
    if (target === undefined) return;
    if (event.eventPhase !== REPLAY_PHASE) event.preventDefault();
    this.selected.set(this.views[target].key);
    const host: HTMLElement = this.host.nativeElement;
    if (host.contains(host.ownerDocument.activeElement)) {
      this.tabs()[target]?.nativeElement.focus();
    }
  }
  // #endregion
}
