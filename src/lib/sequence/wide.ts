/**
 * The game view of a sequence card on a screen turned sideways (`play-wide`): the palette, with the numbers of Level 4,
 * has up to 20 buttons, more than a narrow side column holds in the height of a phone. The view puts the board and the
 * palette next to each other, the palette as many buttons wide as its rows need, and the board takes what is left.
 * Sizes follow `PaletteButton` (56–80 px, 13 % of the height) and the shell's padding and gaps.
 */

/** Space between buttons, the shell's gap and its padding on every side, in px. */
const BUTTON_GAP = 8;
const SHELL_GAP = 8;
const SHELL_PADDING = 6;

/** The side of a palette button in px at this window height (`clamp(56px, 13vh, 80px)`). */
export function wideButtonSize(height: number): number {
  return Math.min(80, Math.max(56, 0.13 * height));
}

/** How many buttons stand in a row of the palette block so that `items` buttons fit the height in rows. */
export function wideColumns(items: number, height: number): number {
  const button = wideButtonSize(height);
  const rows = Math.max(1, Math.floor((height - 2 * SHELL_PADDING + BUTTON_GAP) / (button + BUTTON_GAP)));
  return Math.max(3, Math.ceil(items / rows));
}

/** The width of a palette block `columns` buttons wide, in px. */
export function wideBlockWidth(columns: number, height: number): number {
  return columns * (wideButtonSize(height) + BUTTON_GAP) - BUTTON_GAP;
}

/**
 * Width over height the board gets next to a palette block `blockWidth` px wide: the board's own aspect, or less when
 * the block and the board together would not fit the window.
 */
export function wideBoardAspect(natural: number, blockWidth: number, width: number, height: number): number {
  const free = width - 2 * SHELL_PADDING - SHELL_GAP - blockWidth;
  const tall = height - 2 * SHELL_PADDING;
  return free > 0 && tall > 0 ? Math.min(natural, free / tall) : natural;
}
