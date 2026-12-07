import type { OddOneOutCard } from "./rules.ts";

/**
 * The rules of a "Który nie pasuje" card solved on screen (PRD US-45, Business Logic "Karty na ekranie"). Pure functions
 * over an immutable state; the game view (`OddOneOutPlay`) keeps the state and draws it. Nothing here is saved anywhere.
 *
 * Rows are indexed top to bottom, pictures left to right. The child picks one picture per row (the paper circle): a
 * tap on another picture moves the pick, a tap on the picked one takes it off. There is no palette of pictures. The eraser
 * (Gumka) is a tool the child picks: while it is on, a tap on any picture of a row takes that row's pick off.
 */

export interface OddOneOutCursor {
  readonly row: number;
  readonly col: number;
}

export interface OddOneOutPlayState {
  /** The picked picture per row (its index in the row), `null` while the row has none. */
  readonly picks: readonly (number | null)[];
  /** The keyboard cursor, `null` until a key is used. */
  readonly cursor: OddOneOutCursor | null;
  /** True while the eraser is picked: a tap on a picture takes its row's pick off instead of making one. */
  readonly eraser: boolean;
  /** True until a check and again after any change of a pick: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Rows whose pick differed from the answer at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

export function startPlay(card: OddOneOutCard): OddOneOutPlayState {
  return { picks: card.rows.map(() => null), cursor: null, eraser: false, dirty: true, solved: false, wrong: [] };
}

/** Writes one row's pick. A solved card or an unchanged value leaves the state as it is. */
function setPick(state: OddOneOutPlayState, row: number, value: number | null): OddOneOutPlayState {
  if (state.solved || state.picks[row] === value) {
    return state;
  }
  const picks = [...state.picks];
  picks[row] = value;
  return { ...state, picks, dirty: true, wrong: state.wrong.filter((index) => index !== row) };
}

/** A tap on the eraser: picks it, or puts it down when it is already picked. */
export function tapEraser(state: OddOneOutPlayState): OddOneOutPlayState {
  return state.solved ? state : { ...state, eraser: !state.eraser };
}

/**
 * A tap on a picture: picks it, moves the row's pick to it, or takes the pick off when it already holds it. With the
 * eraser picked, the row's pick is taken off whichever picture is tapped.
 */
export function tapPicture(state: OddOneOutPlayState, row: number, col: number): OddOneOutPlayState {
  if (state.solved || row < 0 || row >= state.picks.length || col < 0) {
    return state;
  }
  const value = state.eraser || state.picks[row] === col ? null : col;
  return { ...setPick(state, row, value), cursor: { row, col } };
}

/**
 * A key on a computer: arrows move the cursor (the first arrow picks the first picture; no wrapping), 1–9 pick that
 * picture in the cursor's row (the same key again takes it off), Backspace and Delete take the row's pick off, Enter
 * checks when the check is ready. `rowLength` is the number of pictures per row. Any other key leaves the state as it is.
 */
export function pressKey(
  state: OddOneOutPlayState,
  card: OddOneOutCard,
  key: string,
  rowLength: number = card.rows[0]?.items.length ?? 0,
): OddOneOutPlayState {
  if (key === "Enter") {
    return canCheck(state) ? checkPlay(state, card) : state;
  }
  if (state.solved) {
    return state;
  }
  const lastRow = state.picks.length - 1;
  const lastCol = rowLength - 1;
  if (key.startsWith("Arrow")) {
    const at = state.cursor ?? { row: 0, col: 0 };
    if (state.cursor === null) {
      return { ...state, cursor: at };
    }
    const row =
      key === "ArrowUp" ? Math.max(0, at.row - 1) : key === "ArrowDown" ? Math.min(lastRow, at.row + 1) : at.row;
    const col =
      key === "ArrowLeft" ? Math.max(0, at.col - 1) : key === "ArrowRight" ? Math.min(lastCol, at.col + 1) : at.col;
    return { ...state, cursor: { row, col } };
  }
  if (state.cursor === null) {
    return state;
  }
  if (key === "Backspace" || key === "Delete") {
    return setPick(state, state.cursor.row, null);
  }
  if (/^[1-9]$/.test(key)) {
    const col = Number(key) - 1;
    if (col > lastCol) {
      return state;
    }
    return tapPicture(state, state.cursor.row, col);
  }
  return state;
}

/** The check button is on for a card with a pick in every row that changed since the last check. */
export function canCheck(state: OddOneOutPlayState): boolean {
  return !state.solved && state.dirty && state.picks.every((pick) => pick !== null);
}

/** Compares the picks with the card's answers. No wrong row solves the card. Not ready (see `canCheck`) → no change. */
export function checkPlay(state: OddOneOutPlayState, card: OddOneOutCard): OddOneOutPlayState {
  if (!canCheck(state)) {
    return state;
  }
  const wrong = card.rows.flatMap((row, index) => (state.picks[index] !== row.answer ? [index] : []));
  if (wrong.length > 0) {
    return { ...state, dirty: false, wrong };
  }
  return { ...state, dirty: false, wrong: [], solved: true, cursor: null, eraser: false };
}

/**
 * True while leaving would lose the child's work: a row holds a pick and the card is not solved. Only then does
 * leaving the game view ask the parent first.
 */
export function playInProgress(state: OddOneOutPlayState): boolean {
  return !state.solved && state.picks.some((pick) => pick !== null);
}
