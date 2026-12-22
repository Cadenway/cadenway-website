import { Component, computed, input, type InputSignal, type Signal } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwKbd } from '@cadenway/ui/components/kbd';
import { CwLogo } from '@cadenway/ui/components/logo';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArchiveBold,
  phosphorBugBold,
  phosphorCaretDownBold,
  phosphorCaretRightBold,
  phosphorCaretUpDownBold,
  phosphorChartBarBold,
  phosphorCheckSquareBold,
  phosphorFileTextBold,
  phosphorFlagBold,
  phosphorHouseBold,
  phosphorKeyboardBold,
  phosphorListBulletsBold,
  phosphorLockSimpleBold,
  phosphorMagnifyingGlassBold,
  phosphorMoonBold,
  phosphorPlusBold,
  phosphorSidebarSimpleBold,
  phosphorSquaresFourBold,
  phosphorTargetBold,
  phosphorTrashBold,
  phosphorTrayBold,
  phosphorUsersThreeBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  phosphorChartBarFill,
  phosphorGearFill,
  phosphorLightningFill,
  phosphorMegaphoneFill,
  phosphorPaintBrushFill,
  phosphorRocketFill,
  phosphorSquaresFourFill,
} from '@ng-icons/phosphor-icons/fill';

import { SAMPLE_PEOPLE } from '../../../constants/sample-workspace/sample-workspace.constants';
import {
  APP_WINDOW_DASHBOARD_RAIL,
  APP_WINDOW_FAVORITES,
  APP_WINDOW_FOOTER,
  APP_WINDOW_LISTS,
  APP_WINDOW_RAIL,
  APP_WINDOW_SPACES,
  type AppWindowRow,
  SAMPLE_SPRINT,
} from './app-window.constants';

/**
 * Component HomeAppWindow
 *
 * @description
 * The application's window, drawn at its real size: the rail, the sidebar of the Atelier Nord
 * workspace, and the projected page beside them. It goes inside a `cw-home-drawing`, which scales
 * it, and holds no behavior.
 */
@Component({
  selector: 'cw-home-app-window',
  imports: [CwAvatar, CwKbd, CwLogo, NgIcon],
  providers: [
    provideIcons({
      phosphorArchiveBold,
      phosphorBugBold,
      phosphorCaretDownBold,
      phosphorCaretRightBold,
      phosphorCaretUpDownBold,
      phosphorChartBarBold,
      phosphorChartBarFill,
      phosphorCheckSquareBold,
      phosphorFileTextBold,
      phosphorFlagBold,
      phosphorGearFill,
      phosphorHouseBold,
      phosphorKeyboardBold,
      phosphorLightningFill,
      phosphorListBulletsBold,
      phosphorLockSimpleBold,
      phosphorMagnifyingGlassBold,
      phosphorMegaphoneFill,
      phosphorMoonBold,
      phosphorPaintBrushFill,
      phosphorPlusBold,
      phosphorRocketFill,
      phosphorSidebarSimpleBold,
      phosphorSquaresFourBold,
      phosphorSquaresFourFill,
      phosphorTargetBold,
      phosphorTrashBold,
      phosphorTrayBold,
      phosphorUsersThreeBold,
    }),
  ],
  host: {
    class:
      'flex size-full overflow-hidden bg-canvas text-left text-sm text-foreground [--background:var(--canvas)] [--muted:color-mix(in_oklab,var(--ink)_4%,transparent)]',
  },
  templateUrl: './app-window.component.html',
})
export class HomeAppWindow {
  // #region Properties
  /**
   * Property current
   *
   * @description
   * Area on screen: a list of a space, or the team dashboard.
   *
   * @type {InputSignal<'space' | 'dashboard'>}
   * @readonly
   */
  public readonly current: InputSignal<'space' | 'dashboard'> = input<'space' | 'dashboard'>(
    'space',
  );

  /**
   * Property rail
   *
   * @description
   * Icons of the rail, with the current area's filled.
   *
   * @type {Signal<readonly string[]>}
   * @readonly
   */
  protected readonly rail: Signal<readonly string[]> = computed(() =>
    this.current() === 'space' ? APP_WINDOW_RAIL : APP_WINDOW_DASHBOARD_RAIL,
  );

  /**
   * Property favorites
   *
   * @description
   * Favorite lists.
   *
   * @type {readonly AppWindowRow[]}
   * @readonly
   */
  protected readonly favorites: readonly AppWindowRow[] = APP_WINDOW_FAVORITES;

  /**
   * Property lists
   *
   * @description
   * Lists of the open space.
   *
   * @type {readonly AppWindowRow[]}
   * @readonly
   */
  protected readonly lists: readonly AppWindowRow[] = APP_WINDOW_LISTS;

  /**
   * Property spaces
   *
   * @description
   * Closed spaces.
   *
   * @type {readonly AppWindowRow[]}
   * @readonly
   */
  protected readonly spaces: readonly AppWindowRow[] = APP_WINDOW_SPACES;

  /**
   * Property footer
   *
   * @description
   * Links at the foot of the sidebar.
   *
   * @type {readonly AppWindowRow[]}
   * @readonly
   */
  protected readonly footer: readonly AppWindowRow[] = APP_WINDOW_FOOTER;

  /**
   * Property sprint
   *
   * @description
   * Name of the sprint whose progress the sidebar shows.
   *
   * @type {string}
   * @readonly
   */
  protected readonly sprint: string = SAMPLE_SPRINT;

  /**
   * Property person
   *
   * @description
   * Signed-in person of the sample workspace.
   *
   * @type {string}
   * @readonly
   */
  protected readonly person: string = SAMPLE_PEOPLE.camille;
  // #endregion
}
