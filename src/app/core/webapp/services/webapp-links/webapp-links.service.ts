import { DOCUMENT, inject, LOCALE_ID, Service } from '@angular/core';

/**
 * Constant WEBAPP_ORIGIN_DEFAULT
 *
 * @description
 * Origin of the web application on a local stack. The build carries this value in `index.html`
 * (`cw-webapp-origin`); the static server replaces it in every HTML page with the origin of the
 * environment it runs in (`WEBAPP_ORIGIN`), so it is also the string the server looks for.
 *
 * @type {string}
 */
export const WEBAPP_ORIGIN_DEFAULT: string = 'http://app.cadenway.localhost';

/**
 * Constant WEBAPP_LOCALES
 *
 * @description
 * Locales the web application is built in; each one is served below its own path segment.
 *
 * @type {readonly string[]}
 */
const WEBAPP_LOCALES: readonly string[] = ['en', 'fr'];

/**
 * Service WebappLinks
 *
 * @description
 * Addresses of the web application the public site links visitors to. The origin is read from the
 * `cw-webapp-origin` meta tag of the page, which holds the origin of the environment once the
 * static server has rendered the HTML, so the prerendered links and the ones the browser computes
 * after hydration agree without any build-time knowledge of the environment.
 */
@Service()
export class WebappLinks {
  // #region Properties
  /**
   * Property document
   *
   * @description
   * The prerender or browser document that carries the meta tag.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property localeId
   *
   * @description
   * Locale id of this build, such as `fr` or `en-US`.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);
  // #endregion

  // #region Methods
  /**
   * Method signInAddress
   *
   * @description
   * Address of the web application's sign-in screen in the language of the page, so the visitor
   * lands in the same language. A language the application is not built in opens English.
   *
   * @returns {string} The absolute sign-in address, `<origin>/<locale>/login`.
   */
  public signInAddress(): string {
    return this.address('login');
  }

  /**
   * Method signUpAddress
   *
   * @description
   * Address of the web application's sign-up screen in the language of the page, where a visitor
   * creates an account. The route exists since cadenway-webapp 0.2.0, the floor this release
   * already declares.
   *
   * @returns {string} The absolute sign-up address, `<origin>/<locale>/signup`.
   */
  public signUpAddress(): string {
    return this.address('signup');
  }

  /**
   * Method passwordResetAddress
   *
   * @description
   * Address of the web application's "Forgot password?" screen in the language of the page, where
   * a person asks for a reset link (cadenway-webapp 0.2.0 and later).
   *
   * @returns {string} The absolute address, `<origin>/<locale>/forgot`.
   */
  public passwordResetAddress(): string {
    return this.address('forgot');
  }

  /**
   * Method emailCodeAddress
   *
   * @description
   * Address of the web application's screen that sends a sign-in code by email, in the language of
   * the page (cadenway-webapp 0.2.0 and later).
   *
   * @returns {string} The absolute address, `<origin>/<locale>/login/code`.
   */
  public emailCodeAddress(): string {
    return this.address('login/code');
  }

  /**
   * Method organizationsAddress
   *
   * @description
   * Address of the web application's "Choose an organization" screen in the language of the page,
   * which lists pending invitations once the person is signed in (cadenway-webapp 0.2.0 and later).
   *
   * @returns {string} The absolute address, `<origin>/<locale>/organizations`.
   */
  public organizationsAddress(): string {
    return this.address('organizations');
  }

  /**
   * Method address
   *
   * @description
   * Builds an address of the web application below the locale segment of the page's language,
   * English when the application is not built in that language.
   *
   * @param {string} path - Path below the locale segment, without a leading slash.
   * @returns {string} The absolute address, `<origin>/<locale>/<path>`.
   */
  private address(path: string): string {
    const language: string = this.localeId.split('-')[0] ?? 'en';
    const segment: string = WEBAPP_LOCALES.includes(language) ? language : 'en';
    return `${this.origin()}/${segment}/${path}`;
  }

  /**
   * Method origin
   *
   * @description
   * Reads the origin of the web application from the page, without a trailing slash, and falls back
   * to the local stack when the tag is missing or empty.
   *
   * @returns {string} The origin, such as `https://app.cadenway.com`.
   */
  private origin(): string {
    const content: string | null | undefined = this.document
      .querySelector('meta[name="cw-webapp-origin"]')
      ?.getAttribute('content');
    const origin: string = (content ?? '').trim().replace(/\/+$/u, '');
    return origin === '' ? WEBAPP_ORIGIN_DEFAULT : origin;
  }
  // #endregion
}
