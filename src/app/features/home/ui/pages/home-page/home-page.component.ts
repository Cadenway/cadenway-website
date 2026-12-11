import { Component, inject } from '@angular/core';

import { PageMetadata } from '@core/seo';
import { WebappLinks } from '@core/webapp';
import { HomeKeyboard } from '../../sections/keyboard/keyboard.component';
import { HomeStatuses } from '../../sections/statuses/statuses.component';

import { HomeViews } from '../../sections/views/views.component';

/**
 * Component HomePage
 *
 * @description
 * Gives anonymous visitors a public entry to the application; the site shell around it carries the
 * navigation.
 */
@Component({
  selector: 'cw-home-page',
  imports: [HomeViews, HomeStatuses, HomeKeyboard],
  templateUrl: './home-page.component.html',
})
export class HomePage {
  // #region Properties
  /**
   * Property signInAddress
   *
   * @description
   * Sign-in screen of the web application, in the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly signInAddress: string = inject(WebappLinks).signInAddress();
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Sets the home metadata for prerender and browser navigation.
   *
   * @constructor
   */
  public constructor() {
    inject(PageMetadata).apply(
      $localize`:@@home.meta-title:Cadenway — project management for teams`,
      $localize`:@@home.meta-description:Your projects move forward. So does your team.`,
      '/',
    );
  }
  // #endregion
}
