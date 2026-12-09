import { Component, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PageMetadata } from '@core/seo';
import { webappSignInAddress } from '@core/webapp';
import { PublicFooter } from '@features/legal';

/**
 * Component HomePage
 *
 * @description
 * Gives anonymous visitors a public entry to the application and the help page.
 */
@Component({
  selector: 'cw-home-page',
  imports: [RouterLink, PublicFooter],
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
  protected readonly signInAddress: string = webappSignInAddress(inject(LOCALE_ID));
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
