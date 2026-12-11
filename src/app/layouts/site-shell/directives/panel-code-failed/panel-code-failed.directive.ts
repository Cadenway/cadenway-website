import { afterNextRender, Directive, input, type InputSignal } from '@angular/core';

import { type PanelOpening } from '@core/browser';

/**
 * Directive PanelCodeFailed
 *
 * @description
 * Placed in the `@error` block of a shell panel's `@defer`, reports that the panel's code failed
 * to load (`PanelOpening.markCodeFailed()`), once rendered, so the page shows its one load error
 * alert at once instead of at the opening's deadline.
 */
@Directive({ selector: '[cwPanelCodeFailed]' })
export class PanelCodeFailed {
  // #region Properties
  /**
   * Property opening
   *
   * @description
   * The opening of the panel whose code failed.
   *
   * @type {InputSignal<PanelOpening>}
   * @readonly
   */
  public readonly opening: InputSignal<PanelOpening> = input.required<PanelOpening>({
    alias: 'cwPanelCodeFailed',
  });
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Reports the failure after the first render.
   *
   * @constructor
   */
  public constructor() {
    afterNextRender(() => {
      this.opening().markCodeFailed();
    });
  }
  // #endregion
}
