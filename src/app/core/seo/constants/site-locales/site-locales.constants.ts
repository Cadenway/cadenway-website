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
 * Locales the site is built in. English is the source copy and is served at the root of the site;
 * every other locale is served below its own path segment (`/fr/`).
 *
 * @type {readonly string[]}
 */
export const SITE_LOCALES: readonly string[] = ['en', 'fr'];

/**
 * Constant DEFAULT_SITE_LOCALE
 *
 * @description
 * The source locale: its pages have no path segment and answer `x-default`.
 *
 * @type {string}
 */
export const DEFAULT_SITE_LOCALE: string = 'en';
