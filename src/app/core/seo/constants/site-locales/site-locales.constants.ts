/**
 * Constant SITE_ORIGIN
 *
 * @description
 * Canonical origin of the public site, the base of every canonical and alternate address.
 *
 * @type {string}
 */
export const SITE_ORIGIN: string = 'https://cadenway.com';

/**
 * Constant SITE_LOCALES
 *
 * @description
 * Locales the site is built in, each served below its own path segment (`/en/`, `/fr/`). English
 * is the source copy. The bare root (`/`) redirects to one of them, as the web application does.
 *
 * @type {readonly string[]}
 */
export const SITE_LOCALES: readonly string[] = ['en', 'fr'];

/**
 * Constant DEFAULT_SITE_LOCALE
 *
 * @description
 * The source locale: the root's last resort and the `x-default` alternate.
 *
 * @type {string}
 */
export const DEFAULT_SITE_LOCALE: string = 'en';
