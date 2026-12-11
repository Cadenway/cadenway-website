/**
 * Function focusMainIfLost
 *
 * @description
 * Moves the focus to the page's `main` landmark (`#main`, the skip link's target, focusable with
 * `tabindex="-1"` and drawn without a ring) when it fell to nothing, on the body, because the
 * element holding it went away: the cookie banner a visitor just answered, or the banner's
 * Customize button the closing preferences would give it back to. Focus anywhere else is left
 * alone. The page does not scroll.
 *
 * @param {Document} document - The page's document.
 * @returns {boolean} Whether the focus moved.
 */
export function focusMainIfLost(document: Document): boolean {
  const active: Element | null = document.activeElement;
  if (active !== null && active !== document.body) return false;
  const main: HTMLElement | null = document.getElementById('main');
  if (main === null) return false;
  main.focus({ preventScroll: true });
  return true;
}
