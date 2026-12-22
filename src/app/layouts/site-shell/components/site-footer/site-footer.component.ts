import {
  afterNextRender,
  Component,
  computed,
  inject,
  signal,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwButton } from '@cadenway/ui/components/button';
import { CwLogo } from '@cadenway/ui/components/logo';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { flagFr, flagGb } from '@ng-icons/flag-icons';
import {
  phosphorMoonBold,
  phosphorPersonArmsSpreadBold,
  phosphorSunBold,
} from '@ng-icons/phosphor-icons/bold';

import { SiteAccessibility } from '@core/accessibility';
import { BrowserEnvironment, type PanelOpening } from '@core/browser';
import { SiteConsent } from '@core/consent';
import { DEFAULT_SITE_LOCALE, PageMetadata, SITE_LOCALES } from '@core/seo';
import { SiteTheme, themeOriginOf } from '@core/theme';
import {
  SITE_FOOTER_COLUMNS,
  type SiteFooterColumn,
} from '../../constants/site-sections/site-sections.constants';
import { PanelCodeFailed } from '../../directives/panel-code-failed/panel-code-failed.directive';
import { AccessibilityPanel } from '../accessibility-panel/accessibility-panel.component';
import { PanelLoadError } from '../panel-load-error/panel-load-error.component';

/**
 * Component SiteFooter
 *
 * @description
 * Footer of every public page: the logo back to the home page, then the link columns of
 * `SITE_FOOTER_COLUMNS` (home sections, the help page, the privacy policy and the terms). The Legal
 * column ends with the Cookies link, which opens the cookie preferences
 * (`SiteConsent.openPreferences()`) in place; without scripts, or opened in a new tab, it leads to
 * the cookies section of the privacy policy.
 *
 * The bottom row carries the copyright, then the site's tools: the language link, the Accessibility
 * settings button and the theme toggle.
 *
 * The language link leads to the same page in the other locale. It names the other language in that
 * language, taken from the platform (`Intl.DisplayNames`), so no catalog carries it (`lang` and
 * `hreflang` carry its code), after the language's flag drawn as the web application draws it
 * (`flagFr` and `flagGb` of `@ng-icons/flag-icons`, the set and version `@cadenway/icons`
 * registers, provided here alone so the rest of that set stays out of the bundle; hidden from
 * assistive technologies), and is a plain link, since each locale is a separate build. The static
 * server remembers the locale of every page it serves in the `cw_locale` cookie, which the bare
 * root reads, so the choice holds without JavaScript.
 *
 * Both buttons stay disabled until the footer is hydrated. The Accessibility settings button opens
 * `AccessibilityPanel`, whose code (a `@defer` block on the first opening) never loads with the
 * page; `SiteAccessibility` reads the stored settings the inline script of `index.html` already
 * applied. The theme toggle names the theme it switches to, once `SiteTheme` knows the applied one.
 */
