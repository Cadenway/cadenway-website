import { Component, computed, inject, type Signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwLogo } from '@cadenway/ui/components/logo';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { flagFr, flagGb } from '@ng-icons/flag-icons';

import { BrowserEnvironment } from '@core/browser';
import { SiteConsent } from '@core/consent';
import { DEFAULT_SITE_LOCALE, PageMetadata, SITE_LOCALES } from '@core/seo';
import {
  SITE_FOOTER_LINKS,
  type SiteFooterLink,
} from '../../constants/site-sections/site-sections.constants';

/**
 * Component SiteFooter
 *
 * @description
 * Footer of every public page: the logo back to the home page, then three link columns: Product
 * and Resources list home anchors from `SITE_FOOTER_LINKS` (Product is hidden while it has none),
 * Resources ends with the help page, and Legal holds the privacy policy at `/privacy` and the terms
 * at `/terms`, then the Cookies link. The Cookies link opens the cookie preferences
 * (`SiteConsent.openPreferences()`) in place; without scripts, or opened in a new tab, it leads to
 * the cookies section of the privacy policy. The bottom line carries the copyright and a
 * language link to the same page in the other locale. The language link names the other language in that language,
 * taken from the platform (`Intl.DisplayNames`), so no catalog carries it (`lang` and `hreflang`
 * carry its code), after the language's flag drawn as the web application draws it (`flagFr`
 * and `flagGb` of `@ng-icons/flag-icons`, the set and version `@cadenway/icons` registers, provided
 * here alone so the rest of that set stays out of the bundle; hidden from assistive technologies), and is a plain link, since each locale is a separate build. The static server
 * remembers the locale of every page it serves in the `cw_locale` cookie, which the bare root reads,
 * so the choice holds without JavaScript.
 */
@Component({
  selector: 'cw-site-footer',
  imports: [RouterLink, CwLogo, NgIcon],
  providers: [provideIcons({ flagFr, flagGb })],
  templateUrl: './site-footer.component.html',
})
export class SiteFooter {
  // #region Properties
  /**
   * Property metadata
   *
   * @description
   * Knows the locale of this build and the page currently shown.
   *
   * @type {PageMetadata}
   * @readonly
   */
  private readonly metadata: PageMetadata = inject(PageMetadata);

  /**
   * Property productLinks
   *
   * @description
   * Home anchors listed in the Product column.
   *
   * @type {readonly SiteFooterLink[]}
   * @readonly
   */
  protected readonly productLinks: readonly SiteFooterLink[] = SITE_FOOTER_LINKS.filter(
    (link: SiteFooterLink) => link.column === 'product',
  );

  /**
   * Property resourceLinks
   *
   * @description
   * Home anchors listed in the Resources column, before the help page.
   *
   * @type {readonly SiteFooterLink[]}
   * @readonly
   */
  protected readonly resourceLinks: readonly SiteFooterLink[] = SITE_FOOTER_LINKS.filter(
    (link: SiteFooterLink) => link.column === 'resources',
  );

  /**
   * Property linkClass
   *
   * @description
   * Classes shared by the footer links: body text that turns to the primary color on hover, with a
   * visible focus ring.
   *
   * @type {string}
   * @readonly
   */
  protected readonly linkClass: string =
    'rounded-sm transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

  /**
   * Property year
   *
   * @description
   * Year of the copyright line, the year the page was rendered.
   *
   * @type {number}
   * @readonly
   */
  protected readonly year: number = new Date().getFullYear();

  /**
   * Property otherLocale
   *
   * @description
   * The locale the language link leads to: the site's other locale.
   *
   * @type {string}
   * @readonly
   */
  protected readonly otherLocale: string =
    SITE_LOCALES.find((locale: string): boolean => locale !== this.metadata.locale) ??
    DEFAULT_SITE_LOCALE;

  /**
   * Property otherLanguage
   *
   * @description
   * Name of the other language in its own language, capitalized: `Français` in English, `English` in
   * French.
   *
   * @type {string}
   * @readonly
   */
  protected readonly otherLanguage: string = (() => {
    const name: string =
      new Intl.DisplayNames([this.otherLocale], { type: 'language' }).of(this.otherLocale) ??
      this.otherLocale;
    return name.charAt(0).toLocaleUpperCase(this.otherLocale) + name.slice(1);
  })();

  /**
   * Property otherFlag
   *
   * @description
   * Flag icon of the other language, as the web application's language choices show it: the
   * French flag for French, the British flag for English.
   *
   * @type {string}
   * @readonly
   */
  protected readonly otherFlag: string = this.otherLocale === 'fr' ? 'flagFr' : 'flagGb';

  /**
   * Property cookiesHref
   *
   * @description
   * Address of the privacy policy's cookies section in this build's locale, followed when the
   * cookie preferences cannot open in place.
   *
   * @type {string}
   * @readonly
   */
  protected readonly cookiesHref: string = `${this.metadata.pathIn(this.metadata.locale, '/privacy')}#privacy-cookies`;

  /**
   * Property consent
   *
   * @description
   * Opens the cookie preferences.
   *
   * @type {SiteConsent}
   * @readonly
   */
  protected readonly consent: SiteConsent = inject(SiteConsent);

  /**
   * Property browser
   *
   * @description
   * Gate to the browser, which follows the Cookies link when the preferences cannot open.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property otherLocaleHref
   *
   * @description
   * Path of the page currently shown in the other locale, so the visitor stays on the equivalent
   * page.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly otherLocaleHref: Signal<string> = computed(() =>
    this.metadata.pathIn(this.otherLocale, this.metadata.path()),
  );
  // #endregion

  // #region Methods
  /**
   * Method openCookies
   *
   * @description
   * Opens the cookie preferences instead of following the Cookies link. A click with a modifier
   * key or another button keeps the link's own behavior (a new tab on the privacy policy). Every
   * other click tries again, even after an earlier failure; a click while an opening is under way
   * does nothing more. When this click's opening fails (`SiteConsent.preferencesOpening.failed()`),
   * the page goes to the link's address, the cookies section of the privacy policy; an opening
   * cancelled by a route change goes nowhere.
   *
   * @param {MouseEvent} event - The click on the link.
   * @returns {Promise<void>} Settles once the preferences opened or the fallback was taken.
   */
  protected async openCookies(event: MouseEvent): Promise<void> {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    if (this.consent.preferencesOpening.busy()) return;
    if (await this.consent.openPreferences()) return;
    if (this.consent.preferencesOpening.failed()) this.browser.assign(this.cookiesHref);
  }
  // #endregion
}
