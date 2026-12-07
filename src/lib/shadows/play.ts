import { answerOf, type ShadowsCard } from "./card.ts";

/**
 * The rules of a "Cienie" card solved on screen (PRD US-48, Business Logic "Karty na ekranie"). Pure functions over an
 * immutable state; the game view (`ShadowsPlay`) keeps the state and draws it. Nothing here is saved anywhere.
 *
 * Pictures stand in the left column, shadows in the right one, both indexed top to bottom as on the card. The child
 * draws a line (kreska) with two taps: a dot on one side, then a dot on the other. Every dot has at most one line. The
 * eraser (Gumka) is a tool the child picks: while it is on, a tap on a dot takes that dot's line off.
 */

export type ShadowsSide = "picture" | "shadow";

/** A dot of the board: the picture or the shadow of row `row`. */
export interface ShadowsDot {
  readonly side: ShadowsSide;
  readonly row: number;
}

export interface ShadowsPlayState {
  /** For every picture, the row of the shadow its line goes to, `null` while it has none. */
  readonly links: readonly (number | null)[];
  /** The first of the two taps of a line, waiting for a dot on the other side. */
  readonly selected: ShadowsDot | null;
  /** The keyboard cursor, `null` until an arrow key is used. Taps do not move it. */
  readonly cursor: ShadowsDot | null;
  /** True while the eraser is picked: a tap on a dot takes its line off instead of starting one. */
  readonly eraser: boolean;
  /** True until a check and again after any change of a line: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Pictures whose line went to a wrong shadow at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

export function startPlay(card: ShadowsCard): ShadowsPlayState {
  return {
    links: card.pictures.map(() => null),
    selected: null,
    cursor: null,
    eraser: false,
    dirty: true,
    solved: false,
    wrong: [],
  };
}

function sameDot(a: ShadowsDot | null, b: ShadowsDot): boolean {
  return a !== null && a.side === b.side && a.row === b.row;
}

function onBoard(state: ShadowsPlayState, dot: ShadowsDot): boolean {
  return Number.isInteger(dot.row) && dot.row >= 0 && dot.row < state.links.length;
}

/** The picture whose line ends at `dot`, or `null` when the dot has no line or is off the board. */
export function linkedPicture(state: ShadowsPlayState, dot: ShadowsDot): number | null {
  if (!onBoard(state, dot)) {
    return null;
  }
  if (dot.side === "picture") {
    return state.links[dot.row] === null ? null : dot.row;
  }
  const picture = state.links.indexOf(dot.row);
  return picture === -1 ? null : picture;
}

/**
 * Sets the line of `picture` to `shadow` (or takes it off with `null`). A shadow that already had a line to another
 * picture loses it first, so no two pictures share one shadow. Both touched pictures leave `wrong`.
 */
function setLink(state: ShadowsPlayState, picture: number, shadow: number | null): ShadowsPlayState {
  if (state.links[picture] === shadow) {
    return state;
  }
  const links = [...state.links];
  const previous = shadow === null ? -1 : links.indexOf(shadow);
  if (previous !== -1) {
    links[previous] = null;
  }
  links[picture] = shadow;
  return {
    ...state,
    links,
    dirty: true,
    wrong: state.wrong.filter((index) => index !== picture && index !== previous),
  };
}

/** Takes off the line that ends at `dot`; a dot without a line leaves the state as it is. */
function unlink(state: ShadowsPlayState, dot: ShadowsDot): ShadowsPlayState {
  const picture = linkedPicture(state, dot);
  return picture === null ? state : setLink(state, picture, null);
}

/** A tap on the eraser: picks it, or puts it down when it is already picked. Any half-made line is dropped. */
export function tapEraser(state: ShadowsPlayState): ShadowsPlayState {
  if (state.solved) {
    return state;
  }
  return { ...state, eraser: !state.eraser, selected: null };
}

/**
 * A tap on a picture or a shadow (the whole half row). With the eraser picked, the dot loses its line (a dot without
 * one stays as it is, and nothing is selected). With nothing selected, a dot with a line loses it and a dot
 * without one is selected. With a selected dot: the same dot is unselected, another dot on the same side takes the
 * selection, and a dot on the other side gets the line from the selected dot (taking it over from the dot's old line).
 */
export function tapDot(state: ShadowsPlayState, dot: ShadowsDot): ShadowsPlayState {
  if (state.solved || !onBoard(state, dot)) {
    return state;
  }
  if (state.eraser) {
    return unlink(state, dot);
  }
  const { selected } = state;
  if (selected === null) {
    if (linkedPicture(state, dot) !== null) {
      return unlink(state, dot);
    }
    return { ...state, selected: dot };
  }
  if (sameDot(selected, dot)) {
    return { ...state, selected: null };
  }
  if (selected.side === dot.side) {
    return { ...state, selected: dot };
  }
  const picture = dot.side === "picture" ? dot.row : selected.row;
  const shadow = dot.side === "shadow" ? dot.row : selected.row;
  return { ...setLink(state, picture, shadow), selected: null };
}

/**
 * A key on a computer: the first arrow puts the cursor on the first picture; ↑ and ↓ move it in its column, ← and →
 * move it to the picture or the shadow of the same row (no wrapping). Space taps the cursor's dot, Backspace and
 * Delete take its line off, Enter checks when the check is ready. Any other key leaves the state as it is.
 */
export function pressKey(state: ShadowsPlayState, card: ShadowsCard, key: string): ShadowsPlayState {
  if (key === "Enter") {
    return canCheck(state) ? checkPlay(state, card) : state;
  }
  if (state.solved) {
    return state;
  }
  if (key.startsWith("Arrow")) {
    if (state.cursor === null) {
      return { ...state, cursor: { side: "picture", row: 0 } };
    }
    const at = state.cursor;
    const lastRow = state.links.length - 1;
    const row =
      key === "ArrowUp" ? Math.max(0, at.row - 1) : key === "ArrowDown" ? Math.min(lastRow, at.row + 1) : at.row;
    const side: ShadowsSide = key === "ArrowLeft" ? "picture" : key === "ArrowRight" ? "shadow" : at.side;
    return { ...state, cursor: { side, row } };
  }
  if (state.cursor === null) {
    return state;
  }
  if (key === " ") {
    return tapDot(state, state.cursor);
  }
  if (key === "Backspace" || key === "Delete") {
    return unlink(state, state.cursor);
  }
  return state;
}

/** The check button is on for a card with a line from every picture that changed since the last check. */
export function canCheck(state: ShadowsPlayState): boolean {
  return !state.solved && state.dirty && state.links.every((link) => link !== null);
}

/** Compares the lines with the card's answer. No wrong line solves the card. Not ready (see `canCheck`) → no change. */
export function checkPlay(state: ShadowsPlayState, card: ShadowsCard): ShadowsPlayState {
  if (!canCheck(state)) {
    return state;
  }
  const answer = answerOf(card);
  const wrong = state.links.flatMap((link, picture) => (link !== answer[picture] ? [picture] : []));
  if (wrong.length > 0) {
    return { ...state, dirty: false, selected: null, wrong };
  }
  return { ...state, dirty: false, selected: null, wrong: [], solved: true, cursor: null, eraser: false };
}

/**
 * True while leaving would lose the child's work: some picture has a line and the card is not solved. Only then does
 * leaving the game view ask the parent first.
 */
export function playInProgress(state: ShadowsPlayState): boolean {
  return !state.solved && state.links.some((link) => link !== null);
}
