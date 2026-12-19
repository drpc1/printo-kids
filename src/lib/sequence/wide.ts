/**
 * The game view of a sequence card on a screen turned sideways (`play-wide`): the palette, with the numbers of Level 4,
 * has up to 20 buttons, more than a narrow side column holds in the height of a phone. The view puts the board and the
 * palette next to each other, the palette as many buttons wide as its rows need, and the board takes what is left.
 * A palette button is as large as a field of the board, but at least `MIN_BUTTON`, so answers and fields feel alike and
 * both stay tappable; sizes follow the shell's padding and gaps.
 */

/** Space between buttons, the shell's gap and its padding on every side, in px. */
const BUTTON_GAP = 8;
const SHELL_GAP = 8;
const SHELL_PADDING = 6;
/** Room kept free on each side for the exit arrow (`size-11`) in the top left corner, in px. */
const EXIT_SLOT = 44;
/** Padding of the palette's panel on every side (`p-3`), in px. */
export const PANEL_PADDING = 12;
/** The smallest palette button in px: the size of the crowded palettes of other cards ("Kodowanie" Poziom 4). */
export const MIN_BUTTON = 44;
/** The largest palette button in px in portrait. */
const MAX_BUTTON_PORTRAIT = 88;

/** The largest palette button in px sideways at this window height (13 % of it, between 56 and 80). */
export function wideButtonSize(height: number): number {
  return Math.min(80, Math.max(56, 0.13 * height));
}

/** Side of ✓ in px (`size-14`): the largest thing in the palette block, taller than a small button and two slots wide. */
const CHECK_SIDE = 56;

/**
 * How many buttons stand in a row of the palette block so that `items` slots of `button` px fit the height in rows.
 * The caller counts ✓ as two of the `items` (it is wider than a small button); its row is `CHECK_SIDE` tall.
 */
export function wideColumns(items: number, height: number, button: number): number {
  const room = height - 2 * SHELL_PADDING - 2 * PANEL_PADDING - Math.max(0, CHECK_SIDE - button);
  const rows = Math.max(1, Math.floor((room + BUTTON_GAP) / (button + BUTTON_GAP)));
  return Math.max(3, Math.ceil(items / rows));
}

/** The width of a palette block `columns` buttons of `button` px wide, in px. */
export function wideBlockWidth(columns: number, button: number): number {
  return columns * (button + BUTTON_GAP) - BUTTON_GAP;
}

/**
 * Width over height the board gets next to a palette block `blockWidth` px wide: the board's own aspect, or less when
 * the block and the board together would not fit the window.
 */
export function wideBoardAspect(natural: number, blockWidth: number, width: number, height: number): number {
  // Columns: free space, board, block, free space, so three gaps; the free spaces are as wide as the arrow needs.
  const free = width - 2 * SHELL_PADDING - 3 * SHELL_GAP - 2 * EXIT_SLOT - blockWidth;
  const tall = height - 2 * SHELL_PADDING;
  return free > 0 && tall > 0 ? Math.min(natural, free / tall) : natural;
}

/** The width of the panel around a block `columns` buttons of `button` px wide, in px. */
export function widePanelBlockWidth(columns: number, button: number): number {
  return wideBlockWidth(columns, button) + 2 * PANEL_PADDING;
}

export interface WideLayout {
  /** Side of a palette button in px. */
  button: number;
  columns: number;
  /** Width of the palette's panel in px. */
  panelWidth: number;
  /** Width over height of the board. */
  aspect: number;
}

/**
 * The sideways layout: the largest button (up to `wideButtonSize`) that is not larger than a field of the board next to
 * the panel it makes, and not smaller than `MIN_BUTTON`. `fieldPerBoardWidth` is a field's share of the board's width.
 */
export function wideLayout(
  items: number,
  natural: number,
  fieldPerBoardWidth: number,
  width: number,
  height: number,
): WideLayout {
  const tall = height - 2 * SHELL_PADDING;
  const layoutFor = (button: number): WideLayout => {
    const columns = wideColumns(items, height, button);
    const panelWidth = widePanelBlockWidth(columns, button);
    return { button, columns, panelWidth, aspect: wideBoardAspect(natural, panelWidth, width, height) };
  };
  for (let button = Math.floor(wideButtonSize(height)); button > MIN_BUTTON; button -= 1) {
    const layout = layoutFor(button);
    if (button <= fieldPerBoardWidth * layout.aspect * tall) {
      return layout;
    }
  }
  return layoutFor(MIN_BUTTON);
}

/** Height in px of ✓ under the palette in portrait (`size-14`) and the gaps around it. */
const CHECK_ROW = CHECK_SIDE + SHELL_GAP;

/**
 * The palette button in px in portrait: the largest (up to 88 px) that is not larger than a field of the board it leaves
 * room for, and not smaller than `MIN_BUTTON`. The board is as wide as the screen unless the palette (`items` buttons in
 * rows as wide as the screen) and ✓ leave it too little height, then it is as wide as that height allows.
 */
export function portraitButtonSize(
  items: number,
  natural: number,
  fieldPerBoardWidth: number,
  width: number,
  height: number,
): number {
  const room = width - 2 * SHELL_PADDING - 2 * PANEL_PADDING;
  for (let button = MAX_BUTTON_PORTRAIT; button > MIN_BUTTON; button -= 1) {
    const perRow = Math.max(1, Math.floor((room + BUTTON_GAP) / (button + BUTTON_GAP)));
    const rows = Math.ceil(items / perRow);
    const panel = rows * (button + BUTTON_GAP) - BUTTON_GAP + 2 * PANEL_PADDING;
    const tall = height - 2 * SHELL_PADDING - EXIT_SLOT - SHELL_GAP - panel - SHELL_GAP - CHECK_ROW;
    const boardWidth = Math.min(width - 2 * SHELL_PADDING, Math.max(0, tall) * natural);
    if (button <= fieldPerBoardWidth * boardWidth) {
      return button;
    }
  }
  return MIN_BUTTON;
}
