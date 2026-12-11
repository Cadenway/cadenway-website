import { Component, inject, input, type InputSignal } from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';

import { BrowserEnvironment } from '@core/browser';

/**
 * Component PanelLoadError
 *
 * @description
 * What a shell panel shows when its code fails to load (the `@error` block of its `@defer`): a
 * connection that dropped, or a deployment that removed the chunk the page asks for. An alert says
 * so, offers to reload the page, which is the only way to load the panel again, and can lead to a
 * page holding the same information (`href`). The caller places it.
 */
@Component({
  selector: 'cw-panel-load-error',
  imports: [CwButton],
  templateUrl: './panel-load-error.component.html',
})
export class PanelLoadError {
  // #region Properties
  /**
   * Property message
   *
   * @description
   * What could not load, and what the visitor can do.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly message: InputSignal<string> = input.required<string>();

  /**
   * Property href
   *
   * @description
   * Address of a page that holds the same information, or null for none.
   *
   * @type {InputSignal<string | null>}
   * @readonly
   */
  public readonly href: InputSignal<string | null> = input<string | null>(null);

  /**
   * Property linkLabel
   *
   * @description
   * Name of the link to `href`.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly linkLabel: InputSignal<string> = input<string>('');

  /**
   * Property environment
   *
   * @description
   * Gate to the browser window that reloads the page.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly environment: BrowserEnvironment = inject(BrowserEnvironment);
  // #endregion

  // #region Methods
  /**
   * Method reload
   *
   * @description
   * Reloads the page, which loads the panel's code again.
   */
  protected reload(): void {
    this.environment.window?.location.reload();
  }
  // #endregion
}
