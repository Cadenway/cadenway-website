import { Component, computed, inject, type Signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwLogo } from '@cadenway/ui/components/logo';

import { DEFAULT_SITE_LOCALE, PageMetadata, SITE_LOCALES } from '@core/seo';
import { WebappLinks } from '@core/webapp';
import {
  SITE_SECTIONS,
  type SiteSection,
} from '../../constants/site-sections/site-sections.constants';

/**
 * Component SiteFooter
 *
 * @description
 * Footer of every public page: the logo and tagline, link columns (home sections from
 * `SITE_SECTIONS`, a column hidden while it has none; the help page; the web application's sign-in
 * and sign-up; the privacy policy at `/privacy` and the terms at `/terms`, the paths the web
 * application links to), then the copyright line with the legal links and a language link to the
 * same page in the other locale. The language link names the other language in that language,
 * taken from the platform (`Intl.DisplayNames`), so no catalog carries it (`lang` and `hreflang`
 * carry its code), and is a plain link, since each locale is a separate build.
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
   * Property productSections
   *
   * @description
   * Home sections listed in the Product column.
   *
   * @type {readonly SiteSection[]}
   * @readonly
   */
  protected readonly productSections: readonly SiteSection[] = SITE_SECTIONS.filter(
    (section: SiteSection) => section.footerColumn === 'product',
  );

  /**
   * Property resourceSections
   *
   * @description
   * Home sections listed in the Resources column, before the help page.
   *
   * @type {readonly SiteSection[]}
   * @readonly
   */
  protected readonly resourceSections: readonly SiteSection[] = SITE_SECTIONS.filter(
    (section: SiteSection) => section.footerColumn === 'resources',
  );

  /**
   * Property signInAddress
   *
   * @description
   * Sign-in screen of the web application, in the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly signInAddress: string = inject(WebappLinks).signInAddress();

  /**
   * Property signUpAddress
   *
   * @description
   * Sign-up screen of the web application, in the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly signUpAddress: string = inject(WebappLinks).signUpAddress();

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
}
