import { Component, input, type InputSignal } from '@angular/core';

/**
 * Component HomeDrawing
 *
 * @description
 * Shows a part of the application, drawn with its own bricks at its real size, scaled down to the
 * width it is given. The scale is plain CSS (container units), so the drawing is right in the
 * prerendered page, follows the viewport and needs no script: it goes in a `@defer (hydrate never)`
 * block.
 *
 * The drawing is decoration: it is `inert` and hidden from assistive technologies, and the caller
 * writes what it shows in a visually hidden sentence next to it. The visitor's text settings do not
 * change it either (`[data-drawing]` in `styles.css`), because its layout has fixed sizes.
 *
 * Below 760 px a wide drawing would become unreadable: `narrowWidth` is the part of it that fits
 * the container there, and `narrowShift` where that part starts. The caller clips the rest.
 */
@Component({
  selector: 'cw-home-drawing',
  host: {
    class: 'block [container-type:inline-size]',
    'aria-hidden': 'true',
    'data-drawing': '',
    inert: '',
    '[style.--drawing-width]': 'width() + "px"',
    '[style.--drawing-narrow]': '(narrowWidth() ?? width()) + "px"',
    '[style.--drawing-height]': 'height() + "px"',
    '[style.--drawing-shift]': 'narrowShift() + "px"',
    '[style.--drawing-min]': 'minScale()',
  },
  templateUrl: './drawing.component.html',
})
export class HomeDrawing {
  // #region Properties
  /**
   * Property width
   *
   * @description
   * Width of the drawing at its real size, in pixels.
   *
   * @type {InputSignal<number>}
   * @readonly
   */
  public readonly width: InputSignal<number> = input.required<number>();

  /**
   * Property height
   *
   * @description
   * Height of the drawing at its real size, in pixels.
   *
   * @type {InputSignal<number>}
   * @readonly
   */
  public readonly height: InputSignal<number> = input.required<number>();

  /**
   * Property narrowWidth
   *
   * @description
   * Width of the part that fits the container below 760 px, in pixels; the whole width by default.
   *
   * @type {InputSignal<number | null>}
   * @readonly
   */
  public readonly narrowWidth: InputSignal<number | null> = input<number | null>(null);

  /**
   * Property narrowShift
   *
   * @description
   * Horizontal offset of the drawing below 760 px, in pixels at its real size: a negative value
   * moves it to the left.
   *
   * @type {InputSignal<number>}
   * @readonly
   */
  public readonly narrowShift: InputSignal<number> = input<number>(0);

  /**
   * Property minScale
   *
   * @description
   * Smallest scale, from 0 to 1: a narrower container then crops the drawing instead.
   *
   * @type {InputSignal<number>}
   * @readonly
   */
  public readonly minScale: InputSignal<number> = input<number>(0);
  // #endregion
}
