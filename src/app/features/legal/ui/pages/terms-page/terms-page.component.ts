import { Component, inject } from '@angular/core';

import { PageMetadata } from '@core/seo';
import { LEGAL_DOCUMENTS_IN_FORCE } from '../../../constants/legal-documents/legal-documents.constants';
import { LegalLayout } from '../../components/legal-layout/legal-layout.component';

/**
 * Component TermsPage
 *
 * @description
 * The terms of use of the `Legal.dc.html` artboard, inside the legal frame. The facts the publisher
 * has not approved yet (company name, software license, availability commitment, announcement
 * channel, notice period, governing law, competent court, effective date) are bracketed
 * placeholders, shown in a code face; approved values replace them before launch. The account rules
 * it states (12 characters at least, 15-minute lockout) are those of the identity contract
 * (`openapi/public/auth.yaml` of cadenway-api-contracts).
 */
@Component({
  selector: 'cw-terms-page',
  imports: [LegalLayout],
  templateUrl: './terms-page.component.html',
})
export class TermsPage {
  // #region Properties
  /**
   * Property inForce
   *
   * @description
   * Whether the document is approved; until then the page says it is a draft and is not indexed.
   *
   * @type {boolean}
   * @readonly
   */
  protected readonly inForce: boolean = LEGAL_DOCUMENTS_IN_FORCE;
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
      $localize`:@@legal.terms.meta-title:Terms of use — Cadenway`,
      $localize`:@@legal.terms.description:The terms of use of the Cadenway service: account, acceptable use, content, availability and governing law.`,
      '/terms',
      LEGAL_DOCUMENTS_IN_FORCE,
    );
  }
  // #endregion
}
