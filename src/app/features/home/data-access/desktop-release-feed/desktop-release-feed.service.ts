import { HttpClient } from '@angular/common/http';
import { DOCUMENT, inject, Service } from '@angular/core';
import { BrowserEnvironment } from '@core/browser';
import { firstValueFrom, timeout } from 'rxjs';

import {
  desktopRelease,
  type DesktopRelease,
} from '../../utils/desktop-release/desktop-release.utils';

/**
 * Constant UPDATES_ORIGIN_DEFAULT
 *
 * @description
 * Origin of the desktop application's update feed on a local stack. The build carries this value
 * in `index.html` (`cw-updates-origin`); the static server replaces it in every HTML page with the
 * feed of the environment it runs in (`UPDATES_ORIGIN`, `updates.<domain>`), so it is also the
 * string the server looks for.
 *
 * @type {string}
 */
export const UPDATES_ORIGIN_DEFAULT: string = 'http://updates.cadenway.localhost';

/**
 * Constant DESKTOP_FEED_PATH
 *
 * @description
 * Path of the updater manifest on the feed origin, the address installed applications read too.
 *
 * @type {string}
 */
export const DESKTOP_FEED_PATH: string = '/desktop/update.json';

/**
 * Constant DESKTOP_FEED_DEADLINE_MS
 *
 * @description
 * How long the Download section waits for the feed, in milliseconds, before it keeps the links to
 * the latest release on GitHub.
 *
 * @type {number}
 */
export const DESKTOP_FEED_DEADLINE_MS: number = 8_000;

/**
 * Service DesktopReleaseFeed
 *
 * @description
 * Reads the version of the desktop application the environment offers, from the update feed the
 * installed applications read (`<cw-updates-origin>/desktop/update.json`, served by the
 * desktop-updates service of cadenway-ops). The request goes out in the browser only, without
 * credentials or custom headers (a simple cross-origin request, no preflight), so the prerendered
 * page never depends on the feed. The feed's origin must allow the site's origin
 * (`Access-Control-Allow-Origin`); a refusal, an error status, no manifest (`204`), an invalid
 * manifest, no answer within `DESKTOP_FEED_DEADLINE_MS` or no network all give null.
 */
@Service()
export class DesktopReleaseFeed {
  // #region Properties
  /**
   * Property document
   *
   * @description
   * The document whose meta tag names the feed origin.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property environment
   *
   * @description
   * Gate to the browser: no request during prerender.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly environment: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property http
   *
   * @description
   * The application's HTTP client.
   *
   * @type {HttpClient}
   * @readonly
   */
  private readonly http: HttpClient = inject(HttpClient);
  // #endregion

  // #region Methods
  /**
   * Method feedAddress
   *
   * @description
   * Address of the updater manifest of this environment.
   *
   * @returns {string} Such as `https://updates.cadenway.com/desktop/update.json`.
   */
  public feedAddress(): string {
    return `${this.origin()}${DESKTOP_FEED_PATH}`;
  }

  /**
   * Method latest
   *
   * @description
   * Reads and checks the offered release; never throws.
   *
   * @returns {Promise<DesktopRelease | null>} The release, or null during prerender and whenever
   *   the feed cannot be read or is refused.
   */
  public async latest(): Promise<DesktopRelease | null> {
    if (!this.environment.isBrowser) return null;
    try {
      const manifest: unknown = await firstValueFrom(
        this.http
          .get<unknown>(this.feedAddress(), { withCredentials: false })
          .pipe(timeout(DESKTOP_FEED_DEADLINE_MS)),
      );
      return desktopRelease(manifest);
    } catch {
      return null;
    }
  }

  /**
   * Method origin
   *
   * @description
   * Reads the feed origin from the page and keeps it only when it is an HTTP origin without
   * credentials or path; anything else falls back to the local stack.
   *
   * @returns {string} The origin, such as `https://updates.cadenway.com`.
   */
  private origin(): string {
    const content: string = (
      this.document.querySelector('meta[name="cw-updates-origin"]')?.getAttribute('content') ?? ''
    ).trim();
    try {
      const url: URL = new URL(content);
      return ['http:', 'https:'].includes(url.protocol) &&
        url.username === '' &&
        url.password === '' &&
        url.pathname === '/' &&
        url.search === '' &&
        url.hash === ''
        ? url.origin
        : UPDATES_ORIGIN_DEFAULT;
    } catch {
      return UPDATES_ORIGIN_DEFAULT;
    }
  }
  // #endregion
}
