import { Component, computed, input, type InputSignal, type Signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorCheckBold } from '@ng-icons/phosphor-icons/bold';

import type { PlanKey } from '../../../../constants/plan-catalog/plan-catalog.constants';

/**
 * Interface PlanCardLine
 *
 * @description
 * A line of a plan card's feature list, ready to display.
 */
export interface PlanCardLine {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable id of the line within its card.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated text of the line.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;
  // #endregion
}

/**
 * Component HomePlanCard
 *
 * @description
 * A plan card, the one layout the three plans share: name and audience, price, terms, action and
 * feature list, each part at the same height in every card of a row. The terms (`[terms]`) and the
 * action (`[action]`) are projected. The highlighted card is lighter than its neighbors and ringed
 * with the primary color, without shadow.
 */
@Component({
  selector: 'cw-home-plan-card',
  imports: [NgIcon],
  providers: [provideIcons({ phosphorCheckBold })],
  host: { class: 'block' },
  templateUrl: './plan-card.component.html',
})
export class HomePlanCard {
  // #region Properties
  /**
   * Property plan
   *
   * @description
   * The plan, which names the card's heading (`home-pricing-plan-<plan>`).
   *
   * @type {InputSignal<PlanKey>}
   * @readonly
   */
  public readonly plan: InputSignal<PlanKey> = input.required<PlanKey>();

  /**
   * Property name
   *
   * @description
   * Display name of the plan.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly name: InputSignal<string> = input.required<string>();

  /**
   * Property audience
   *
   * @description
   * Who the plan is for.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly audience: InputSignal<string> = input.required<string>();

  /**
   * Property price
   *
   * @description
   * The price, or the words that replace it.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly price: InputSignal<string> = input.required<string>();

  /**
   * Property priceUnit
   *
   * @description
   * What the price buys, beside it; empty when the price needs no unit.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly priceUnit: InputSignal<string> = input<string>('');

  /**
   * Property includes
   *
   * @description
   * The plan this one builds on, above the list; empty for the first plan.
   *
   * @type {InputSignal<string>}
   * @readonly
   */
  public readonly includes: InputSignal<string> = input<string>('');

  /**
   * Property lines
   *
   * @description
   * The feature list.
   *
   * @type {InputSignal<readonly PlanCardLine[]>}
   * @readonly
   */
  public readonly lines: InputSignal<readonly PlanCardLine[]> =
    input.required<readonly PlanCardLine[]>();

  /**
   * Property highlighted
   *
   * @description
   * Whether the card stands out from the others.
   *
   * @type {InputSignal<boolean>}
   * @readonly
   */
  public readonly highlighted: InputSignal<boolean> = input<boolean>(false);

  /**
   * Property titleId
   *
   * @description
   * Id of the card's heading, which labels the card.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly titleId: Signal<string> = computed(
    (): string => `home-pricing-plan-${this.plan()}`,
  );

  /**
   * Property fill
   *
   * @description
   * Fill of the card.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly fill: Signal<string> = computed((): string =>
    this.highlighted() ? 'bg-surface ring-2 ring-primary dark:bg-secondary' : 'bg-tile',
  );
  // #endregion
}
