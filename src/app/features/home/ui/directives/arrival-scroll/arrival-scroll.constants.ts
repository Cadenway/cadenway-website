/**
 * Constant ARRIVAL_HOLD_MS
 *
 * @description
 * How long the page holds its target after a navigation, in milliseconds: enough for the deferred
 * drawings to load and render, short enough not to hold back a visitor whose scrolling sends none
 * of the events of `ARRIVAL_RELEASE_EVENTS`.
 *
 * @type {number}
 */
export const ARRIVAL_HOLD_MS: number = 5000;

/**
 * Constant ARRIVAL_RELEASE_EVENTS
 *
 * @description
 * Events that say the visitor has taken over: a wheel, a finger, a pointer, a key, or a click sent
 * by assistive technology.
 *
 * @type {readonly string[]}
 */
export const ARRIVAL_RELEASE_EVENTS: readonly string[] = [
  'wheel',
  'touchstart',
  'pointerdown',
  'keydown',
  'click',
];
