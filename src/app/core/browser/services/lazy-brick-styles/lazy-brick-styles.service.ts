import { inject, Service } from '@angular/core';

import { LAZY_BRICK_STYLES_HREF } from '../../constants/lazy-brick-styles/lazy-brick-styles.constants';
import { BrowserEnvironment } from '../browser-environment/browser-environment.service';

/**
 * Service LazyBrickStyles
 *
 * @description
 * Loads, once, the stylesheet of the bricks kept out of the initial one (`src/views-bricks.css`):
 * the sheet, switch and dialog of the shell's accessibility settings and cookie preferences. A
 * panel drawn by those bricks waits for `load()` before it opens, so it never shows unstyled.
 *
 * During prerender `load()` resolves at once and adds nothing. A sheet that fails to load is
 * removed, so the next call tries again; the panel still opens, since its controls work without
 * the brick styles.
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
   * Property pending
   *
   * @description
   * The load in progress or done, shared by every caller, or null before the first call and after
   * a failure.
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
   * Adds the stylesheet to the document the first time and waits until it has loaded.
   *
   * @returns {Promise<boolean>} Resolves true once the styles apply (or during prerender), false
   * when the sheet failed to load.
   */
  public load(): Promise<boolean> {
    const document: Document | undefined = this.environment.window?.document;
    if (document === undefined) return Promise.resolve(true);
    this.pending ??= new Promise<boolean>((resolve) => {
      const link: HTMLLinkElement = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LAZY_BRICK_STYLES_HREF;
      link.addEventListener('load', () => {
        resolve(true);
      });
      link.addEventListener('error', () => {
        link.remove();
        this.pending = null;
        resolve(false);
      });
      document.head.append(link);
    });
    return this.pending;
  }
  // #endregion
}
