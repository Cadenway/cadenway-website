import {
  booleanAttribute,
  Component,
  input,
  type InputSignal,
  type InputSignalWithTransform,
} from '@angular/core';
import { CwAlert, CwAlertDescription, CwAlertTitle } from '@cadenway/ui/components/alert';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorFileTextBold,
  phosphorHardDrivesBold,
  phosphorQuestionBold,
  phosphorShieldCheckBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  phosphorFileTextFill,
  phosphorQuestionFill,
  phosphorShieldCheckFill,
} from '@ng-icons/phosphor-icons/fill';

import {
  LEGAL_SECTION_LINKS,
  type LegalSection,
  type LegalSectionLink,
} from './legal-layout.constants';

/**
 * Component LegalLayout
 *
 * @description
 * Frame of the privacy, terms and help pages, after the `Legal.dc.html` artboard of the mockup: a
 * navigation between the three pages, a note on where the data is hosted, and the page's own
 * content beside them. On a phone the links sit in a row above the content and the hosting note is
 * hidden. A `draft` document gets a warning above it. The links are real routes, so each page has its own address, title and `h1`; the link
 * of the page shown carries `aria-current="page"` and the fill weight of its icon.
 */
@Component({
  selector: 'cw-legal-layout',
  imports: [CwAlert, CwAlertDescription, CwAlertTitle, NgIcon, RouterLink],
  providers: [
    provideIcons({
      phosphorFileTextBold,
      phosphorFileTextFill,
      phosphorHardDrivesBold,
      phosphorQuestionBold,
      phosphorQuestionFill,
      phosphorShieldCheckBold,
      phosphorShieldCheckFill,
    }),
  ],
  templateUrl: './legal-layout.component.html',
})
export class LegalLayout {
  // #region Properties
  /**
   * Property current
   *
   * @description
   * The page shown, whose link is marked as current.
   *
   * @type {InputSignal<LegalSection>}
   * @readonly
   */
  public readonly current: InputSignal<LegalSection> = input.required<LegalSection>();

  /**
   * Property draft
   *
   * @description
   * Whether the page is a document not in force yet, announced by a warning above it.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly draft: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property links
   *
   * @description
   * The links of the section navigation, in page order.
   *
   * @type {readonly LegalSectionLink[]}
   * @readonly
   */
  protected readonly links: readonly LegalSectionLink[] = LEGAL_SECTION_LINKS;
  // #endregion
}
