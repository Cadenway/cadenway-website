/**
 * Constant LOCALE_COOKIE
 *
 * @description
 * Cookie that remembers the visitor's language choice, read by the static server to choose the
 * locale of the bare root address (`/`). Same name and attributes as the web application's, which
 * keeps its own copy on its own host.
 *
 * @type {string}
 */
export const LOCALE_COOKIE: string = 'cw_locale';

/**
 * Function localeCookie
 *
 * @description
 * The `document.cookie` assignment that remembers a locale for a year on the whole site, `Secure`
 * when the page came over HTTPS.
 *
 * @param {string} locale - The chosen site locale.
 * @param {string} protocol - Protocol of the page, such as `https:`.
 * @returns {string} The cookie text.
 */
export function localeCookie(locale: string, protocol: string): string {
  const secure: string = protocol === 'https:' ? '; Secure' : '';
  return `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}
