import { formatNumber } from '@angular/common';
import { Component, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwButton } from '@cadenway/ui/components/button';

import { WebappLinks } from '@core/webapp';
import { PLAN_CATALOG } from '../../../constants/plan-catalog/plan-catalog.constants';

/**
 * Component HomeClosing
 *
 * @description
 * The final call of the home page, labelled by its `h2`: an invitation to try Cadenway on the next
 * sprint with the free plan's member limit from `PLAN_CATALOG`, the call to create a free
 * workspace in the web application, and a link to the comparison table of the pricing section
 * (`#compare`), which sets Cadenway against Linear and ClickUp.
 *
 * The section holds no behavior and never hydrates (`@defer (hydrate never)`): its prerendered
 * links work as plain links, the comparison link scrolling within the page.
 */
@Component({
  selector: 'cw-home-closing',
  imports: [CwButton, RouterLink],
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
