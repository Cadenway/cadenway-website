import { Component, inject, LOCALE_ID } from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';

import { type ConsentCategory, SiteConsent } from '@core/consent';

/**
 * Component ConsentBanner
 *
 * @description
 * The cookie banner, a region that sticks to the bottom of the viewport after the footer, so it
 * never hides the end of the page, and neither covers the page with a backdrop nor traps the focus: the visitor may read the site without answering, and nothing
 * non-essential is set meanwhile. The shell shows it while `SiteConsent.bannerVisible()` and
 * loads its code only then.
 *
 * With non-essential categories declared, it names them and offers Accept all, Reject all and
 * Customize as three buttons of the same variant and size, so refusing is as easy as accepting
 * (CNIL); Customize opens the preferences, where no category is on in advance. In a browser that
 * cannot store a grant safely (`SiteConsent.grantsStorable` false, no Web Locks API), Accept all
 * is left out, since it could not grant anything, and a short note says why. With none declared
 * (the `always` display policy only), it is an information banner: what the site stores, OK, and
 * Details, which opens the preferences.
 */
@Component({
  selector: 'cw-consent-banner',
  imports: [CwButton],
  host: { class: 'contents' },
  templateUrl: './consent-banner.component.html',
})
export class ConsentBanner {
  // #region Properties
  /**
   * Property consent
   *
   * @description
   * The consent the banner records.
   *
   * @type {SiteConsent}
   * @readonly
   */
  protected readonly consent: SiteConsent = inject(SiteConsent);

  /**
   * Property categories
   *
   * @description
   * Names of the declared non-essential categories, as a list in the page's language
   * (`Audience measurement and videos`), empty when none is declared.
   *
   * @type {string}
   * @readonly
   */
  protected readonly categories: string = new Intl.ListFormat(inject(LOCALE_ID), {
    type: 'conjunction',
  }).format(this.consent.categories.map((category: ConsentCategory) => category.label));
  // #endregion
}
