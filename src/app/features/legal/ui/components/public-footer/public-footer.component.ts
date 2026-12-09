import { Component, computed, inject, type Signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DEFAULT_SITE_LOCALE, PageMetadata, SITE_LOCALES } from '@core/seo';

/**
 * Component PublicFooter
 *
 * @description
 * Footer of the public site: links to the privacy policy at `/privacy`, the terms of use at
 * `/terms` and the help page at `/help`, the paths the web application links to as well, and a
 * language link to the same page in the other locale. The text follows the language of the build;
 * the language link names the other language in that language, taken from the platform
 * (`Intl.DisplayNames`), so no catalog carries it (`lang` and `hreflang` carry its code) and is a plain link, since each locale is a separate build.
 */
@Component({
  selector: 'cw-public-footer',
  imports: [RouterLink],
  templateUrl: './public-footer.component.html',
})
export class PublicFooter {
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
