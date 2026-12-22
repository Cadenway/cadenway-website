import { Component, inject, LOCALE_ID } from '@angular/core';

import { HOME_NEWS, type HomeNewsEntry } from './news.constants';

/**
 * Component HomeNews
 *
 * @description
 * The latest changes of the product (`#news`, labelled by its `h2`): four short entries, each with
 * the month it shipped, or "Soon" for the one that is only announced. The section holds no behavior
 * and never hydrates (`@defer (hydrate never)`).
 */
@Component({
  selector: 'cw-home-news',
  templateUrl: './news.component.html',
})
export class HomeNews {
  // #region Properties
  /**
   * Property localeId
   *
   * @description
   * Locale of the build.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property entries
   *
   * @description
   * The entries, in page order.
   *
   * @type {readonly HomeNewsEntry[]}
   * @readonly
   */
  protected readonly entries: readonly HomeNewsEntry[] = HOME_NEWS;
  // #endregion

  // #region Methods
  /**
   * Method monthLabel
   *
   * @description
   * Writes a month out in the language of the page, such as "December 2026".
   *
   * @param {string} month - Month as `YYYY-MM`.
   * @returns {string} The month and its year.
   */
  protected monthLabel(month: string): string {
    return new Intl.DateTimeFormat(this.localeId, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${month}-01T00:00:00Z`));
  }
  // #endregion
}
