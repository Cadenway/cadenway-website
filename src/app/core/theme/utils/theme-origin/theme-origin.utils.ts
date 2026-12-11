import { type CwThemeTransitionOrigin } from '@cadenway/ui/core';

/**
 * Function themeOriginOf
 *
 * @description
 * Center of the control that switched the theme, in viewport pixels, where `SiteTheme.toggle()`
 * starts the reveal, as the web application's toggles do. The center rather than the pointer keeps
 * a keyboard press, which reports no pointer position, on the control too.
 *
 * @param {EventTarget | null} target - The pressed control, usually the event's `currentTarget`.
 * @returns {CwThemeTransitionOrigin | undefined} Its center, or nothing when it is not an element.
 */
export function themeOriginOf(target: EventTarget | null): CwThemeTransitionOrigin | undefined {
  if (!(target instanceof Element)) return undefined;
  const box: DOMRect = target.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}
