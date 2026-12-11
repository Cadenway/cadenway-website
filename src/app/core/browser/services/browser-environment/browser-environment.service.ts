import { DOCUMENT, inject, PLATFORM_ID, Service } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Service BrowserEnvironment
 *
 * @description
 * The one gate between the site and the browser globals (`window`, `matchMedia`, `localStorage`,
 * scroll position). Every page is prerendered, so code that reads them runs in the browser only:
 * during prerender each member answers a neutral value (no window, no stored item, no reduced
 * motion, scroll at the top) instead of touching a global that does not exist. A browser that
 * refuses storage (private mode, blocked cookies) answers like an empty storage instead of throwing.
 *
 * Read these values from `afterNextRender` or an event handler, never while rendering: the
 * prerendered HTML and the first browser render must agree for hydration.
 */
@Service()
export class BrowserEnvironment {
  // #region Properties
  /**
   * Property document
   *
   * @description
   * The browser or prerender document, whose `defaultView` is the window in a browser.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property isBrowser
   *
   * @description
   * Whether this code runs in a browser, false while the build prerenders a page.
   *
   * @type {boolean}
   * @readonly
   */
  public readonly isBrowser: boolean = isPlatformBrowser(inject(PLATFORM_ID));

  /**
   * Property window
   *
   * @description
   * The browser window, or null while the build prerenders a page.
   *
   * @type {Window | null}
   * @readonly
   */
  public readonly window: Window | null = this.isBrowser ? this.document.defaultView : null;
  // #endregion

  // #region Methods
  /**
   * Method mediaQuery
   *
   * @description
   * The browser's list for a media query, to read it or listen to its `change` events.
   *
   * @param {string} query - The media query, such as `(min-width: 768px)`.
   * @returns {MediaQueryList | null} The list; null during prerender or without `matchMedia`.
   */
  public mediaQuery(query: string): MediaQueryList | null {
    const view: Window | null = this.window;
    return typeof view?.matchMedia === 'function' ? view.matchMedia(query) : null;
  }

  /**
   * Method matches
   *
   * @description
   * Evaluates a media query in the browser.
   *
   * @param {string} query - The media query, such as `(min-width: 768px)`.
   * @returns {boolean} Whether the query matches; false during prerender or without `matchMedia`.
   */
  public matches(query: string): boolean {
    return this.mediaQuery(query)?.matches ?? false;
  }

  /**
   * Method prefersReducedMotion
   *
   * @description
   * Whether the visitor asked to reduce motion, on the system (`prefers-reduced-motion: reduce`)
   * or in the site's accessibility settings (`data-reduced-motion` on the root element, the
   * attribute the `@cadenway/ui` bricks read too). Animated parts then show their final state
   * instead of playing.
   *
   * @returns {boolean} True when either asks for reduced motion; false during prerender.
   */
  public prefersReducedMotion(): boolean {
    if (!this.isBrowser) return false;
    return (
      this.document.documentElement.hasAttribute('data-reduced-motion') ||
      this.matches('(prefers-reduced-motion: reduce)')
    );
  }

  /**
   * Method scrollY
   *
   * @description
   * Vertical scroll position of the page.
   *
   * @returns {number} The offset in CSS pixels; 0 during prerender.
   */
  public scrollY(): number {
    return this.window?.scrollY ?? 0;
  }

  /**
   * Method readItem
   *
   * @description
   * Reads an item of the local storage.
   *
   * @param {string} key - Storage key.
   * @returns {string | null} The stored value, or null when absent, during prerender or when the
   *   browser refuses storage.
   */
  public readItem(key: string): string | null {
    try {
      return this.window?.localStorage.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  /**
   * Method hasLocks
   *
   * @description
   * Whether the browser offers the Web Locks API, which every browser the site targets has had
   * since 2022 in a secure context. False during prerender.
   *
   * @returns {boolean} Whether `navigator.locks` exists.
   */
  public hasLocks(): boolean {
    const navigator: Partial<Navigator> | undefined = this.window?.navigator;
    return navigator?.locks !== undefined;
  }

  /**
   * Method exclusive
   *
   * @description
   * Runs a task while holding the Web Locks API lock of a name, so the same task in another tab
   * of the site never interleaves with it: a read, a merge and a write of a shared storage item
   * then happen as one step. The task runs later, once the lock is free, and learns it is
   * guarded. Where the API is missing (`hasLocks()` false, as during prerender) or the browser
   * refuses the request, the task runs at once and learns it is not guarded, so it can avoid a
   * write another tab could overwrite with stale data.
   *
   * @param {string} name - Name of the lock, shared by every tab of the site.
   * @param {(guarded: boolean) => void} task - The synchronous work to run, told whether it holds
   *   the lock.
   * @returns {Promise<void>} Settles once the task ran.
   */
  public exclusive(name: string, task: (guarded: boolean) => void): Promise<void> {
    const navigator: Partial<Navigator> | undefined = this.window?.navigator;
    const locks: LockManager | undefined = navigator?.locks;
    if (locks === undefined) {
      task(false);
      return Promise.resolve();
    }
    let ran: boolean = false;
    return locks
      .request(name, () => {
        ran = true;
        task(true);
      })
      .then(
        () => undefined,
        (error: unknown) => {
          if (ran) throw error;
          task(false);
        },
      );
  }

  /**
   * Method tryReadItem
   *
   * @description
   * Reads an item of the local storage, telling an absent item from a storage that cannot be read.
   *
   * @param {string} key - Storage key.
   * @returns {string | null | undefined} The stored value, null when the item is absent, or
   *   undefined during prerender or when the browser refuses storage.
   */
  public tryReadItem(key: string): string | null | undefined {
    if (this.window === null) return undefined;
    try {
      return this.window.localStorage.getItem(key);
    } catch {
      return undefined;
    }
  }

  /**
   * Method writeItem
   *
   * @description
   * Writes an item of the local storage. Does nothing during prerender, and survives a browser
   * that refuses storage or is out of quota: the value then lasts for the page only, and the
   * result says so.
   *
   * @param {string} key - Storage key.
   * @param {string} value - Value to store.
   * @returns {boolean} Whether the value was stored.
   */
  public writeItem(key: string, value: string): boolean {
    if (this.window === null) return false;
    try {
      this.window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Method removeItem
   *
   * @description
   * Removes an item of the local storage. Does nothing during prerender, and survives a browser
   * that refuses storage; the result says whether the item is gone.
   *
   * @param {string} key - Storage key.
   * @returns {boolean} Whether the storage no longer holds the item.
   */
  public removeItem(key: string): boolean {
    if (this.window === null) return false;
    try {
      this.window.localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }
  // #endregion
}
