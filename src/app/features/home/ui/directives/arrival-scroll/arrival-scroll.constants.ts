/**
 * Constant ARRIVAL_HOLD_MS
 *
 * @description
 * How long the page has to keep its height, with nothing left to load, before an arrival ends, in
 * milliseconds: enough for the next deferred drawing to start loading and to render, short enough
 * not to hold back a visitor whose scrolling sends none of the events of `ARRIVAL_RELEASE_EVENTS`.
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
