import { inject, Service } from '@angular/core';

import {
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_TIMEOUT,
  LAZY_BRICK_STYLES_VERSION,
} from '../../constants/lazy-brick-styles/lazy-brick-styles.constants';
import { BrowserEnvironment } from '../browser-environment/browser-environment.service';

/**
 * Service LazyBrickStyles
 *
 * @description
 * Loads, once, the stylesheet of the bricks kept out of the initial one (`src/views-bricks.css`):
 * the sheet, switch and dialog of the shell's accessibility settings and cookie preferences. A
 * panel drawn by those bricks waits for `load()` before it opens, so it never shows unstyled.
 *
 * During prerender `load()` resolves at once and adds nothing. A wait lasts at most
 * `LAZY_BRICK_STYLES_TIMEOUT`: past it, or when the sheet fails, `load()` resolves false and the
 * panel shows `PanelLoadError` (reload the page) instead of opening unstyled. The next call waits
 * again: for the same sheet when it is still loading, which may arrive later and then serves
 * every call at once, or for a new one when the previous one failed and was removed. A sheet that
 * loads but declares another version than `LAZY_BRICK_STYLES_VERSION` (the sheet of another
 * deployment) counts as failed and is removed too, so a later call fetches it again.
 */
@Service()
export class LazyBrickStyles {
  // #region Properties
  /**
   * Property environment
   *
   * @description
   * Browser access, absent during prerender.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly environment: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property link
   *
   * @description
   * The stylesheet's link once added, or null before and after a failure.
   *
   * @type {HTMLLinkElement | null}
   */
  private link: HTMLLinkElement | null = null;

  /**
   * Property loaded
   *
   * @description
   * Whether the stylesheet has loaded.
   *
   * @type {boolean}
   */
  private loaded: boolean = false;

  /**
   * Property pending
   *
   * @description
   * The wait in progress, shared by every caller, or null when none is.
   *
   * @type {Promise<boolean> | null}
   */
  private pending: Promise<boolean> | null = null;
  // #endregion

  // #region Methods
  /**
   * Method load
   *
   * @description
   * Adds the stylesheet to the document the first time (and again after a failure), then waits
   * until it has loaded, for `LAZY_BRICK_STYLES_TIMEOUT` at most.
   *
   * @returns {Promise<boolean>} Resolves true once the styles apply (or during prerender), false
   * when the sheet failed or did not load in time.
   */
  public load(): Promise<boolean> {
    const view: Window | null = this.environment.window;
    if (view === null) return Promise.resolve(true);
    if (this.loaded) return Promise.resolve(true);
    this.pending ??= new Promise<boolean>((resolve) => {
      const link: HTMLLinkElement = this.link ?? this.addLink(view.document);
      const settle: (styled: boolean) => void = (styled: boolean): void => {
        view.clearTimeout(timer);
        link.removeEventListener('load', onLoad);
        link.removeEventListener('error', onError);
        this.pending = null;
        resolve(styled);
      };
      const onLoad: () => void = (): void => {
        settle(this.loaded);
      };
      const onError: () => void = (): void => {
        settle(false);
      };
      const timer: number = view.setTimeout(onError, LAZY_BRICK_STYLES_TIMEOUT);
      link.addEventListener('load', onLoad);
      link.addEventListener('error', onError);
    });
    return this.pending;
  }

  /**
   * Method addLink
   *
   * @description
   * Adds the stylesheet's link, which records its load when the sheet declares the expected
   * version, and removes itself when it fails or declares another one.
   *
   * @param {Document} document - The page's document.
   * @returns {HTMLLinkElement} The added link.
   */
  private addLink(document: Document): HTMLLinkElement {
    const link: HTMLLinkElement = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = LAZY_BRICK_STYLES_HREF;
    const drop: () => void = (): void => {
      link.remove();
      this.link = null;
    };
    link.addEventListener('load', () => {
      const version: string =
        document.defaultView
          ?.getComputedStyle(document.documentElement)
          .getPropertyValue(LAZY_BRICK_STYLES_SENTINEL)
          .trim() ?? '';
      if (version === String(LAZY_BRICK_STYLES_VERSION)) this.loaded = true;
      else drop();
    });
    link.addEventListener('error', drop);
    document.head.append(link);
    this.link = link;
    return link;
  }
  // #endregion
}
