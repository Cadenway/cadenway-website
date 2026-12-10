import { DestroyRef, inject, Service } from '@angular/core';

import { BrowserEnvironment } from '../browser-environment/browser-environment.service';

/**
 * Service BrowserTimers
 *
 * @description
 * Timers bound to the component that provides this service (`providers: [BrowserTimers]`): they
 * run in the browser only, so prerender never waits on a pending timer and the prerendered HTML
 * shows the initial state, and they are all cleared when that component is destroyed. During
 * prerender, and once that component is destroyed, scheduling does nothing, so a continuation that
 * resumes after teardown cannot start a timer no one clears.
 */
@Service({ autoProvided: false })
export class BrowserTimers {
  // #region Properties
  /**
   * Property window
   *
   * @description
   * The browser window that owns the timers, or null during prerender.
   *
   * @type {Window | null}
   * @readonly
   */
  private readonly window: Window | null = inject(BrowserEnvironment).window;

  /**
   * Property timeouts
   *
   * @description
   * Ids of the pending timeouts, cleared on destruction.
   *
   * @type {Set<number>}
   * @readonly
   */
  private readonly timeouts: Set<number> = new Set<number>();

  /**
   * Property intervals
   *
   * @description
   * Ids of the running intervals, cleared on destruction.
   *
   * @type {Set<number>}
   * @readonly
   */
  private readonly intervals: Set<number> = new Set<number>();

  /**
   * Property destroyRef
   *
   * @description
   * Lifetime of the providing component: its timers are cleared, and no new one starts, once it is
   * destroyed.
   *
   * @type {DestroyRef}
   * @readonly
   */
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Clears every timer when the providing component is destroyed.
   *
   * @constructor
   */
  public constructor() {
    this.destroyRef.onDestroy(() => {
      this.clear();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method timeout
   *
   * @description
   * Runs a callback once after a delay, in the browser only, while the providing component lives.
   *
   * @param {() => void} callback - Work to run.
   * @param {number} delay - Delay in milliseconds.
   */
  public timeout(callback: () => void, delay: number): void {
    if (!this.window || this.destroyRef.destroyed) return;
    const id: number = this.window.setTimeout(() => {
      this.timeouts.delete(id);
      callback();
    }, delay);
    this.timeouts.add(id);
  }

  /**
   * Method interval
   *
   * @description
   * Runs a callback repeatedly, in the browser only, until `clear` or destruction; nothing starts
   * once the providing component is destroyed.
   *
   * @param {() => void} callback - Work to run on each tick.
   * @param {number} period - Period in milliseconds.
   */
  public interval(callback: () => void, period: number): void {
    if (!this.window || this.destroyRef.destroyed) return;
    this.intervals.add(this.window.setInterval(callback, period));
  }

  /**
   * Method clear
   *
   * @description
   * Cancels every pending timeout and running interval scheduled through this instance.
   */
  public clear(): void {
    for (const id of this.timeouts) this.window?.clearTimeout(id);
    for (const id of this.intervals) this.window?.clearInterval(id);
    this.timeouts.clear();
    this.intervals.clear();
  }
  // #endregion
}
