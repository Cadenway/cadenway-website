import { DOCUMENT, inject, Service, signal, type Signal, type WritableSignal } from '@angular/core';

import { BrowserEnvironment } from '@core/browser';

/**
 * Type SiteThemeName
 *
 * @description
 * Color theme of the public site, the value of `data-theme` on the root element.
 *
 * @type {'light' | 'dark'}
 */
export type SiteThemeName = 'light' | 'dark';

/**
 * Constant SITE_THEME_STORAGE_KEY
 *
 * @description
 * Local storage key of the visitor's explicit choice. The inline script of `index.html` reads the
 * same key before the first paint, so both must change together.
 *
 * @type {string}
 */
export const SITE_THEME_STORAGE_KEY: string = 'cadenway-theme';

/**
 * Service SiteTheme
 *
 * @description
 * Light or dark theme of the public site. The inline script of `index.html` sets `data-theme` on the
 * root element before the first paint, from the stored choice or else the system preference, so the
 * page never flashes the wrong theme. This service never decides during render: `theme` starts at
 * `light` on the prerender and on the first browser render (they must match for hydration), and
 * `sync()`, called from `afterNextRender`, aligns it with the attribute the script set. `toggle()`
 * switches the attribute and stores the choice; a browser that refuses storage keeps it for the page.
 */
@Service()
export class SiteTheme {
  // #region Properties
  /**
   * Property document
   *
   * @description
   * Document whose root element carries `data-theme`.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property browser
   *
   * @description
   * Gate to the local storage, inactive during prerender.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property current
   *
   * @description
   * Writable state behind `theme`.
   *
   * @type {WritableSignal<SiteThemeName>}
   * @readonly
   */
  private readonly current: WritableSignal<SiteThemeName> = signal<SiteThemeName>('light');

  /**
   * Property theme
   *
   * @description
   * The theme shown, once `sync()` ran in the browser; `light` before.
   *
   * @type {Signal<SiteThemeName>}
   * @readonly
   */
  public readonly theme: Signal<SiteThemeName> = this.current.asReadonly();

  /**
   * Property following
   *
   * @description
   * Whether the service already listens for the theme chosen in another tab.
   *
   * @type {boolean}
   */
  private following: boolean = false;
  // #endregion

  // #region Methods
  /**
   * Method sync
   *
   * @description
   * Reads the theme the inline script applied, then follows the choice made in another tab of the
   * site (the `storage` event), without writing it back, and, while no choice is stored, the system
   * preference when it changes. Call it from `afterNextRender`; it does
   * nothing during prerender.
   */
  public sync(): void {
    if (!this.browser.isBrowser) return;
    this.current.set(
      this.document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
    );
    if (this.following) return;
    this.following = true;
    this.browser.window?.addEventListener('storage', (event: StorageEvent) => {
      if (event.key !== SITE_THEME_STORAGE_KEY && event.key !== null) return;
      this.apply(this.storedOrSystem());
    });
    this.browser.mediaQuery('(prefers-color-scheme: dark)')?.addEventListener('change', () => {
      this.apply(this.storedOrSystem());
    });
  }

  /**
   * Method toggle
   *
   * @description
   * Switches between light and dark, on the root element and in the local storage.
   */
  public toggle(): void {
    if (!this.browser.isBrowser) return;
    const next: SiteThemeName = this.current() === 'dark' ? 'light' : 'dark';
    this.document.documentElement.setAttribute('data-theme', next);
    this.browser.writeItem(SITE_THEME_STORAGE_KEY, next);
    this.current.set(next);
  }

  /**
   * Method storedOrSystem
   *
   * @description
   * The theme the inline script would choose now: the stored one, else the system preference.
   *
   * @returns {SiteThemeName} The theme to show.
   */
  private storedOrSystem(): SiteThemeName {
    const stored: string | null = this.browser.readItem(SITE_THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return this.browser.mediaQuery('(prefers-color-scheme: dark)')?.matches === true
      ? 'dark'
      : 'light';
  }

  /**
   * Method apply
   *
   * @description
   * Shows a theme on the root element and in `theme`, leaving the local storage as it is.
   *
   * @param {SiteThemeName} theme - The theme to show.
   */
  private apply(theme: SiteThemeName): void {
    this.document.documentElement.setAttribute('data-theme', theme);
    this.current.set(theme);
  }
  // #endregion
}
