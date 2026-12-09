import { Component, input, type InputSignal } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Interface PublicFooterLabels
 *
 * @description
 * The visible text of each footer link, supplied by the page so the footer follows the language of
 * the page that hosts it.
 */
export interface PublicFooterLabels {
  // #region Properties
  /**
   * Property privacy
   *
   * @description
   * Text of the link to the privacy policy.
   *
   * @type {string}
   * @readonly
   */
  readonly privacy: string;

  /**
   * Property terms
   *
   * @description
   * Text of the link to the terms of use.
   *
   * @type {string}
   * @readonly
   */
  readonly terms: string;

  /**
   * Property help
   *
   * @description
   * Text of the link to the help page.
   *
   * @type {string}
   * @readonly
   */
  readonly help: string;
  // #endregion
}

/**
 * Component PublicFooter
 *
 * @description
 * Footer of the public site: links to the privacy policy at `/privacy`, the terms of use at
 * `/terms` and the help page at `/help`, the paths the web application links to as well.
 */
@Component({
  selector: 'cw-public-footer',
  imports: [RouterLink],
  templateUrl: './public-footer.component.html',
})
export class PublicFooter {
  // #region Properties
  /**
   * Property labels
   *
   * @description
   * The text of the three links, in the language of the hosting page.
   *
   * @type {InputSignal<PublicFooterLabels>}
   * @readonly
   */
  public readonly labels: InputSignal<PublicFooterLabels> = input.required<PublicFooterLabels>();
  // #endregion
}
