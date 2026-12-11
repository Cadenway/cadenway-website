import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorEnvelopeSimpleBold, phosphorHardDrivesBold } from '@ng-icons/phosphor-icons/bold';

import { PageMetadata } from '@core/seo';
import { LEGAL_DOCUMENTS_IN_FORCE } from '../../../constants/legal-documents/legal-documents.constants';
import { LegalLayout } from '../../components/legal-layout/legal-layout.component';

/**
 * Component PrivacyPage
 *
 * @description
 * The privacy policy of the `Legal.dc.html` artboard, inside the legal frame. The facts the
 * publisher has not approved yet (company name, data protection officer, retention periods,
 * hosting provider, processors, transfers, effective date) are bracketed placeholders, shown in a
 * code face so nobody mistakes them for final wording; approved values replace them before launch.
 * The periods it does state (sessions, sign-in codes, reset links) are those of the identity
 * contract (`openapi/public/auth.yaml` of cadenway-api-contracts).
 */
@Component({
  selector: 'cw-privacy-page',
  imports: [LegalLayout, NgIcon, RouterLink],
  providers: [provideIcons({ phosphorEnvelopeSimpleBold, phosphorHardDrivesBold })],
  templateUrl: './privacy-page.component.html',
})
export class PrivacyPage {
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
      $localize`:@@legal.privacy.meta-title:Privacy policy — Cadenway`,
      $localize`:@@legal.privacy.description:How Cadenway processes the data of its users and organizations: data, purposes, retention, hosting and your rights.`,
      '/privacy',
      LEGAL_DOCUMENTS_IN_FORCE,
    );
  }
  // #endregion
}
