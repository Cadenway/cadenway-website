import {
  type AccessibilitySettings,
  type AccessibilitySwitch,
  type AccessibilityTextSize,
} from '../../models/accessibility-settings/accessibility-settings.interface';

/**
 * Constant ACCESSIBILITY_STORAGE_KEY
 *
 * @description
 * Local storage key of the visitor's accessibility settings. The inline script of `index.html`
 * reads the same key before the first paint, so both must change together.
 *
 * @type {string}
 */
export const ACCESSIBILITY_STORAGE_KEY: string = 'cadenway-accessibility';

/**
 * Constant ACCESSIBILITY_LOCK_NAME
 *
 * @description
 * Name of the Web Locks API lock each tab holds while it reads, changes and writes the stored
 * settings, so two tabs changing settings at once never undo each other's change.
 *
 * @type {string}
 */
export const ACCESSIBILITY_LOCK_NAME: string = 'cw-accessibility';

/**
 * Constant ACCESSIBILITY_TEXT_SIZES
 *
 * @description
 * The text sizes the panel offers, in percent, the first being the design size.
 *
 * @type {readonly AccessibilityTextSize[]}
 */
export const ACCESSIBILITY_TEXT_SIZES: readonly AccessibilityTextSize[] = [100, 115, 130];

/**
 * Constant DEFAULT_ACCESSIBILITY_SETTINGS
 *
 * @description
 * The site as designed: every adaptation off. A visitor without stored settings gets these.
 *
 * @type {AccessibilitySettings}
 */
export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  textSize: 100,
  contrast: false,
  reducedMotion: false,
  underlineLinks: false,
  textSpacing: false,
  readableFont: false,
  strongFocus: false,
};

/**
 * Constant ACCESSIBILITY_ATTRIBUTES
 *
 * @description
 * The attribute of the root element, and its value, that shows each setting that is on; the
 * styles of `src/styles.css` key on them. `data-reduced-motion` is the attribute the
 * `@cadenway/ui` bricks and `@cadenway/tokens` already read. The text size uses
 * `data-text-size`, set to the percentage when it is not 100. The inline script of `index.html`
 * repeats this table to apply the settings before the first paint, so both must change together.
 *
 * @type {Readonly<Record<AccessibilitySwitch, readonly [string, string]>>}
 */
export const ACCESSIBILITY_ATTRIBUTES: Readonly<
  Record<AccessibilitySwitch, readonly [string, string]>
> = {
  contrast: ['data-contrast', 'more'],
  reducedMotion: ['data-reduced-motion', ''],
  underlineLinks: ['data-underline-links', ''],
  textSpacing: ['data-text-spacing', ''],
  readableFont: ['data-readable-font', ''],
  strongFocus: ['data-focus', 'strong'],
};

/**
 * Constant ACCESSIBILITY_TEXT_SIZE_ATTRIBUTE
 *
 * @description
 * Attribute of the root element carrying the text size when it is not 100 %.
 *
 * @type {string}
 */
export const ACCESSIBILITY_TEXT_SIZE_ATTRIBUTE: string = 'data-text-size';

/**
 * Constant ACCESSIBILITY_ENLARGED_TEXT_ATTRIBUTE
 *
 * @description
 * Attribute of the root element present while any setting widens the labels: a text size above
 * 100 %, the readable font or the text spacing. The header (`styles.css`) moves its section links
 * and Create a workspace into the menu below a width while it is present. The inline script of
 * `index.html` sets it too.
 *
 * @type {string}
 */
export const ACCESSIBILITY_ENLARGED_TEXT_ATTRIBUTE: string = 'data-enlarged';
