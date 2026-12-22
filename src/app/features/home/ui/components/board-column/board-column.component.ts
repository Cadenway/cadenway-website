import {
  booleanAttribute,
  Component,
  computed,
  input,
  type InputSignal,
  type InputSignalWithTransform,
  type Signal,
} from '@angular/core';
import { CwStatusIcon, type CwStatusKey } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowsInLineHorizontalBold,
  phosphorArrowsOutLineHorizontalBold,
  phosphorPlusBold,
} from '@ng-icons/phosphor-icons/bold';
import { phosphorWarningCircleFill } from '@ng-icons/phosphor-icons/fill';

import { SAMPLE_STATUS_LABELS } from '../../../constants/sample-workspace/sample-workspace.constants';

/**
 * Component HomeBoardColumn
 *
 * @description
 * A column of the application's board, as the drawn screens show it: the status, its number of
 * tasks, the warning of a work-in-progress limit that is exceeded, then the projected cards. A
 * closed column is a narrow strip with the status written vertically. It holds no behavior.
 *
 * The cards are clipped at the bottom only, above the "Add a task" row: a card dragged to the next
 * column stays whole.
 */
@Component({
  selector: 'cw-home-board-column',
  imports: [CwStatusIcon, NgIcon],
  providers: [
    provideIcons({
      phosphorArrowsInLineHorizontalBold,
      phosphorArrowsOutLineHorizontalBold,
      phosphorPlusBold,
      phosphorWarningCircleFill,
    }),
  ],
  host: {
    class:
      'flex shrink-0 flex-col rounded-xl bg-muted data-on-tile:bg-foreground/6 data-[state=closed]:w-9 data-[state=closed]:items-center data-[state=closed]:gap-2.5 data-[state=closed]:py-2.5 data-[state=open]:w-[272px] data-[state=open]:gap-2 data-[state=open]:p-2',
    '[attr.data-state]': "closed() ? 'closed' : 'open'",
    '[attr.data-on-tile]': "onTile() ? '' : null",
  },
  templateUrl: './board-column.component.html',
})
export class HomeBoardColumn {
  // #region Properties
  /**
   * Property status
   *
   * @description
   * Status of the column.
   *
   * @type {InputSignal<CwStatusKey>}
   * @readonly
   */
  public readonly status: InputSignal<CwStatusKey> = input.required<CwStatusKey>();

  /**
   * Property count
   *
   * @description
   * Number of tasks in the column, more than the cards drawn.
   *
   * @type {InputSignal<number>}
   * @readonly
   */
  public readonly count: InputSignal<number> = input.required<number>();

  /**
   * Property limit
   *
   * @description
   * Work-in-progress limit of the column, or `null` when it has none.
   *
   * @type {InputSignal<number | null>}
   * @readonly
   */
  public readonly limit: InputSignal<number | null> = input<number | null>(null);

  /**
   * Property closed
   *
   * @description
   * Whether the column is folded to a narrow strip.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly closed: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property onTile
   *
   * @description
   * Whether the column lies on a card filled with the tile color instead of the application's page,
   * and so takes a darker fill to stand out from it.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly onTile: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Property label
   *
   * @description
   * Name of the status.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly label: Signal<string> = computed(() => SAMPLE_STATUS_LABELS[this.status()]);

  /**
   * Property exceeded
   *
   * @description
   * Whether the column holds more tasks than its limit.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly exceeded: Signal<boolean> = computed(() => {
    const limit: number | null = this.limit();
    return limit !== null && this.count() > limit;
  });

  /**
   * Property countLabel
   *
   * @description
   * Number of tasks, followed by the limit when the column has one, such as `18/2`.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly countLabel: Signal<string> = computed(() => {
    const limit: number | null = this.limit();
    return limit === null ? String(this.count()) : `${String(this.count())}/${String(limit)}`;
  });
  // #endregion
}
