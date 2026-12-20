import { answerOf, type SizeOrderCard } from "./card.ts";

/**
 * The rules of an "Od najmniejszego" card solved on screen (PRD US-46, Business Logic "Karty na ekranie"). Pure
 * functions over an immutable state; the game view (`SizeOrderPlay`) keeps the state and draws it. Nothing here is
 * saved anywhere.
 *
 * Rows are indexed top to bottom. A row's pictures start in the order they stand on the card; the child drags a
 * picture to another place in its row and the others shift to make room (an insertion, not a swap). The order the
 * pictures end up in, left to right, is the child's answer: there is no palette, no digit and no answer field, because
 * the child does not write.
 */

export interface SizeOrderCursor {
  readonly row: number;
  /** A position in the row's current order, not a picture index. */
  readonly col: number;
}

export interface SizeOrderPlayState {
  /** Pictures per row. */
  readonly itemCount: number;
  /** Per row, the indices of the card's pictures (their order on the card) in the order they stand on screen. */
  readonly order: readonly (readonly number[])[];
  /** Per row, whether the child moved a picture of it at least once. */
  readonly moved: readonly boolean[];
  /** The keyboard cursor, `null` until a key is used (or after a drag moved a picture). */
  readonly cursor: SizeOrderCursor | null;
  /** True while the picture under the cursor is picked up with Space and arrows move it. */
  readonly lifted: boolean;
  /** True until a check and again after any change of a row: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Rows whose order differed from the answer at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

export function startPlay(card: SizeOrderCard): SizeOrderPlayState {
  const itemCount = card.rows[0]?.heights.length ?? 0;
  return {
    itemCount,
    order: card.rows.map(() => Array.from({ length: itemCount }, (_, index) => index)),
    moved: card.rows.map(() => false),
    cursor: null,
    lifted: false,
    dirty: true,
    solved: false,
    wrong: [],
  };
}

function inRange(state: SizeOrderPlayState, row: number, ...positions: number[]): boolean {
  return (
    !state.solved &&
    row >= 0 &&
    row < state.order.length &&
    positions.every((at) => Number.isInteger(at) && at >= 0 && at < state.itemCount)
  );
}

/** Inserts the picture at position `from` at position `to`; the pictures in between shift by one. */
function insertAt(state: SizeOrderPlayState, row: number, from: number, to: number): SizeOrderPlayState {
  const list = [...state.order[row]];
  const [picture] = list.splice(from, 1);
  list.splice(to, 0, picture);
  const order = [...state.order];
  order[row] = list;
  const moved = [...state.moved];
  moved[row] = true;
  return { ...state, order, moved, dirty: true, wrong: state.wrong.filter((index) => index !== row) };
}

/**
 * A drag: the picture at position `from` of a row is inserted at position `to` and the pictures in between shift by
 * one. The same place, a position or row out of range and a solved card change nothing. A drag takes over from the
 * keyboard, so the cursor and the lifted picture are dropped.
 */
export function moveInRow(state: SizeOrderPlayState, row: number, from: number, to: number): SizeOrderPlayState {
  if (!inRange(state, row, from, to) || from === to) {
    return state;
  }
  return { ...insertAt(state, row, from, to), cursor: null, lifted: false };
}

/**
 * A key on a computer: arrows move the cursor (the first arrow puts it on the first picture; no wrapping); Space picks
 * up the picture under the cursor and drops it again; while one is picked up, Left and Right move it one place in its
 * row and Up and Down drop it and move the cursor to the next row; Enter checks when the check is ready. Any other key
 * leaves the state as it is.
 */
export function pressKey(state: SizeOrderPlayState, card: SizeOrderCard, key: string): SizeOrderPlayState {
  if (key === "Enter") {
    return canCheck(state) ? checkPlay(state, card) : state;
  }
  if (state.solved) {
    return state;
  }
  if (key.startsWith("Arrow")) {
    if (state.cursor === null) {
      return { ...state, cursor: { row: 0, col: 0 }, lifted: false };
    }
    const { row, col } = state.cursor;
    const step = key === "ArrowLeft" ? -1 : key === "ArrowRight" ? 1 : 0;
    if (state.lifted && step !== 0) {
      const to = col + step;
      if (to < 0 || to >= state.itemCount) {
        return state;
      }
      return { ...insertAt(state, row, col, to), cursor: { row, col: to } };
    }
    if (step !== 0) {
      return { ...state, cursor: { row, col: Math.min(state.itemCount - 1, Math.max(0, col + step)) } };
    }
    if (key === "ArrowUp" || key === "ArrowDown") {
      const next = key === "ArrowUp" ? Math.max(0, row - 1) : Math.min(state.order.length - 1, row + 1);
      return { ...state, cursor: { row: next, col }, lifted: false };
    }
    return state;
  }
  if (key === " " && state.cursor !== null) {
    return { ...state, lifted: !state.lifted };
  }
  return state;
}

/**
 * The check button is on once a picture of any row was moved and something changed since the last check. No row stands
 * in order on a card (`row-already-ordered`), so a row left alone is simply wrong when checked; the child is not made to
 * touch every row first.
 */
export function canCheck(state: SizeOrderPlayState): boolean {
  return !state.solved && state.dirty && state.moved.some(Boolean);
}

/**
 * Compares the order of every row with the card's answers (`answerOf`): a row is right when its pictures, read left to
 * right, have the places 1, 2, 3…. A row with any other order is wrong; no wrong row solves the card. Not ready (see
 * `canCheck`) → no change.
 */
export function checkPlay(state: SizeOrderPlayState, card: SizeOrderCard): SizeOrderPlayState {
  if (!canCheck(state)) {
    return state;
  }
  const wrong = card.rows.flatMap((row, index) => {
    const answer = answerOf(row);
    return state.order[index].every((picture, position) => answer[picture] === position + 1) ? [] : [index];
  });
  if (wrong.length > 0) {
    return { ...state, dirty: false, wrong };
  }
  return { ...state, dirty: false, wrong: [], solved: true, cursor: null, lifted: false };
}

/**
 * True while leaving would lose the child's work: a row was moved and the card is not solved. Only then does leaving
 * the game view ask the parent first.
 */
export function playInProgress(state: SizeOrderPlayState): boolean {
  return !state.solved && state.moved.some(Boolean);
}
