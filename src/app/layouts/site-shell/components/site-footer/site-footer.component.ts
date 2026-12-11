import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, type Signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwLogo } from '@cadenway/ui/components/logo';

import { DEFAULT_SITE_LOCALE, localeCookie, PageMetadata, SITE_LOCALES } from '@core/seo';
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
 * at `/terms`. The bottom line carries the copyright and a
 * language link to the same page in the other locale. The language link names the other language in that language,
 * taken from the platform (`Intl.DisplayNames`), so no catalog carries it (`lang` and `hreflang`
 * carry its code), and is a plain link, since each locale is a separate build. Following it remembers
 * the choice in the `cw_locale` cookie, which the bare root address reads.
 */
@Component({
  selector: 'cw-site-footer',
  imports: [RouterLink, CwLogo],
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
   * Property document
   *
   * @description
   * Document of the page, whose cookie remembers the language choice.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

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
   * Method rememberLocale
   *
   * @description
   * Remembers the other locale as the visitor's choice, before the link opens it.
   */
  protected rememberLocale(): void {
    this.document.cookie = localeCookie(this.otherLocale, this.document.location.protocol);
  }
  // #endregion
}
