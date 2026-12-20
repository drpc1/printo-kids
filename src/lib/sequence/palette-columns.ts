/**
 * The Sekwencje palette on a screen turned sideways (GitHub 636): the buttons stand in rows, as many in a row as it
 * takes for all of them to fit the panel's height, and the last row is the short one. The view reads the panel's
 * height and a button's size from the laid-out page, so this works in the same pixels as the layout.
 */

/** Space between buttons in px (`gap-2`). */
export const PALETTE_GAP = 8;

/**
 * How many buttons stand in a row so that `items` buttons of `button` px fit in rows within `height` px (the panel's
 * content height): at least one row and one button in a row.
 */
export function paletteColumns(items: number, height: number, button: number): number {
  if (items <= 0 || button <= 0) {
    return 1;
  }
  const rows = Math.max(1, Math.floor((height + PALETTE_GAP) / (button + PALETTE_GAP)));
  return Math.max(1, Math.ceil(items / rows));
}
