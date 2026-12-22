import { booleanAttribute, Component, input, type InputSignalWithTransform } from '@angular/core';

/**
 * Component HomeDetailCard
 *
 * @description
 * A filled card that shows one detail of the product: the drawing at the top, then the text over
 * its foot, on a fade to the card's color, so a drawing taller than the card runs under the text
 * instead of stopping at an edge.
 *
 * The drawing goes in the `drawing` slot; the default slot takes the `h3` and one sentence, then an
 * optional link. The card has no outline and holds no behavior.
 */
@Component({
  selector: 'cw-home-detail-card',
  host: {
    class:
      'relative block h-94 overflow-hidden rounded-[18px] bg-tile text-foreground min-[760px]:h-101 min-[760px]:data-tall:h-103',
    '[attr.data-tall]': "tall() ? '' : null",
  },
  templateUrl: './detail-card.component.html',
})
export class HomeDetailCard {
  // #region Properties
  /**
   * Property tall
   *
   * @description
   * Whether the card is a little taller from 760 px, to leave room for a link under its text.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   * @readonly
   */
  public readonly tall: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });
  // #endregion
}
