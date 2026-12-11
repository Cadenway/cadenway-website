import {
  DOCUMENT,
  inject,
  LOCALE_ID,
  Service,
  signal,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import {
  DEFAULT_SITE_LOCALE,
  SITE_LOCALES,
  SITE_ORIGIN,
} from '../../constants/site-locales/site-locales.constants';

/**
 * Service PageMetadata
 *
 * @description
 * Maintains the same metadata on initial prerender and on subsequent browser navigation: title,
 * description, sharing tags, the canonical address of the page in the current locale, its
 * `hreflang` alternates in every locale and, for a page search engines must not list, a robots
 * `noindex` directive.
 */
@Service()
export class PageMetadata {
  // #region Properties
  /**
   * Property document
   *
   * @description
   * The browser or prerender document whose head carries the canonical and alternate links.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property title
   *
   * @description
   * Updates the title in both rendering environments.
   *
   * @type {Title}
   * @readonly
   */
  private readonly title: Title = inject(Title);

  /**
   * Property meta
   *
   * @description
   * Updates the existing descriptive and sharing metadata on navigation.
   *
   * @type {Meta}
   * @readonly
   */
  private readonly meta: Meta = inject(Meta);

  /**
   * Property locale
   *
   * @description
   * Language of this build: the language subtag of the build's locale id, or the source locale when
   * the id names a language the site is not built in (unit tests run with `en-US`).
   *
   * @type {string}
   * @readonly
   */
  public readonly locale: string = this.languageOf(inject(LOCALE_ID));

  /**
   * Property activePath
   *
   * @description
   * Writable state behind `path`: the source-locale path of the page that applied its metadata last.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  private readonly activePath: WritableSignal<string> = signal<string>('/');

  /**
   * Property path
   *
   * @description
   * Path, without a locale segment, of the page that applied its metadata last, so that a
   * language link can point at the same page in another locale.
   *
   * @type {Signal<string>}
   * @readonly
   */
  public readonly path: Signal<string> = this.activePath.asReadonly();
  // #endregion

  // #region Methods
  /**
   * Method apply
   *
   * @description
   * Titles and descriptions describe the page currently loaded on the public site, in the language
   * of the build.
   *
   * A page that search engines must not list (the not-found page) passes `indexable: false`: the
   * head then carries `<meta name="robots" content="noindex">`, which the next indexable page
   * removes, so a browser navigation never carries it over.
   *
   * @param {string} title - The translated title of the active page.
   * @param {string} description - The translated summary of the active page.
   * @param {string} path - The absolute path of the page in the source locale, without a locale
   *   segment (`/help`).
   * @param {boolean} indexable - Whether search engines may list the page; `true` by default.
   */
  public apply(title: string, description: string, path: string, indexable: boolean = true): void {
    this.activePath.set(path);
    const canonical: string = this.addressOf(this.locale, path);
    this.title.setTitle(title);
    if (indexable) {
      this.meta.removeTag('name="robots"');
    } else {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
    }
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: canonical });
    this.setLink('link[rel="canonical"]', { rel: 'canonical', href: canonical });
    this.setAlternates(path);
  }

  /**
   * Method pathIn
   *
   * @description
   * Public path of a page in a locale: the source locale at the root of the site, every other
   * locale below its segment (`/fr/help`, and `/fr/` for the home page).
   *
   * @param {string} locale - Site locale of the path.
   * @param {string} path - Path of the page without a locale segment.
   * @returns {string} The absolute path on the site.
   */
  public pathIn(locale: string, path: string): string {
    return locale === DEFAULT_SITE_LOCALE ? path : `/${locale}${path}`;
  }

  /**
   * Method languageOf
   *
   * @description
   * Reduces a locale id to a language the site is built in.
   *
   * @param {string} localeId - Locale id of the build, such as `fr` or `en-US`.
   * @returns {string} The matching site locale, or the source locale.
   */
  private languageOf(localeId: string): string {
    const language: string = localeId.split('-')[0] ?? DEFAULT_SITE_LOCALE;
    return SITE_LOCALES.includes(language) ? language : DEFAULT_SITE_LOCALE;
  }

  /**
   * Method addressOf
   *
   * @description
   * Builds the public address of a page in a locale: the source locale at the root of the site,
   * every other locale below its segment.
   *
   * @param {string} locale - Site locale of the address.
   * @param {string} path - Path of the page without a locale segment.
   * @returns {string} The absolute address.
   */
  private addressOf(locale: string, path: string): string {
    return new URL(this.pathIn(locale, path), SITE_ORIGIN).href;
  }

  /**
   * Method setAlternates
   *
   * @description
   * Replaces the `hreflang` alternates of the document head with one link per site locale and an
   * `x-default` link to the source locale, so that navigation never leaves stale alternates.
   *
   * @param {string} path - Path of the page without a locale segment.
   */
  private setAlternates(path: string): void {
    for (const stale of Array.from(
      this.document.head.querySelectorAll('link[rel="alternate"][hreflang]'),
    )) {
      stale.remove();
    }
    for (const locale of SITE_LOCALES) {
      this.appendLink({ rel: 'alternate', hreflang: locale, href: this.addressOf(locale, path) });
    }
    this.appendLink({
      rel: 'alternate',
      hreflang: 'x-default',
      href: this.addressOf(DEFAULT_SITE_LOCALE, path),
    });
  }

  /**
   * Method setLink
   *
   * @description
   * Updates the `href` of the head link matching the selector, or appends it.
   *
   * @param {string} selector - CSS selector of the existing link.
   * @param {Readonly<Record<string, string>>} attributes - Attributes of the link.
   */
  private setLink(selector: string, attributes: Readonly<Record<string, string>>): void {
    const existing: HTMLLinkElement | null = this.document.head.querySelector(selector);
    if (existing) {
      existing.setAttribute('href', attributes['href'] ?? '');
      return;
    }
    this.appendLink(attributes);
  }

  /**
   * Method appendLink
   *
   * @description
   * Appends a link element with the given attributes to the document head.
   *
   * @param {Readonly<Record<string, string>>} attributes - Attributes of the link.
   */
  private appendLink(attributes: Readonly<Record<string, string>>): void {
    const link: HTMLLinkElement = this.document.createElement('link');
    for (const [name, value] of Object.entries(attributes)) {
      link.setAttribute(name, value);
    }
    this.document.head.appendChild(link);
  }
  // #endregion
}
