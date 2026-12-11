import { inject, Service, signal, type Signal, type WritableSignal } from '@angular/core';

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
 * the sheet, switch and dialog of the shell's accessibility settings and cookie preferences, and
 * the board, calendar, Gantt and workload of the home page's views demo. It is the site's only
 * loader of that sheet. A panel or view drawn by those bricks waits for `load()` before it shows,
 * so it never shows unstyled; `ready` tells a view that gave up that a later attempt succeeded.
 *
 * During prerender `load()` resolves at once and adds nothing. A wait lasts at most
 * `LAZY_BRICK_STYLES_TIMEOUT`: past it, or when the sheet fails, `load()` resolves false and the
 * panel shows `PanelLoadError` (reload the page) instead of opening unstyled. A sheet that arrives
 * late, before the next call, still serves every later call at once. Otherwise the next call
 * replaces the link with a fresh one whose address carries `?retry=<n>`, so the browser sends a new
 * request instead of waiting on the stalled one; the superseded link's late `load` or `error`
 * counts for nothing. A sheet that loads but declares another version than
 * `LAZY_BRICK_STYLES_VERSION` (the sheet of another deployment) counts as failed and is removed
 * too, so a later call fetches it again.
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
   * The stylesheet's current link once added, or null before and after a failure. Only its events
   * count; a link it replaced is ignored.
   *
   * @type {HTMLLinkElement | null}
   */
  private link: HTMLLinkElement | null = null;

  /**
   * Property attempts
   *
   * @description
   * How many links were added, which numbers the `?retry=<n>` of each new one after the first.
   *
   * @type {number}
   */
  private attempts: number = 0;

  /**
   * Property loaded
   *
   * @description
   * Whether the stylesheet has loaded, set by whichever attempt succeeds.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly loaded: WritableSignal<boolean> = signal(false);

  /**
   * Property ready
   *
   * @description
   * Whether the stylesheet has loaded, whoever asked for it: a view that drew its failure can draw
   * itself as soon as a later attempt, its own or a panel's, succeeds. False during prerender.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly ready: Signal<boolean> = this.loaded.asReadonly();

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
   * Adds the stylesheet to the document, the first time and on every call after a failure or a
   * timeout (replacing a stalled link with a fresh request), then waits until it has loaded, for
   * `LAZY_BRICK_STYLES_TIMEOUT` at most.
   *
   * @returns {Promise<boolean>} Resolves true once the styles apply (or during prerender), false
   * when the sheet failed or did not load in time.
   */
  public load(): Promise<boolean> {
    const view: Window | null = this.environment.window;
    if (view === null) return Promise.resolve(true);
    if (this.loaded()) return Promise.resolve(true);
    this.pending ??= new Promise<boolean>((resolve) => {
      const link: HTMLLinkElement = this.addLink(view.document);
      const settle: (styled: boolean) => void = (styled: boolean): void => {
        view.clearTimeout(timer);
        link.removeEventListener('load', onLoad);
        link.removeEventListener('error', onError);
        this.pending = null;
        resolve(styled);
      };
      const onLoad: () => void = (): void => {
        settle(this.loaded());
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
   * Adds a fresh stylesheet link in place of the current one, if any: the first has the plain
   * address, each later one a `?retry=<n>` query so the browser requests it again. While it is
   * the current link, it records its load when the sheet declares the expected version, and
   * removes itself when it fails or declares another one.
   *
   * @param {Document} document - The page's document.
   * @returns {HTMLLinkElement} The added link.
   */
  private addLink(document: Document): HTMLLinkElement {
    this.link?.remove();
    const attempt: number = this.attempts;
    this.attempts += 1;
    const link: HTMLLinkElement = document.createElement('link');
    link.rel = 'stylesheet';
    link.href =
      attempt === 0 ? LAZY_BRICK_STYLES_HREF : `${LAZY_BRICK_STYLES_HREF}?retry=${String(attempt)}`;
    const drop: () => void = (): void => {
      if (this.link !== link) return;
      link.remove();
      this.link = null;
    };
    link.addEventListener('load', () => {
      if (this.link !== link) return;
      const version: string =
        document.defaultView
          ?.getComputedStyle(document.documentElement)
          .getPropertyValue(LAZY_BRICK_STYLES_SENTINEL)
          .trim() ?? '';
      if (version === String(LAZY_BRICK_STYLES_VERSION)) this.loaded.set(true);
      else drop();
    });
    link.addEventListener('error', drop);
    document.head.append(link);
    this.link = link;
    return link;
  }
  // #endregion
}
