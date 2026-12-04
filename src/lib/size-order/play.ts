import { answerOf, type SizeOrderCard } from "./card.ts";

/**
 * The rules of an "Od najmniejszego" card solved on screen (PRD US-46, Business Logic "Karty na ekranie"). Pure
 * functions over an immutable state; the game view (`SizeOrderPlay`) keeps the state and draws it. Nothing here is
 * saved anywhere.
 *
 * Rows are indexed top to bottom, pictures left to right (the order they stand on the card). The child taps the
 * pictures of a row from the smallest: each tap gives the picture the next place (1, 2, 3…), shown as dots under it.
 * A tap on a picture that has a place takes that place off together with every higher place in the row. There is no
 * palette and no digit: the child does not write.
 */

export interface SizeOrderCursor {
  readonly row: number;
  readonly col: number;
}

export interface SizeOrderPlayState {
  /** Pictures per row. */
  readonly itemCount: number;
  /** Per row, the indices of its pictures in the order they were tapped; a picture's place is its position + 1. */
  readonly taken: readonly (readonly number[])[];
  /** The keyboard cursor, `null` until a key is used. */
  readonly cursor: SizeOrderCursor | null;
  /** True until a check and again after any change of a row: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Rows whose places differed from the answer at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

export function startPlay(card: SizeOrderCard): SizeOrderPlayState {
  return {
    itemCount: card.rows[0]?.heights.length ?? 0,
    taken: card.rows.map(() => []),
    cursor: null,
    dirty: true,
    solved: false,
    wrong: [],
  };
}

/** The place the child gave a picture (1 = the smallest), or 0 while it has none. */
export function placeOf(state: SizeOrderPlayState, row: number, col: number): number {
  return (state.taken[row]?.indexOf(col) ?? -1) + 1;
}

/** Writes one row's taps. A solved card or an unchanged row leaves the state as it is. */
function setTaken(state: SizeOrderPlayState, row: number, list: readonly number[]): SizeOrderPlayState {
  const current = state.taken[row];
  if (state.solved || (list.length === current.length && list.every((value, index) => value === current[index]))) {
    return state;
  }
  const taken = [...state.taken];
  taken[row] = list;
  return { ...state, taken, dirty: true, wrong: state.wrong.filter((index) => index !== row) };
}

/**
 * A tap on a picture: a picture without a place gets the next one; a picture with a place gives it back together with
 * every higher place of the row. A row or picture out of range, and a solved card, change nothing.
 */
export function tapPicture(state: SizeOrderPlayState, row: number, col: number): SizeOrderPlayState {
  if (state.solved || row < 0 || row >= state.taken.length || col < 0 || col >= state.itemCount) {
    return state;
  }
  const list = state.taken[row];
  const at = list.indexOf(col);
  const next = at >= 0 ? list.slice(0, at) : [...list, col];
  return { ...setTaken(state, row, next), cursor: { row, col } };
}

/**
 * A key on a computer: arrows move the cursor (the first arrow puts it on the first picture; no wrapping), Space taps
 * the picture under the cursor, Backspace and Delete take off the last place of the cursor's row, Enter checks when
 * the check is ready. Any other key leaves the state as it is.
 */
export function pressKey(state: SizeOrderPlayState, card: SizeOrderCard, key: string): SizeOrderPlayState {
  if (key === "Enter") {
    return canCheck(state) ? checkPlay(state, card) : state;
  }
  if (state.solved) {
    return state;
  }
  if (key.startsWith("Arrow")) {
    const at = state.cursor ?? { row: 0, col: 0 };
    if (state.cursor === null) {
      return { ...state, cursor: at };
    }
    const row =
      key === "ArrowUp"
        ? Math.max(0, at.row - 1)
        : key === "ArrowDown"
          ? Math.min(state.taken.length - 1, at.row + 1)
          : at.row;
    const col =
      key === "ArrowLeft"
        ? Math.max(0, at.col - 1)
        : key === "ArrowRight"
          ? Math.min(state.itemCount - 1, at.col + 1)
          : at.col;
    return { ...state, cursor: { row, col } };
  }
  if (state.cursor === null) {
    return state;
  }
  if (key === " ") {
    return tapPicture(state, state.cursor.row, state.cursor.col);
  }
  if (key === "Backspace" || key === "Delete") {
    return setTaken(state, state.cursor.row, state.taken[state.cursor.row].slice(0, -1));
  }
  return state;
}

/** The check button is on for a card with every picture of every row placed that changed since the last check. */
export function canCheck(state: SizeOrderPlayState): boolean {
  return !state.solved && state.dirty && state.taken.every((list) => list.length === state.itemCount);
}

/**
 * Compares the places with the card's answers (`answerOf`). A row is wrong when any picture has another place than
 * the card says; no wrong row solves the card. Not ready (see `canCheck`) → no change.
 */
export function checkPlay(state: SizeOrderPlayState, card: SizeOrderCard): SizeOrderPlayState {
  if (!canCheck(state)) {
    return state;
  }
  const wrong = card.rows.flatMap((row, index) => {
    const answer = answerOf(row);
    return answer.every((place, col) => placeOf(state, index, col) === place) ? [] : [index];
  });
  if (wrong.length > 0) {
    return { ...state, dirty: false, wrong };
  }
  return { ...state, dirty: false, wrong: [], solved: true, cursor: null };
}

/**
 * True while leaving would lose the child's work: a row holds a place and the card is not solved. Only then does
 * leaving the game view ask the parent first.
 */
export function playInProgress(state: SizeOrderPlayState): boolean {
  return !state.solved && state.taken.some((list) => list.length > 0);
}
