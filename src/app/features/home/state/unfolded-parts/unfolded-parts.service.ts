import { Service, signal, type WritableSignal } from '@angular/core';

/**
 * Service UnfoldedParts
 *
 * @description
 * Remembers, for as long as the site stays open in the tab, what the visitor unfolded on the home
 * page. The router destroys the page when the visitor leaves it: without this the comparison and
 * the questions would come back as they first were, and a position below them, which a history step
 * returns to, would show another part of the page than the one the visitor left. Nothing is stored
 * in the browser.
 */
@Service()
export class UnfoldedParts {
  // #region Properties
  /**
   * Property comparison
   *
   * @description
   * Whether a phone shows every row of the plan comparison.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly comparison: WritableSignal<boolean> = signal<boolean>(false);

  /**
   * Property answers
   *
   * @description
   * The questions that were open when the visitor left the page, `null` until they have left it once
   * its prerendered answers were closed.
   *
   * @type {WritableSignal<readonly string[] | null>}
   * @readonly
   */
  public readonly answers: WritableSignal<readonly string[] | null> = signal<
    readonly string[] | null
  >(null);
  // #endregion
}
