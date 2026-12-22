import { formatNumber } from '@angular/common';
import { Component, inject, LOCALE_ID } from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorArrowRightBold } from '@ng-icons/phosphor-icons/bold';

import { WebappLinks } from '@core/webapp';
import { PLAN_CATALOG } from '../../../constants/plan-catalog/plan-catalog.constants';
import { HomeDesktopCall } from '../../components/desktop-call/desktop-call.component';
import { InView } from '../../directives/in-view/in-view.directive';

/**
 * Component HomeClosing
 *
 * @description
 * The final call of the home page (`#start`, labelled by its `h2`): an invitation to try Cadenway
 * on the next sprint with the free plan's member limit from `PLAN_CATALOG`, then the two calls of
 * the hero, to download the desktop application and to start in the browser.
 *
 * The status icon above the heading goes from In progress to Done once, when a visitor reaches it,
 * and is Done from the start for everyone else. The text and the icons never hydrate (`@defer
 * (hydrate never)`); the calls do, because the first one is named after the visitor's system.
 */
@Component({
  selector: 'cw-home-closing',
  imports: [CwButton, CwStatusIcon, HomeDesktopCall, InView, NgIcon],
  providers: [provideIcons({ phosphorArrowRightBold })],
  templateUrl: './closing.component.html',
})
export class HomeClosing {
  // #region Properties
  /**
   * Property signUpAddress
   *
   * @description
   * Sign-up screen of the web application, in the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly signUpAddress: string = inject(WebappLinks).signUpAddress();

  /**
   * Property freeSeats
   *
   * @description
   * Members the free plan includes, formatted for the locale of the build.
   *
   * @type {string}
   * @readonly
   */
  protected readonly freeSeats: string = formatNumber(
    PLAN_CATALOG.free.limits.seatLimit ?? 0,
    inject(LOCALE_ID),
    '1.0-0',
  );
  // #endregion
}
