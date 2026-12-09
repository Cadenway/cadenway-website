import { Component, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PageMetadata } from '@core/seo';
import { webappSignInAddress } from '@core/webapp';
import { PublicFooter } from '../../components/public-footer/public-footer.component';

/**
 * Component HelpPage
 *
 * @description
 * Makes organization support guidance available without an application session.
 */
@Component({
  selector: 'cw-help-page',
  imports: [RouterLink, PublicFooter],
  templateUrl: './help-page.component.html',
})
export class HelpPage {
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
   * Sets the help metadata for prerender and browser navigation.
   *
   * @constructor
   */
  public constructor() {
    inject(PageMetadata).apply(
      $localize`:@@legal.help.meta-title:Help — Cadenway`,
      $localize`:@@legal.help.meta-description:Frequently asked questions about your Cadenway organization.`,
      '/help',
    );
  }
  // #endregion
}
