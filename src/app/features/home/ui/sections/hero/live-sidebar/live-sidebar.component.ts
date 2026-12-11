import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorChatsCircleBold,
  phosphorCheckSquareBold,
  phosphorFileTextBold,
  phosphorHouseBold,
  phosphorListBulletsBold,
  phosphorMegaphoneBold,
  phosphorRocketBold,
  phosphorTrayBold,
} from '@ng-icons/phosphor-icons/bold';

import {
  LIVE_SHORTCUTS,
  LIVE_SPACES,
  type LiveNavItem,
} from '../live-window/live-window.constants';

/**
 * Component HomeLiveSidebar
 *
 * @description
 * Decorative sidebar of the hero's app window (`aria-hidden`): the Atelier Nord workspace, the
 * personal shortcuts and the spaces, with sprint 14 current. Shown from 760 px wide; it holds no
 * behavior.
 */
@Component({
  selector: 'cw-home-live-sidebar',
  imports: [NgIcon],
  providers: [
    provideIcons({
      phosphorChatsCircleBold,
      phosphorCheckSquareBold,
      phosphorFileTextBold,
      phosphorHouseBold,
      phosphorListBulletsBold,
      phosphorMegaphoneBold,
      phosphorRocketBold,
      phosphorTrayBold,
    }),
  ],
  host: {
    class: 'hidden flex-col gap-px border-r border-line bg-canvas p-2.5 min-[760px]:flex',
    'aria-hidden': 'true',
  },
  templateUrl: './live-sidebar.component.html',
})
export class HomeLiveSidebar {
  // #region Properties
  /**
   * Property shortcuts
   *
   * @description
   * Personal entries at the top of the sidebar.
   *
   * @type {readonly LiveNavItem[]}
   * @readonly
   */
  protected readonly shortcuts: readonly LiveNavItem[] = LIVE_SHORTCUTS;

  /**
   * Property spaces
   *
   * @description
   * Spaces and lists of the sidebar.
   *
   * @type {readonly LiveNavItem[]}
   * @readonly
   */
  protected readonly spaces: readonly LiveNavItem[] = LIVE_SPACES;
  // #endregion
}