@Component({
  selector: 'cw-site-footer',
  imports: [
    RouterLink,
    CwButton,
    CwLogo,
    NgIcon,
    AccessibilityPanel,
    PanelLoadError,
    PanelCodeFailed,
  ],
  providers: [
    provideIcons({
      flagFr,
      flagGb,
      phosphorMoonBold,
      phosphorPersonArmsSpreadBold,
      phosphorSunBold,
    }),
  ],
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
   * Property columns
   *
   * @description
   * The link columns, in display order.
   *
   * @type {readonly SiteFooterColumn[]}
   * @readonly
   */
  protected readonly columns: readonly SiteFooterColumn[] = SITE_FOOTER_COLUMNS;

  /**
   * Property linkClass
   *
   * @description
   * Classes shared by the links of the columns: muted text that turns to the main text color on
   * hover, with a visible focus ring; on a phone each one fills the column's width, 44 px high.
   *
   * @type {string}
   * @readonly
   */
  protected readonly linkClass: string =
    'flex min-h-11 items-center rounded-sm transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none min-[760px]:inline';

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

  /**
   * Property theme
   *
   * @description
   * Theme of the site, switched by the toggle.
   *
   * @type {SiteTheme}
   * @readonly
   */
  private readonly theme: SiteTheme = inject(SiteTheme);

  /**
   * Property themeLabel
   *
   * @description
   * Accessible name of the theme toggle: the theme it switches to.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly themeLabel: Signal<string> = computed(() =>
    this.theme.theme() === 'dark'
      ? $localize`:@@site.header.theme-to-light:Switch to light theme`
      : $localize`:@@site.header.theme-to-dark:Switch to dark theme`,
  );

  /**
   * Property accessibility
   *
   * @description
   * The accessibility settings, synchronized once hydrated.
   *
   * @type {SiteAccessibility}
   * @readonly
   */
  private readonly accessibility: SiteAccessibility = inject(SiteAccessibility);

  /**
   * Property accessibilityOpen
   *
   * @description
   * Whether the accessibility settings are open; the panel binds it two-way.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly accessibilityOpen: WritableSignal<boolean> = signal(false);

  /**
   * Property opening
   *
   * @description
   * The opening of the settings panel (`SiteAccessibility.panelOpening`): the `@defer` trigger, the
   * busy state of the button and the load error alert.
   *
   * @type {PanelOpening}
   * @readonly
   */
  protected readonly opening: PanelOpening = this.accessibility.panelOpening;

  /**
   * Property accessibilityLoadError
   *
   * @description
   * What the alert above the buttons says when the settings panel's code fails to load.
   *
   * @type {string}
   * @readonly
   */
  protected readonly accessibilityLoadError: string = $localize`:@@site.accessibility.load-error:The accessibility settings could not load. Reload the page to try again.`;

  /**
   * Property ready
   *
   * @description
   * Whether the footer is hydrated in a browser. The Accessibility settings button and the theme
   * toggle stay disabled until then, so the prerendered page (or one whose scripts fail) never
   * offers a button that does nothing.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly ready: WritableSignal<boolean> = signal(false);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Reads the theme and the accessibility settings the page already applies, then enables both
   * buttons, after the first render in a browser.
   *
   * @constructor
   */
  public constructor() {
    const browser: BrowserEnvironment = inject(BrowserEnvironment);
    afterNextRender(() => {
      if (!browser.isBrowser) return;
      this.theme.sync();
      this.accessibility.sync();
      this.ready.set(true);
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method openCookies
   *
   * @description
   * Opens the cookie preferences instead of following the Cookies link. A click with a modifier
   * key or another button keeps the link's own behavior (a new tab on the privacy policy). Every
   * other click tries again, even after an earlier failure; a click while an opening is under way
   * does nothing more. A failed opening never leaves the page, since the visitor may have gone back
   * to a form in the meantime: the shell shows its error alert instead, whose link leads to the
   * cookies section of the privacy policy.
   *
   * @param {MouseEvent} event - The click on the link.
   * @returns {Promise<void>} Settles once the opening succeeded, failed or was cancelled.
   */
  protected async openCookies(event: MouseEvent): Promise<void> {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    if (this.consent.preferencesOpening.busy()) return;
    await this.consent.openPreferences();
  }

  /**
   * Method toggleTheme
   *
   * @description
   * Switches the site between light and dark, the reveal growing from the center of the toggle, as
   * the web application's theme toggle does.
   *
   * @param {MouseEvent} event - The press of the toggle, by pointer or keyboard.
   */
  protected toggleTheme(event: MouseEvent): void {
    this.theme.toggle(themeOriginOf(event.currentTarget));
  }

  /**
   * Method openAccessibility
   *
   * @description
   * Opens the accessibility settings once the panel's code and the brick stylesheet are ready
   * (`opening`); the first time, its code starts loading at once. While they load the button is
   * busy and a press does nothing more; when they are not ready in time an alert offers to reload
   * the page, and another press tries again. A route change meanwhile cancels the opening.
   *
   * @returns {Promise<void>} Settles once the panel is open, or once the attempt ended.
   */
  protected async openAccessibility(): Promise<void> {
    if (this.opening.busy()) return;
    if (await this.opening.open()) this.accessibilityOpen.set(true);
  }
  // #endregion
}
