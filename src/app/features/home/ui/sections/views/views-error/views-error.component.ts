import { Component, inject } from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';
import {
  CwEmpty,
  CwEmptyContent,
  CwEmptyDescription,
  CwEmptyHeader,
  CwEmptyMedia,
  CwEmptyTitle,
} from '@cadenway/ui/components/empty';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowClockwiseBold,
  phosphorWarningCircleBold,
} from '@ng-icons/phosphor-icons/bold';

import { BrowserEnvironment } from '@core/browser';

/**
 * Component HomeViewsError
 *
 * @description
 * The state of a views demo panel whose view failed to load, after a network drop or when a page
 * left open across a release asks for a chunk that no longer exists: the loading error panel of the
 * design system, a `cw-empty` with the destructive warning icon, a title, a sentence and a button
 * that reloads the page. Angular keeps a failed chunk failed, so a reload is the way back.
 */
@Component({
  selector: 'cw-home-views-error',
  imports: [
    CwButton,
    CwEmpty,
    CwEmptyContent,
    CwEmptyDescription,
    CwEmptyHeader,
    CwEmptyMedia,
    CwEmptyTitle,
    NgIcon,
  ],
  providers: [provideIcons({ phosphorArrowClockwiseBold, phosphorWarningCircleBold })],
  host: { class: 'flex h-full items-center justify-center p-4', role: 'alert' },
  templateUrl: './views-error.component.html',
})
export class HomeViewsError {
  // #region Properties
  /**
   * Property environment
   *
   * @description
   * The browser, whose page the button reloads.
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
   * Reloads the page, in the browser only, so the view's chunk is requested again.
   */
  protected reload(): void {
    this.environment.window?.location.reload();
  }
  // #endregion
}
