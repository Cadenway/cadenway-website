/**
 * Constant LAZY_BRICK_STYLES_HREF
 *
 * @description
 * Address of the lazy bricks' stylesheet, relative to the locale's base href, as the build emits
 * it (`views-bricks` in `angular.json`).
 *
 * @type {string}
 */
export const LAZY_BRICK_STYLES_HREF: string = 'views-bricks.css';

/**
 * Constant LAZY_BRICK_STYLES_TIMEOUT
 *
 * @description
 * How long a panel waits for the lazy bricks' stylesheet, in milliseconds, before it gives up and
 * offers to reload the page (`LazyBrickStyles.load()`).
 *
 * @type {number}
 */
export const LAZY_BRICK_STYLES_TIMEOUT: number = 8000;

/**
 * Constant LAZY_BRICK_STYLES_VERSION
 *
 * @description
 * Version of the lazy bricks' stylesheet this build expects. The sheet declares it as
 * `--cw-lazy-bricks` on `:root` (`src/views-bricks.css`), and `LazyBrickStyles` counts a sheet
 * declaring another value as failed: the sheet's name carries no hash, so a page of one deployment
 * may receive the sheet of another. Raise both together whenever the sheet's `@source` lines or
 * its own rules change; the architecture test keeps them equal.
 *
 * @type {number}
 */
export const LAZY_BRICK_STYLES_VERSION: number = 4;

/**
 * Constant LAZY_BRICK_STYLES_SENTINEL
 *
 * @description
 * Custom property of `:root` through which the lazy bricks' stylesheet declares its version.
 *
 * @type {string}
 */
export const LAZY_BRICK_STYLES_SENTINEL: string = '--cw-lazy-bricks';
