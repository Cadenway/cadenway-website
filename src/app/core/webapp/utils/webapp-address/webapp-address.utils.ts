/**
 * Constant WEBAPP_ORIGIN
 *
 * @description
 * Origin of the web application the public site links visitors to.
 *
 * @type {string}
 */
const WEBAPP_ORIGIN: string = 'https://app.cadenway.com';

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
 * Function webappSignInAddress
 *
 * @description
 * Address of the web application's sign-in screen in the language of the visitor's page, so the
 * visitor lands in the same language. A language the application is not built in opens English.
 *
 * @param {string} localeId - Locale id of the public site build, such as `fr` or `en-US`.
 * @returns {string} The absolute sign-in address.
 */
export function webappSignInAddress(localeId: string): string {
  const language: string = localeId.split('-')[0] ?? 'en';
  const segment: string = WEBAPP_LOCALES.includes(language) ? language : 'en';
  return `${WEBAPP_ORIGIN}/${segment}/login`;
}
