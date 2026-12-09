import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PageMetadata } from '@core/seo';
import {
  PublicFooter,
  type PublicFooterLabels,
} from '../../components/public-footer/public-footer.component';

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
   * Property footerLabels
   *
   * @description
   * Text of the footer links, in the language of the page.
   *
   * @type {PublicFooterLabels}
   * @readonly
   */
  protected readonly footerLabels: PublicFooterLabels = {
    privacy: 'Confidentialité',
    terms: 'Conditions',
    help: 'Aide',
  };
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
      'Aide — Cadenway',
      'Questions fréquentes sur votre organisation Cadenway.',
      '/help',
    );
  }
  // #endregion
}
