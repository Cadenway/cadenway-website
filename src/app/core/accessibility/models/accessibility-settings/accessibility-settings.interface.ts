/**
 * Type AccessibilityTextSize
 *
 * @description
 * Text size of the site, in percent of the design size.
 *
 * @type {100 | 115 | 130}
 */
export type AccessibilityTextSize = 100 | 115 | 130;

/**
 * Interface AccessibilitySettings
 *
 * @description
 * The adaptations a visitor chose in the accessibility panel, stored as JSON in the local storage
 * and applied as attributes of the root element (`ACCESSIBILITY_ATTRIBUTES`).
 */
export interface AccessibilitySettings {
  // #region Properties
  /**
   * Property textSize
   *
   * @description
   * Size of every text of the site, in percent.
   *
   * @type {AccessibilityTextSize}
   * @readonly
   */
  readonly textSize: AccessibilityTextSize;

  /**
   * Property contrast
   *
   * @description
   * Whether secondary text takes the main text color and borders are drawn stronger.
   *
   * @type {boolean}
   * @readonly
   */
  readonly contrast: boolean;

  /**
   * Property reducedMotion
   *
   * @description
   * Whether animations, transitions and smooth scrolling stop, whatever the system preference.
   *
   * @type {boolean}
   * @readonly
   */
  readonly reducedMotion: boolean;

  /**
   * Property underlineLinks
   *
   * @description
   * Whether every text link is underlined.
   *
   * @type {boolean}
   * @readonly
   */
  readonly underlineLinks: boolean;

  /**
   * Property textSpacing
   *
   * @description
   * Whether text takes the spacing of WCAG 1.4.12: line height 1.5, paragraph spacing 2em, letter
   * spacing 0.12em and word spacing 0.16em.
   *
   * @type {boolean}
   * @readonly
   */
  readonly textSpacing: boolean;

  /**
   * Property readableFont
   *
   * @description
   * Whether text uses a wider face with more distinct letters, from the fonts of the device.
   *
   * @type {boolean}
   * @readonly
   */
  readonly readableFont: boolean;

  /**
   * Property strongFocus
   *
   * @description
   * Whether the keyboard focus is drawn as a thick outline in the text color.
   *
   * @type {boolean}
   * @readonly
   */
  readonly strongFocus: boolean;
  // #endregion
}

/**
 * Type AccessibilitySwitch
 *
 * @description
 * The settings that are on or off.
 *
 * @type {Exclude<keyof AccessibilitySettings, 'textSize'>}
 */
export type AccessibilitySwitch = Exclude<keyof AccessibilitySettings, 'textSize'>;
