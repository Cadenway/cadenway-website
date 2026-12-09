import { Component, inject } from '@angular/core';

import { PageMetadata } from '@core/seo';
import { ProvisionalDocument } from '../../components/provisional-document/provisional-document.component';

/**
 * Component TermsPage
 *
 * @description
 * Provisional page for the terms of use until its text is approved; it only says the
 * document is being written.
 */
@Component({
  selector: 'cw-terms-page',
  imports: [ProvisionalDocument],
  template: '<cw-provisional-document title="Terms of use" />',
})
export class TermsPage {
  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Sets the page metadata for prerender and browser navigation.
   *
   * @constructor
   */
  public constructor() {
    inject(PageMetadata).apply(
      'Terms of use — Cadenway',
      'The Cadenway terms of use are being written and will be published before launch.',
      '/terms',
    );
  }
  // #endregion
}
