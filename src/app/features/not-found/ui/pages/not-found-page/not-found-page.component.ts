import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwButton } from '@cadenway/ui/components/button';

import { PageMetadata } from '@core/seo';

/**
 * Component NotFoundPage
 *
 * @description
 * Tells a visitor that the address they opened does not exist or has moved, with one `h1`, a link
 * back to the home page (the view's only `default` button) and a secondary link to the help page,
 * both in the language of the build. Search engines must not list it, so its metadata carries a
 * robots `noindex` directive; its canonical path is the prerendered `/404`.
 */
@Component({
  selector: 'cw-not-found-page',
  imports: [CwButton, RouterLink],
  templateUrl: './not-found-page.component.html',
})
export class NotFoundPage {
  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Sets the not-found metadata, marked noindex, for prerender and browser navigation.
   *
   * @constructor
   */
  public constructor() {
    inject(PageMetadata).apply(
      $localize`:@@not-found.page.meta-title:Page not found — Cadenway`,
      $localize`:@@not-found.page.meta-description:This address does not exist on the Cadenway site or has moved.`,
      '/404',
      false,
    );
  }
  // #endregion
}
