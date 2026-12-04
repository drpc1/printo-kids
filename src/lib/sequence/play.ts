import type { SequenceCard } from "./generate.ts";
import { pick } from "./random.ts";
import { SEQUENCE_NUMBER_MAX, type SequenceItem } from "./rules.ts";
import { SEQUENCE_SHAPES, type SequenceShape } from "./shapes.ts";

/**
 * The rules of a sequence card solved on screen (PRD US-47, Business Logic "Karty na ekranie"). Pure functions over an
 * immutable state; the game view keeps the state and draws it. Nothing here is saved anywhere.
 *
 * A field is named by its row and its index in the row (`{ row, gap }`, `gap` being one of `row.gaps`). Only empty
 * fields take the child's elements. Shapes come from the palette (the card's shapes, eraser last) and never run out.
 * Numbers are not in the palette: a selected empty field whose answer is a number shows the number strip, five
 * consecutive numbers with the right one at a random place, and a number goes in only field-then-number (no stamp),
 * because every number field has its own answer (decision 2026-12-04).
 */

export interface SequenceField {
  readonly row: number;
  /** The index of the field in its row, one of `row.gaps`. */
  readonly gap: number;
}

/** A palette entry picked as a stamp: a shape or the eraser. */
export type SequencePlayTool = SequenceShape | "eraser";

/** Numbers in the number strip. */
export const SEQUENCE_STRIP_LENGTH = 5;

export interface SequencePlayState {
  /** The card's empty fields in reading order: row by row, left to right. */
  readonly fields: readonly SequenceField[];
  /** The child's element per empty field (aligned with `fields`), `null` while empty. */
  readonly entries: readonly (SequenceItem | null)[];
  /** The field waiting for an element (field, then element), also the keyboard cursor. */
  readonly selected: SequenceField | null;
  /** The stamp: every tapped empty field gets it. */
  readonly tool: SequencePlayTool | null;
  /**
   * The number strip per empty field (aligned with `fields`): five consecutive numbers within 1–20 holding the answer,
   * for a field whose answer is a number; `null` for a field whose answer is a shape. Drawn once when the game starts,
   * so selecting the field again shows the same strip.
   */
  readonly numberStrips: readonly (readonly number[] | null)[];
  /** True until a check and again after any change: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Fields whose element differed from the answer at the last check, minus those changed since. */
  readonly wrong: readonly SequenceField[];
}

/** Five consecutive numbers within 1–20 with `answer` at a random place (clamped at the ends of the range). */
function numberStrip(answer: number, random: () => number): number[] {
  const lowest = Math.max(1, answer - (SEQUENCE_STRIP_LENGTH - 1));
  const highest = Math.min(answer, SEQUENCE_NUMBER_MAX - (SEQUENCE_STRIP_LENGTH - 1));
  const start = lowest + pick(random, highest - lowest + 1);
  return Array.from({ length: SEQUENCE_STRIP_LENGTH }, (_, offset) => start + offset);
}

export function startPlay(card: SequenceCard, random: () => number): SequencePlayState {
  const fields = card.rows.flatMap((row, index) => row.gaps.map((gap) => ({ row: index, gap })));
  const numberStrips = fields.map(({ row, gap }) => {
    const answer = card.rows[row].values[gap];
    return typeof answer === "number" ? numberStrip(answer, random) : null;
  });
  return {
    fields,
    entries: fields.map(() => null),
    selected: null,
    tool: null,
    numberStrips,
    dirty: true,
    solved: false,
    wrong: [],
  };
}

/** The card's shapes in catalog order (`SEQUENCE_SHAPES`); the view puts the eraser after them. */
export function sequencePalette(card: SequenceCard): SequenceShape[] {
  const present = new Set(card.rows.flatMap((row) => row.values));
  return SEQUENCE_SHAPES.filter((shape) => present.has(shape));
}

function sameField(a: SequenceField, b: SequenceField): boolean {
  return a.row === b.row && a.gap === b.gap;
}

/** The position of an empty field in `state.fields`, or -1 for a given field or one off the card. */
function fieldIndex(state: SequencePlayState, field: SequenceField): number {
  return state.fields.findIndex((candidate) => sameField(candidate, field));
}

/** The child's element in an empty field, `null` while empty or for a field that is not empty on the card. */
export function sequenceEntry(state: SequencePlayState, field: SequenceField): SequenceItem | null {
  return state.entries[fieldIndex(state, field)] ?? null;
}

/** The number strip to show: the selected field's strip, or `null` with no selection or a shape field selected. */
export function selectedNumberStrip(state: SequencePlayState): readonly number[] | null {
  return state.selected === null ? null : (state.numberStrips[fieldIndex(state, state.selected)] ?? null);
}

/** Writes one empty field. A solved card or an unchanged value leaves the state as it is. */
function setEntry(state: SequencePlayState, index: number, value: SequenceItem | null): SequencePlayState {
  if (state.solved || state.entries[index] === value) {
    return state;
  }
  const entries = [...state.entries];
  entries[index] = value;
  const field = state.fields[index];
  return { ...state, entries, dirty: true, wrong: state.wrong.filter((wrong) => !sameField(wrong, field)) };
}

/**
 * A tap on an empty field. With no stamp the tap selects or unselects the field; the eraser stamp clears it; a shape
 * stamp fills it (also a field whose answer is a number, like a slip on paper), or clears it when it already holds that
 * shape. A given field or a field off the card leaves the state as it is.
 */
