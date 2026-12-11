import {
  afterNextRender,
  Component,
  ElementRef,
  EnvironmentInjector,
  inject,
  LOCALE_ID,
} from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';

import { type ConsentCategory, SiteConsent } from '@core/consent';

import { focusMainIfLost } from '../../utils/main-focus/main-focus.utils';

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
 * Details, which opens the preferences. An answer given with the focus inside the banner removes
 * it, and the focus then goes to the `main` landmark rather than the body.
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

  /**
   * Property host
   *
   * @description
   * The banner's element, which tells whether the focus is inside it.
   *
   * @type {ElementRef<HTMLElement>}
   * @readonly
   */
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Property appInjector
   *
   * @description
   * The application's injector, which outlives the banner, so the focus can move after the render
   * that removes it.
   *
   * @type {EnvironmentInjector}
   * @readonly
   */
  private readonly appInjector: EnvironmentInjector = inject(EnvironmentInjector);
  // #endregion

  // #region Methods
  /**
   * Method answer
   *
   * @description
   * Records Accept all, or Reject all (OK on the information banner). When the focus was inside
   * the banner, the answer removes it, so after that render the focus goes to the `main` landmark
   * instead of falling to the body; a banner that stays (an answer held by a newer version of the
   * site) keeps it.
   *
   * @param {boolean} accept - Whether every category is accepted.
   * @returns {Promise<void>} Settles once the answer is saved.
   */
  protected async answer(accept: boolean): Promise<void> {
    const element: HTMLElement = this.host.nativeElement;
    const held: boolean = element.contains(element.ownerDocument.activeElement);
    await (accept ? this.consent.acceptAll() : this.consent.rejectAll());
    if (!held) return;
    afterNextRender(
      (): void => {
        focusMainIfLost(element.ownerDocument);
      },
      { injector: this.appInjector },
    );
  }
  // #endregion
}
