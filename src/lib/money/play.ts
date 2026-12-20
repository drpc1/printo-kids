import type { MoneyAnswer, MoneyCard } from "./rules.ts";

/**
 * The rules of a "Kto ma więcej" card solved on screen (PRD US-44, Business Logic "Karty na ekranie"). Pure functions
 * over an immutable state; the game view (`MoneyPlay`) keeps the state and draws it. Nothing here is saved anywhere.
 *
 * Rows are indexed top to bottom. A row holds a sign (`MoneyAnswer`: "right" is "<", "equal" is "=", "left" is ">",
 * the pile on that side being the larger) or `null` while empty. Signs never run out: the same sign may stand in
 * several rows, so the palette has no "used" state; tapping the same sign again clears a row. The eraser (Gumka) is a stamp like a
 * sign: a tap on a row clears it.
 */

/** The signs in palette order, left to right: "<", "=", ">". Keys 1–3 and the palette buttons follow it. */
export const MONEY_SIGNS: readonly MoneyAnswer[] = ["right", "equal", "left"];

/** What the sign looks like to the child. */
export function moneySignGlyph(sign: MoneyAnswer): string {
  return sign === "right" ? "<" : sign === "left" ? ">" : "=";
}

/** A palette entry picked as a stamp: a sign or the eraser. */
export type MoneyPlayTool = MoneyAnswer | "eraser";

export interface MoneyPlayState {
  /** The child's sign per row, `null` while empty. */
  readonly signs: readonly (MoneyAnswer | null)[];
  /** The row waiting for a sign (row, then sign), also the keyboard cursor. */
  readonly selected: number | null;
  /** The stamp: every tapped row gets it. */
  readonly tool: MoneyPlayTool | null;
  /** True until a check and again after any sign change: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Rows whose sign differed from the answer at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

export function startPlay(card: MoneyCard): MoneyPlayState {
  return { signs: card.rows.map(() => null), selected: null, tool: null, dirty: true, solved: false, wrong: [] };
}

/** Writes one row. A solved card or an unchanged value leaves the state as it is. */
function setSign(state: MoneyPlayState, index: number, value: MoneyAnswer | null): MoneyPlayState {
  if (state.solved || state.signs[index] === value) {
    return state;
  }
  const signs = [...state.signs];
  signs[index] = value;
  return { ...state, signs, dirty: true, wrong: state.wrong.filter((row) => row !== index) };
}

/**
 * A tap on a row. With no stamp the tap selects or unselects the row; with a stamp the row gets that sign, or is
 * cleared when it already holds it; the eraser stamp clears the row.
 */
export function tapRow(state: MoneyPlayState, index: number): MoneyPlayState {
  if (state.solved || index < 0 || index >= state.signs.length) {
    return state;
  }
  if (state.tool === null) {
    return { ...state, selected: state.selected === index ? null : index };
  }
  return setSign(state, index, state.tool === "eraser" || state.signs[index] === state.tool ? null : state.tool);
}

/**
 * A tap on a sign button or on the eraser. With a selected row and no stamp the sign goes into that row once (or
 * clears it when the row already holds it; the eraser clears it) and the row is unselected. Otherwise the tap turns the stamp on, or off when it is already the stamp.
 */
export function tapSign(state: MoneyPlayState, sign: MoneyPlayTool): MoneyPlayState {
  if (state.solved) {
    return state;
  }
  if (state.selected !== null && state.tool === null) {
    const written = setSign(
      state,
      state.selected,
      sign === "eraser" || state.signs[state.selected] === sign ? null : sign,
    );
    return { ...written, selected: null };
  }
  return { ...state, selected: null, tool: state.tool === sign ? null : sign };
}

/**
 * A key on a computer: ArrowUp and ArrowDown move the cursor (the first arrow picks the first row; no wrapping) and turn
 * a stamp off, 1–3 put the "<", "=" or ">" sign into the selected row, Backspace and Delete clear it, Enter checks when
 * the check is ready. Any other key leaves the state as it is.
 */
export function pressKey(state: MoneyPlayState, card: MoneyCard, key: string): MoneyPlayState {
  if (key === "Enter") {
    return canCheck(state) ? checkPlay(state, card) : state;
  }
  if (state.solved) {
    return state;
  }
  if (key === "ArrowUp" || key === "ArrowDown") {
    const last = state.signs.length - 1;
    const target =
      state.selected === null
        ? 0
        : key === "ArrowUp"
          ? Math.max(0, state.selected - 1)
          : Math.min(last, state.selected + 1);
    // The keyboard takes over: an arrow turns the stamp off, so a stamp and a cursor are never on at once.
    return { ...state, tool: null, selected: target };
  }
  if (state.selected === null) {
    return state;
  }
  if (key === "Backspace" || key === "Delete") {
    return setSign(state, state.selected, null);
  }
  if (/^[1-3]$/.test(key)) {
    return setSign(state, state.selected, MONEY_SIGNS[Number(key) - 1]);
  }
  return state;
}

/** The check button is on for a card with a sign in every row that changed since the last check. */
export function canCheck(state: MoneyPlayState): boolean {
  return !state.solved && state.dirty && state.signs.every((sign) => sign !== null);
}

/** Compares the signs with the card's answers. No wrong row solves the card. Not ready (see `canCheck`) → no change. */
export function checkPlay(state: MoneyPlayState, card: MoneyCard): MoneyPlayState {
  if (!canCheck(state)) {
    return state;
  }
  const wrong = card.rows.flatMap((row, index) => (state.signs[index] !== row.answer ? [index] : []));
  if (wrong.length > 0) {
    return { ...state, dirty: false, wrong };
  }
  return { ...state, dirty: false, wrong: [], solved: true, selected: null, tool: null };
}

/**
 * True while leaving would lose the child's work: a row holds a sign and the card is not solved. Only then does
 * leaving the game view ask the parent first.
 */
export function playInProgress(state: MoneyPlayState): boolean {
  return !state.solved && state.signs.some((sign) => sign !== null);
}
