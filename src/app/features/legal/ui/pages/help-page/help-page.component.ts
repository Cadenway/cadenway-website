import { Component, inject } from '@angular/core';

import { PageMetadata } from '@core/seo';
import { ContactForm } from '../../components/contact-form/contact-form.component';
import { HelpFaq } from '../../components/help-faq/help-faq.component';
import { LegalLayout } from '../../components/legal-layout/legal-layout.component';

/**
 * Component HelpPage
 *
 * @description
 * The help page of the `Legal.dc.html` artboard, inside the legal frame: the searchable frequently
 * asked questions, then the form that writes to Cadenway support (`#contact`, which the privacy
 * policy and the Enterprise plan link to). An answer's "Write to support" brings the visitor to the
 * form.
 */
@Component({
  selector: 'cw-help-page',
  imports: [ContactForm, HelpFaq, LegalLayout],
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
      $localize`:@@legal.help.meta-description:Answers about sign-in, security and organizations, and a form to write to Cadenway support.`,
      '/help',
    );
  }
  // #endregion
}
