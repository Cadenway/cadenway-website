import { Component, input, type InputSignal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PublicFooter, type PublicFooterLabels } from '../public-footer/public-footer.component';

/**
 * Component ProvisionalDocument
 *
 * @description
 * Placeholder shown for a legal document whose text is not published yet: the document title, one
 * sentence saying it is being written, and a link to the help page, since no public contact channel exists yet. It
 * holds no legal wording of its own.
 */
@Component({
  selector: 'cw-provisional-document',
  imports: [RouterLink, PublicFooter],
  templateUrl: './provisional-document.component.html',
})
export class ProvisionalDocument {
  // #region Properties
  /**
   * Property title
   *
   * @description
   * Title of the document, shown as the single level-one heading of the page.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly title: InputSignal<string> = input.required<string>();

  /**
   * Property footerLabels
   *
   * @description
   * Text of the footer links, in English like the rest of the placeholder.
   *
   * @type {PublicFooterLabels}
   * @readonly
   */
  protected readonly footerLabels: PublicFooterLabels = {
    privacy: 'Privacy policy',
    terms: 'Terms of use',
    help: 'Help',
  };
  // #endregion
}