export function tapField(state: SequencePlayState, field: SequenceField): SequencePlayState {
  const index = fieldIndex(state, field);
  if (state.solved || index < 0) {
    return state;
  }
  if (state.tool === null) {
    const selected = state.selected !== null && sameField(state.selected, field) ? null : state.fields[index];
    return { ...state, selected };
  }
  if (state.tool === "eraser") {
    return setEntry(state, index, null);
  }
  return setEntry(state, index, state.entries[index] === state.tool ? null : state.tool);
}

/**
 * A tap on a palette entry. With a selected field and no stamp the shape (or the eraser) goes into that field once and
 * the field is unselected. Otherwise the tap turns the stamp on, or off when it is already the stamp.
 */
export function tapTool(state: SequencePlayState, tool: SequencePlayTool): SequencePlayState {
  if (state.solved) {
    return state;
  }
  if (state.selected !== null && state.tool === null) {
    const written = setEntry(state, fieldIndex(state, state.selected), tool === "eraser" ? null : tool);
    return { ...written, selected: null };
  }
  return { ...state, selected: null, tool: state.tool === tool ? null : tool };
}

/**
 * A tap on a number of the strip: the number goes into the selected field once and the field is unselected. Without a
 * selected field with a strip, or for a number outside its strip, nothing changes.
 */
export function tapNumber(state: SequencePlayState, value: number): SequencePlayState {
  const strip = selectedNumberStrip(state);
  if (state.solved || state.selected === null || !strip?.includes(value)) {
    return state;
  }
  return { ...setEntry(state, fieldIndex(state, state.selected), value), selected: null };
}

/** The empty field an arrow moves the cursor to; the cursor stops at the first and the last field and never wraps. */
function moved(state: SequencePlayState, from: SequenceField, key: string): SequenceField | null {
  const index = fieldIndex(state, from);
  const last = state.fields.length - 1;
  switch (key) {
    case "ArrowLeft":
      return state.fields[Math.max(0, index - 1)];
    case "ArrowRight":
      return state.fields[Math.min(last, index + 1)];
    case "ArrowUp":
    case "ArrowDown": {
      const rows = state.fields.map((field) => field.row);
      const row =
        key === "ArrowUp"
          ? Math.max(-1, ...rows.filter((candidate) => candidate < from.row))
          : Math.min(Infinity, ...rows.filter((candidate) => candidate > from.row));
      if (!Number.isFinite(row) || row < 0) {
        return from;
      }
      // The nearest empty field of that row; on a tie the left one.
      return state.fields
        .filter((field) => field.row === row)
        .reduce((best, field) => (Math.abs(field.gap - from.gap) < Math.abs(best.gap - from.gap) ? field : best));
    }
    default:
      return null;
  }
}

/**
 * A key on a computer: arrows move the cursor between empty fields (left and right to the previous and next empty field
 * in reading order, up and down to the nearest empty field of the row above or below; the first arrow picks the first
 * empty field; no wrapping) and turn a stamp off. Digits 1–9 put the Nth number of the strip into the selected field
 * when it has a strip, otherwise the Nth palette shape; Backspace and Delete clear it; Enter checks when the check is
 * ready. A digit keeps the field selected. Any other key leaves the state as it is.
 */
export function pressKey(state: SequencePlayState, card: SequenceCard, key: string): SequencePlayState {
  if (key === "Enter") {
    return canCheck(state) ? checkPlay(state, card) : state;
  }
  if (state.solved || state.fields.length === 0) {
    return state;
  }
  const target = moved(state, state.selected ?? state.fields[0], key);
  if (target !== null) {
    // The keyboard takes over: an arrow turns the stamp off, so a stamp and a cursor are never on at once.
    return { ...state, tool: null, selected: state.selected === null ? state.fields[0] : target };
  }
  if (state.selected === null) {
    return state;
  }
  const index = fieldIndex(state, state.selected);
  if (key === "Backspace" || key === "Delete") {
    return setEntry(state, index, null);
  }
  if (/^[1-9]$/.test(key)) {
    const position = Number(key) - 1;
    const strip = state.numberStrips[index];
    const value = (strip === null ? sequencePalette(card)[position] : strip[position]) as SequenceItem | undefined;
    return value === undefined ? state : setEntry(state, index, value);
  }
  return state;
}

/** The check button is on when every empty field holds an element and something changed since the last check. */
export function canCheck(state: SequencePlayState): boolean {
  return !state.solved && state.dirty && state.entries.every((entry) => entry !== null);
}

/** Compares the empty fields with the card's answers. No wrong field solves the card. Not ready (see `canCheck`) → no change. */
export function checkPlay(state: SequencePlayState, card: SequenceCard): SequencePlayState {
  if (!canCheck(state)) {
    return state;
  }
  const wrong = state.fields.filter(({ row, gap }, index) => state.entries[index] !== card.rows[row].values[gap]);
  if (wrong.length > 0) {
    return { ...state, dirty: false, wrong };
  }
  return { ...state, dirty: false, wrong: [], solved: true, selected: null, tool: null };
}

/**
 * True while leaving would lose the child's work: an empty field holds an element and the card is not solved. Only
 * then does leaving the game view ask the parent first.
 */
export function playInProgress(state: SequencePlayState): boolean {
  return !state.solved && state.entries.some((entry) => entry !== null);
}
