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
