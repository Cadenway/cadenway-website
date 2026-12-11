import { Component } from '@angular/core';
import { CwKbd, CwKbdGroup } from '@cadenway/ui/components/kbd';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorChartBarHorizontalBold,
  phosphorListBulletsBold,
  phosphorMagnifyingGlassBold,
  phosphorPlusBold,
  phosphorUsersThreeBold,
} from '@ng-icons/phosphor-icons/bold';

import {
  KEY_NAMES,
  KEYBOARD_SHORTCUTS,
  PALETTE_GROUPS,
  type KeyboardShortcut,
  type PaletteGroup,
} from './keyboard.constants';

/**
 * Component HomeKeyboard
 *
 * @description
 * The keyboard section of the home page (`#keyboard`): the intro, a static command palette showing
 * the results of the query “spr”, and the list of the main shortcuts with their key caps (mockup
 * `Vitrine.dc.html`, "Clavier").
 *
 * The palette is a picture of the web application: it is `aria-hidden` and `inert`, so neither
 * assistive technologies nor the keyboard reach it; its caret blinks only where motion is allowed.
 * Key names written in full (Shift, Esc, Enter) are translated. Nothing here has behavior, so the
 * whole section is prerendered and never hydrates.
 */
@Component({
  selector: 'cw-home-keyboard',
  imports: [CwKbd, CwKbdGroup, NgIcon],
  providers: [
    provideIcons({
      phosphorChartBarHorizontalBold,
      phosphorListBulletsBold,
      phosphorMagnifyingGlassBold,
      phosphorPlusBold,
      phosphorUsersThreeBold,
    }),
  ],
  templateUrl: './keyboard.component.html',
})
export class HomeKeyboard {
  // #region Properties
  /**
   * Property keyNames
   *
   * @description
   * Translated names of the keys written in full.
   *
   * @type {Readonly<Record<'shift' | 'escape' | 'enter', string>>}
   * @readonly
   */
  protected readonly keyNames: Readonly<Record<'shift' | 'escape' | 'enter', string>> = KEY_NAMES;

  /**
   * Property shortcuts
   *
   * @description
   * The shortcuts of the list, in display order.
   *
   * @type {readonly KeyboardShortcut[]}
   * @readonly
   */
  protected readonly shortcuts: readonly KeyboardShortcut[] = KEYBOARD_SHORTCUTS;

  /**
   * Property paletteGroups
   *
   * @description
   * The result groups of the static palette.
   *
   * @type {readonly PaletteGroup[]}
   * @readonly
   */
  protected readonly paletteGroups: readonly PaletteGroup[] = PALETTE_GROUPS;
  // #endregion
}
