import { eraseDigit as erasedText, typeDigit as typedText } from "../play/digit-entry.ts";
import type { MathCrosswordCard } from "./card.ts";

/**
 * The rules of a math crossword solved on screen (PRD US-52, Business Logic "Karty na ekranie"). Pure functions over an
 * immutable state; the game view keeps the state and draws it. Nothing here is saved anywhere.
 *
 * An empty field is named by the id of its number cell (one of `card.blanks`). A tap selects an empty field and the
 * digit keypad writes into it (`src/lib/play/digit-entry.ts`): at most three digits, a lone leading zero replaced by the
 * next digit. Selecting a field that already holds a number arms `replace`, so the first digit replaces the whole
 * number. "Gotowe", a tap on the selected field or outside the empty fields ends the entry; a tap on another empty
 * field ends it and selects that one. The field never moves on by itself.
 */

export interface MathCrosswordPlayState {
  /** Ids of the card's empty fields in reading order: row by row, left to right. */
  readonly blanks: readonly number[];
  /** The child's digits per empty field (aligned with `blanks`), `""` while empty. */
  readonly entries: readonly string[];
  /** The empty field the keypad writes into, also the keyboard cursor. */
  readonly selected: number | null;
  /** The selected field held a number when it was selected: the first digit replaces it. */
  readonly replace: boolean;
  /** True until a check and again after any change: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Ids of the fields whose number differed from the answer at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

/** Where each number cell stands, by id. */
function positions(card: MathCrosswordCard): Map<number, { row: number; col: number }> {
  const byId = new Map<number, { row: number; col: number }>();
  for (const cell of card.cells) {
    if (cell.kind === "num") {
      byId.set(cell.id, { row: cell.row, col: cell.col });
    }
  }
  return byId;
}

export function startPlay(card: MathCrosswordCard): MathCrosswordPlayState {
  const at = positions(card);
  const place = (id: number) => at.get(id) ?? { row: 0, col: 0 };
  const blanks = [...card.blanks].sort((a, b) => place(a).row - place(b).row || place(a).col - place(b).col);
  return {
    blanks,
    entries: blanks.map(() => ""),
    selected: null,
    replace: false,
    dirty: true,
    solved: false,
    wrong: [],
  };
}

/** The child's digits in an empty field, `""` while empty or for an id that is not an empty field. */
export function entryOf(state: MathCrosswordPlayState, id: number): string {
  return state.entries[state.blanks.indexOf(id)] ?? "";
}

/** Selects an empty field; `replace` is armed when it already holds a number. */
function select(state: MathCrosswordPlayState, id: number | null): MathCrosswordPlayState {
  return { ...state, selected: id, replace: id !== null && entryOf(state, id) !== "" };
}

/** Writes the selected field's digits. A solved card or an unchanged text leaves the entries as they are. */
function setSelected(state: MathCrosswordPlayState, text: string): MathCrosswordPlayState {
  const index = state.selected === null ? -1 : state.blanks.indexOf(state.selected);
  if (state.solved || index < 0 || state.entries[index] === text) {
    return state;
  }
  const entries = [...state.entries];
  entries[index] = text;
  return { ...state, entries, dirty: true, wrong: state.wrong.filter((id) => id !== state.selected) };
}

/**
 * A tap on an empty field: selects it (ending the entry in another field), or unselects it when it is the selected one.
 * A tap on anything that is not an empty field, or on a solved card, leaves the state as it is.
 */
export function tapBlank(state: MathCrosswordPlayState, id: number): MathCrosswordPlayState {
  if (state.solved || !state.blanks.includes(id)) {
    return state;
  }
  return select(state, state.selected === id ? null : id);
}

/** A tap outside the empty fields (a given cell, a gap, the board's background): ends the entry. */
export function tapOutside(state: MathCrosswordPlayState): MathCrosswordPlayState {
  return state.selected === null ? state : select(state, null);
}

/** A digit key: writes into the selected field (see `typeDigit` in `digit-entry.ts`). No selection → no change. */
export function typeDigit(state: MathCrosswordPlayState, digit: string): MathCrosswordPlayState {
  if (state.solved || state.selected === null || !/^[0-9]$/.test(digit)) {
    return state;
  }
  const written = setSelected(state, typedText(entryOf(state, state.selected), digit, state.replace));
  return { ...written, replace: false };
}

/** The backspace key: removes the last digit of the selected field and disarms `replace`. No selection → no change. */
export function eraseDigit(state: MathCrosswordPlayState): MathCrosswordPlayState {
  if (state.solved || state.selected === null) {
    return state;
  }
  const written = setSelected(state, erasedText(entryOf(state, state.selected)));
  return { ...written, replace: false };
}

/** "Gotowe": ends the entry, no field stays selected. */
export function finishEntry(state: MathCrosswordPlayState): MathCrosswordPlayState {
  return tapOutside(state);
}

/** The empty field an arrow moves the cursor to; the cursor stops at the first and the last field and never wraps. */
function moved(state: MathCrosswordPlayState, card: MathCrosswordCard, from: number, key: string): number | null {
  const index = state.blanks.indexOf(from);
  const last = state.blanks.length - 1;
  switch (key) {
    case "ArrowLeft":
      return state.blanks[Math.max(0, index - 1)];
    case "ArrowRight":
      return state.blanks[Math.min(last, index + 1)];
    case "ArrowUp":
    case "ArrowDown": {
      const at = positions(card);
      const place = (id: number) => at.get(id) ?? { row: 0, col: 0 };
      const origin = place(from);
      const rows = state.blanks.map((id) => place(id).row);
      const row =
        key === "ArrowUp"
          ? Math.max(-1, ...rows.filter((candidate) => candidate < origin.row))
          : Math.min(Infinity, ...rows.filter((candidate) => candidate > origin.row));
      if (!Number.isFinite(row) || row < 0) {
        return from;
      }
      // The nearest empty field of that row by column; on a tie the left one (fields are in reading order).
      return state.blanks
        .filter((id) => place(id).row === row)
        .reduce((best, id) =>
          Math.abs(place(id).col - origin.col) < Math.abs(place(best).col - origin.col) ? id : best,
        );
    }
    default:
      return null;
  }
}

/**
 * A key on a computer, the same as the digit keypad: digits 0–9 and Backspace (or Delete) write into the selected field;
 * Enter ends the entry ("gotowe") with a field selected, otherwise checks when the check is ready. Arrows move the
 * cursor between empty fields: left and right to the previous and next field in reading order, up and down to the
 * nearest field by column in the nearest row above or below that has one; the first arrow selects the first field; no
 * wrapping. Any other key leaves the state as it is.
 */
export function pressKey(state: MathCrosswordPlayState, card: MathCrosswordCard, key: string): MathCrosswordPlayState {
  if (key === "Enter") {
    if (state.selected !== null) {
      return finishEntry(state);
    }
    return canCheck(state) ? checkPlay(state, card) : state;
  }
  if (state.solved || state.blanks.length === 0) {
    return state;
  }
  if (state.selected === null) {
    return moved(state, card, state.blanks[0], key) === null ? state : select(state, state.blanks[0]);
  }
  const target = moved(state, card, state.selected, key);
  if (target !== null) {
    return target === state.selected ? state : select(state, target);
  }
  if (key === "Backspace" || key === "Delete") {
    return eraseDigit(state);
  }
  return typeDigit(state, key);
}

/** The check button is on when every empty field holds a number and something changed since the last check. */
export function canCheck(state: MathCrosswordPlayState): boolean {
  return !state.solved && state.dirty && state.entries.every((entry) => entry !== "");
}

/**
 * Compares the empty fields with the card's one solution (`card.values`). No wrong field solves the card and unselects
 * the field. Not ready (see `canCheck`) → no change.
 */
export function checkPlay(state: MathCrosswordPlayState, card: MathCrosswordCard): MathCrosswordPlayState {
  if (!canCheck(state)) {
    return state;
  }
  const wrong = state.blanks.filter((id, index) => Number(state.entries[index]) !== card.values[id]);
  if (wrong.length > 0) {
    return { ...state, dirty: false, wrong };
  }
  return { ...state, dirty: false, wrong: [], solved: true, selected: null, replace: false };
}

/**
 * True while leaving would lose the child's work: an empty field holds a number and the card is not solved. Only then
 * does leaving the game view ask the parent first.
 */
export function playInProgress(state: MathCrosswordPlayState): boolean {
  return !state.solved && state.entries.some((entry) => entry !== "");
}
