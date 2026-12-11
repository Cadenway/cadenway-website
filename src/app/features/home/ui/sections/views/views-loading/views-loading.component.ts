import { Component, input, type InputSignal } from '@angular/core';
import { CwSkeleton } from '@cadenway/ui/components/skeleton';

/**
 * Component HomeViewsLoading
 *
 * @description
 * The placeholder of a views demo panel while its view loads: a toolbar line and three columns of
 * card shapes from the `cwSkeleton` brick, in a busy status named after the view. The section shows
 * it only when the view's chunk takes more than 300 ms, never in the prerendered page.
 */
@Component({
  selector: 'cw-home-views-loading',
  imports: [CwSkeleton],
  host: {
    class: 'flex h-full flex-col gap-4 p-4',
    role: 'status',
    'aria-busy': 'true',
    '[attr.aria-label]': 'label()',
  },
  templateUrl: './views-loading.component.html',
})
export class HomeViewsLoading {
  // #region Properties
  /**
   * Property label
   *
   * @description
   * What loads, such as "Loading the board", read by assistive technology.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly label: InputSignal<string> = input.required<string>();

  /**
   * Property columns
   *
   * @description
   * Keys of the placeholder columns.
   *
   * @type {readonly number[]}
   * @readonly
   */
  protected readonly columns: readonly number[] = [0, 1, 2];
  // #endregion
}
