import { Component, inject } from '@angular/core';

import { PageMetadata } from '@core/seo';
import { ProvisionalDocument } from '../../components/provisional-document/provisional-document.component';

/**
 * Component PrivacyPage
 *
 * @description
 * Provisional page for the privacy policy until its text is approved; it only says the
 * document is being written.
 */
@Component({
  selector: 'cw-privacy-page',
  imports: [ProvisionalDocument],
  template: '<cw-provisional-document [title]="title" />',
})
export class PrivacyPage {
  // #region Properties
  /**
   * Property title
   *
   * @description
   * Title of the document in the language of the build.
   *
   * @type {string}
   * @readonly
   */
  protected readonly title: string = $localize`:@@legal.privacy.title:Privacy policy`;
  // #endregion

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
      `${this.title} — Cadenway`,
      $localize`:@@legal.privacy.description:The Cadenway privacy policy is being written and will be published before launch.`,
      '/privacy',
    );
  }
  // #endregion
}
