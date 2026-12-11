import { Component, inject } from '@angular/core';

import { PageMetadata } from '@core/seo';
import { LegalLayout } from '../../components/legal-layout/legal-layout.component';

/**
 * Component HelpPage
 *
 * @description
 * Makes organization support guidance available without an application session, inside the
 * legal frame.
 */
@Component({
  selector: 'cw-help-page',
  imports: [LegalLayout],
  templateUrl: './help-page.component.html',
})
export class HelpPage {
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
