import { DOCUMENT, inject, Service, signal, type Signal, type WritableSignal } from '@angular/core';
import { type CwThemeTransitionOrigin, cwThemeTransition } from '@cadenway/ui/core';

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
 * Every switch goes through `cwThemeTransition` of `@cadenway/ui/core`, the web application's circular
 * reveal: the visitor's toggle animates it, while a theme chosen in another tab or by the system is
 * applied at once. The helper switches instantly under reduced motion (the device preference or the
 * site's Reduce motion setting, `data-reduced-motion`) and in browsers without View Transitions, and
 * it applies queued switches in call order, so each change reads the theme shown when it runs.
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
      this.follow();
    });
    this.browser.mediaQuery('(prefers-color-scheme: dark)')?.addEventListener('change', () => {
      this.follow();
    });
  }

  /**
   * Method toggle
   *
   * @description
   * Switches between light and dark, on the root element and in the local storage, with the reveal
   * growing from `origin`. With View Transitions the switch lands once the browser captured the old
   * page, a frame later; it reads the theme shown then, so two quick presses end where they started.
   *
   * @param {CwThemeTransitionOrigin | undefined} origin - Viewport point the reveal starts from,
   * usually the center of the pressed control; the bottom center of the viewport without one.
   */
  public toggle(origin?: CwThemeTransitionOrigin): void {
    if (!this.browser.isBrowser) return;
    void cwThemeTransition(
      this.document,
      () => {
        const next: SiteThemeName = this.current() === 'dark' ? 'light' : 'dark';
        this.document.documentElement.setAttribute('data-theme', next);
        this.browser.writeItem(SITE_THEME_STORAGE_KEY, next);
        this.current.set(next);
      },
      origin ? { origin } : {},
    );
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
   * Method follow
   *
   * @description
   * Shows `storedOrSystem()` on the root element and in `theme` at once, leaving the local storage
   * as it is. It goes through `cwThemeTransition` without the reveal, so a toggle still waiting for
   * its transition lands first, and reads the stored theme only then: the page ends on the theme
   * stored last, whichever tab wrote it.
   */
  private follow(): void {
    void cwThemeTransition(
      this.document,
      () => {
        const theme: SiteThemeName = this.storedOrSystem();
        this.document.documentElement.setAttribute('data-theme', theme);
        this.current.set(theme);
      },
      { reducedMotion: true },
    );
  }
  // #endregion
}
