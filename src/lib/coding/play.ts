import { codingCommands, walk, type Cell, type CodingCard, type Dir } from "./card.ts";
import { codingLevelById } from "./levels.ts";
import { isFree, step } from "./search.ts";

/**
 * The rules of a coding card solved on screen (PRD US-50, Business Logic "Karty na ekranie"). Pure functions over an
 * immutable state; the game view (`CodingPlay`) keeps the state and draws it. Nothing here is saved anywhere.
 *
 * Zapisz: the child fills the answer boxes (fields) under the grid with arrows, on Poziom 4 with "n →" commands of a
 * number and an arrow, like symbols in sudoku (a stamp, or a field, then a symbol). The example fields are given. The
 * check walks the character along the child's steps and stops it before an obstacle or the edge of the grid. Only
 * fields equal to the card's commands solve the card: on Poziom 4 a longer way to the goal with the same number of
 * fields is wrong (the instruction asks for the shortest way; decision 2026-12-16).
 *
 * Wykonaj: every field is given; the child picks the picture the arrows lead to, as in "Który nie pasuje".
 */

/** Poziom 4: the largest number of a "n →" command (a run on a 10×10 grid has at most 9 steps). */
export const CODING_MAX_COUNT = 9;

/** One answer box. On Poziomy 1–3 `count` is always 1 and is not shown; on Poziom 4 the child sets it. */
export interface CodingField {
  readonly count: number | null;
  readonly dir: Dir | null;
}

/** A palette entry picked as a stamp: an arrow, a number (Poziom 4) or the eraser. */
export type CodingTool =
  | { readonly kind: "dir"; readonly dir: Dir }
  | { readonly kind: "count"; readonly count: number }
  | { readonly kind: "eraser" };

/** Why the character stopped: before an obstacle or the edge on the step of `field`, or after the last field. */
export type CodingStop = { readonly kind: "blocked"; readonly field: number } | { readonly kind: "end" };

/** The result of a Zapisz check: the whole walk at once, so the view can replay it without the rules knowing time. */
export interface CodingWriteCheck {
  readonly mode: "zapisz";
  /** The start, then the cell after every step the character made. */
  readonly cells: readonly Cell[];
  /** The field of every step the character made (`cells[k]` → `cells[k + 1]`). */
  readonly stepField: readonly number[];
  readonly stop: CodingStop;
  /** The first step made off the card's path (another direction, or past its end); `null` when every step is on it. */
  readonly wrongFromStep: number | null;
  /** The framed field: the field of the step that could not be made, else the first field unlike the card's command. */
  readonly framedField: number | null;
}

/** The result of a Wykonaj check. */
export interface CodingFollowCheck {
  readonly mode: "wykonaj";
  /** A right pick: the card's path from the start to the picture; a wrong one: only the start. */
  readonly cells: readonly Cell[];
  /** The picked picture when it is not the one at the end of the path. */
  readonly wrongPick: number | null;
}

export type CodingCheck = CodingWriteCheck | CodingFollowCheck;

export interface CodingPlayState {
  /** The answer boxes in reading order; the example fields (Zapisz) and every field (Wykonaj) hold the card's commands. */
  readonly fields: readonly CodingField[];
  /** The field waiting for a symbol (field, then symbol). */
  readonly selected: number | null;
  /** The stamp: every tapped field gets it. */
  readonly tool: CodingTool | null;
  /** Wykonaj: the picked picture, an index in `card.targets`. */
  readonly pick: number | null;
  /** True until a check and again after any change of a field or the pick: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** The last check; any change of a field or the pick takes it off (the character goes back to the start). */
  readonly check: CodingCheck | null;
}

function isGrouped(card: CodingCard): boolean {
  return codingLevelById(card.level).grouped;
}

function emptyField(card: CodingCard): CodingField {
  return { count: isGrouped(card) ? null : 1, dir: null };
}

/** A field is full with a number and an arrow (Poziomy 1–3: with an arrow, the number is always 1). */
export function isFieldFull(field: CodingField): boolean {
  return field.count !== null && field.dir !== null;
}

/** Whether the field holds anything the child put there; the hidden 1 of Poziomy 1–3 does not count. */
function hasPart(card: CodingCard, field: CodingField): boolean {
  return field.dir !== null || (isGrouped(card) && field.count !== null);
}

/** Zapisz: the first `exampleCells` fields are given; Wykonaj: every field is. Given fields never change. */
export function isGivenField(card: CodingCard, index: number): boolean {
  return card.mode === "wykonaj" || index < codingLevelById(card.level).exampleCells;
}

function isChildField(state: CodingPlayState, card: CodingCard, index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < state.fields.length && !isGivenField(card, index);
}

export function sameTool(a: CodingTool | null, b: CodingTool | null): boolean {
  if (a === null || b === null) {
    return a === b;
  }
  switch (a.kind) {
    case "dir":
      return b.kind === "dir" && a.dir === b.dir;
    case "count":
      return b.kind === "count" && a.count === b.count;
    case "eraser":
      return b.kind === "eraser";
  }
}

/** A number is a tool only on Poziom 4, and only 1–9. */
function toolFits(card: CodingCard, tool: CodingTool): boolean {
  return (
    tool.kind !== "count" ||
    (isGrouped(card) && Number.isInteger(tool.count) && tool.count >= 1 && tool.count <= CODING_MAX_COUNT)
  );
}

/** The field with the tool's part set; with `toggle` the same value clears that part. The eraser clears the field. */
function applyTool(card: CodingCard, field: CodingField, tool: CodingTool, toggle: boolean): CodingField {
  switch (tool.kind) {
    case "eraser":
      return emptyField(card);
    case "dir":
      return { ...field, dir: toggle && field.dir === tool.dir ? null : tool.dir };
    case "count":
      return { ...field, count: toggle && field.count === tool.count ? null : tool.count };
  }
}

/** Writes one child field. A given field, a solved card or an unchanged field leave the state as it is. */
function setField(state: CodingPlayState, card: CodingCard, index: number, field: CodingField): CodingPlayState {
  const current = state.fields[index] as CodingField | undefined;
  if (
    state.solved ||
    current === undefined ||
    !isChildField(state, card, index) ||
    (current.count === field.count && current.dir === field.dir)
  ) {
    return state;
  }
  const fields = [...state.fields];
  fields[index] = field;
  return { ...state, fields, dirty: true, check: null };
}

/** Moves the pick. A solved card or an unchanged pick leave the state as it is. */
function setPick(state: CodingPlayState, pick: number | null): CodingPlayState {
  if (state.solved || state.pick === pick) {
    return state;
  }
  return { ...state, pick, dirty: true, check: null };
}

/**
 * A new game: the example fields (and in Wykonaj every field) hold the card's commands, the rest are empty. In Zapisz
 * the first empty child field is selected from the start, so the child can put in an arrow at once; a tap on it
 * unselects it and the palette then works as a stamp. Wykonaj has no empty field, so nothing is selected.
 */
export function startPlay(card: CodingCard): CodingPlayState {
  const fields = codingCommands(card).map(([count, dir], index): CodingField =>
    isGivenField(card, index) ? { count, dir } : emptyField(card),
  );
  const state: CodingPlayState = {
    fields,
    selected: null,
    tool: null,
    pick: null,
    dirty: true,
    solved: false,
    check: null,
  };
  return { ...state, selected: nextEmptyField(state, card, null) };
}

/**
 * The next child field after `from` that is not full, wrapping to the start (`from` itself comes last); with `from`
 * `null` the search starts at the first field. `null` when every child field is full.
 */
export function nextEmptyField(state: CodingPlayState, card: CodingCard, from: number | null): number | null {
  const count = state.fields.length;
  const first = from === null ? 0 : from + 1;
  for (let offset = 0; offset < count; offset += 1) {
    const index = (first + offset) % count;
    if (!isGivenField(card, index) && !isFieldFull(state.fields[index])) {
      return index;
    }
  }
  return null;
}

/** The first child field after `index` in reading order, full or not; `null` after the last one. */
function nextChildField(card: CodingCard, fields: readonly CodingField[], index: number): number | null {
  for (let next = index + 1; next < fields.length; next += 1) {
    if (!isGivenField(card, next)) {
      return next;
    }
  }
  return null;
}

/**
 * Puts the tool's part into a field once (field, then symbol). A field full after it hands the selection on to the next
 * field that is not full, or to none; a field still missing a part keeps it. A field that was full already is being
 * corrected: an arrow put into it hands the selection to the next child field even when that one is full, so after a
 * wrong check the child writes over the way from the framed field on without tapping each field (past the last one,
 * the next field that is not full); a number or the eraser keeps the selection. The stamp is off afterwards, so a stamp
 * and a selected field are never on at once.
 */
function writeInto(state: CodingPlayState, card: CodingCard, index: number, tool: CodingTool): CodingPlayState {
  const corrected = isFieldFull(state.fields[index]);
  const written = setField(state, card, index, applyTool(card, state.fields[index], tool, false));
  const selected = corrected
    ? tool.kind === "dir"
      ? (nextChildField(card, written.fields, index) ?? nextEmptyField(written, card, index))
      : index
    : isFieldFull(written.fields[index])
      ? nextEmptyField(written, card, index)
      : index;
  if (written.selected === selected && written.tool === null) {
    return written;
  }
  return { ...written, selected, tool: null };
}

/**
 * A tap on a field. A given field never changes. With no stamp the tap selects or unselects the field; the eraser stamp
 * clears it; an arrow or a number stamp sets its part, or clears only that part when the field already holds it.
 */
export function tapField(state: CodingPlayState, card: CodingCard, index: number): CodingPlayState {
  if (state.solved || !isChildField(state, card, index)) {
    return state;
  }
  if (state.tool === null) {
    return { ...state, selected: state.selected === index ? null : index };
  }
  return setField(state, card, index, applyTool(card, state.fields[index], state.tool, true));
}

/**
 * A tap on a palette entry (Zapisz only). With a selected field and no stamp the part goes into that field once (see
 * `writeInto`). Otherwise the tap turns the stamp on, or off when it is already the stamp. A number on Poziomy 1–3
 * does nothing.
 */
export function tapTool(state: CodingPlayState, card: CodingCard, tool: CodingTool): CodingPlayState {
  if (state.solved || card.mode !== "zapisz" || !toolFits(card, tool)) {
    return state;
  }
  if (state.selected !== null && state.tool === null && isChildField(state, card, state.selected)) {
    return writeInto(state, card, state.selected, tool);
  }
  return { ...state, selected: null, tool: sameTool(state.tool, tool) ? null : tool };
}

/** A tap on a picture (Wykonaj only): picks it, moves the pick to it, or takes the pick off when it already holds it. */
export function tapPicture(state: CodingPlayState, card: CodingCard, index: number): CodingPlayState {
  if (
    state.solved ||
    card.mode !== "wykonaj" ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= card.targets.length
  ) {
    return state;
  }
  return setPick(state, state.pick === index ? null : index);
}

const ARROW_DIRS: Readonly<Record<string, Dir>> = { ArrowRight: "R", ArrowLeft: "L", ArrowUp: "U", ArrowDown: "D" };

/** The tool a key writes: an arrow key its arrow, 1–9 a number. */
function keyTool(key: string): CodingTool | null {
  const dir = ARROW_DIRS[key] as Dir | undefined;
  if (dir !== undefined) {
    return { kind: "dir", dir };
  }
  return /^[1-9]$/.test(key) ? { kind: "count", count: Number(key) } : null;
}

function pressWriteKey(state: CodingPlayState, card: CodingCard, key: string): CodingPlayState {
  if (key === "Backspace" || key === "Delete") {
    if (state.selected !== null) {
      return setField(state, card, state.selected, emptyField(card));
    }
    const last = state.fields.findLastIndex((field, index) => !isGivenField(card, index) && hasPart(card, field));
    return last === -1 ? state : { ...setField(state, card, last, emptyField(card)), selected: last, tool: null };
  }
  const tool = keyTool(key);
  if (tool === null || !toolFits(card, tool)) {
    return state;
  }
  const target = state.selected ?? nextEmptyField(state, card, null);
  return target === null || !isChildField(state, card, target) ? state : writeInto(state, card, target, tool);
}

function pressFollowKey(state: CodingPlayState, card: CodingCard, key: string): CodingPlayState {
  const move = key === "ArrowRight" || key === "ArrowDown" ? 1 : key === "ArrowLeft" || key === "ArrowUp" ? -1 : 0;
  if (move === 0 || card.targets.length === 0) {
    return state;
  }
  const pick = state.pick === null ? 0 : Math.min(card.targets.length - 1, Math.max(0, state.pick + move));
  return setPick(state, pick);
}

/**
 * A key on a computer. Zapisz: an arrow key writes its arrow and 1–9 (Poziom 4) its number into the selected field,
 * with none selected into the first field that is not full, then the selection moves on as after a palette tap;
 * Backspace and Delete clear the selected field, with none selected the last child field holding anything, which is
 * then selected. Wykonaj: arrow keys move the pick through the pictures in card order without wrapping (the first
 * arrow picks the first picture). Enter checks when the check is ready. Any other key leaves the state as it is.
 */
export function pressKey(state: CodingPlayState, card: CodingCard, key: string): CodingPlayState {
  if (key === "Enter") {
    return canCheck(state, card) ? checkPlay(state, card) : state;
  }
  if (state.solved) {
    return state;
  }
  return card.mode === "zapisz" ? pressWriteKey(state, card, key) : pressFollowKey(state, card, key);
}

/** The check button is on when every field is full (Zapisz) or a picture is picked (Wykonaj), and changed since a check. */
export function canCheck(state: CodingPlayState, card: CodingCard): boolean {
  if (state.solved || !state.dirty) {
    return false;
  }
  return card.mode === "zapisz" ? state.fields.every(isFieldFull) : state.pick !== null;
}

/** Walks the character along the fields from the start, step by step, until a step would leave the free cells. */
function walkFields(
  fields: readonly CodingField[],
  card: CodingCard,
): Pick<CodingWriteCheck, "cells" | "stepField" | "stop"> {
  const cells: Cell[] = [card.start];
  const stepField: number[] = [];
  for (const [index, { count, dir }] of fields.entries()) {
    if (count === null || dir === null) {
      continue;
    }
    for (let made = 0; made < count; made += 1) {
      const next = step(cells[cells.length - 1], dir);
      if (!isFree(card.blocked, next)) {
        return { cells, stepField, stop: { kind: "blocked", field: index } };
      }
      cells.push(next);
      stepField.push(index);
    }
  }
  return { cells, stepField, stop: { kind: "end" } };
}

function checkWrite(state: CodingPlayState, card: CodingCard): { check: CodingWriteCheck; solved: boolean } {
  const commands = codingCommands(card);
  const unlike = state.fields.findIndex(
    (field, index) => field.count !== commands[index]?.[0] || field.dir !== commands[index]?.[1],
  );
  const solved = state.fields.length === commands.length && unlike === -1;
  const { cells, stepField, stop } = walkFields(state.fields, card);
  const wrongStep = stepField.findIndex(
    (field, made) => made >= card.path.length || state.fields[field].dir !== card.path[made],
  );
  const framedField = stop.kind === "blocked" ? stop.field : unlike === -1 ? null : unlike;
  return {
    check: {
      mode: "zapisz",
      cells,
      stepField,
      stop,
      wrongFromStep: wrongStep === -1 ? null : wrongStep,
      framedField,
    },
    solved,
  };
}

function checkFollow(pick: number, card: CodingCard): { check: CodingFollowCheck; solved: boolean } {
  const solved = card.targets[pick].isGoal;
  return {
    check: { mode: "wykonaj", cells: solved ? walk(card) : [card.start], wrongPick: solved ? null : pick },
    solved,
  };
}

/**
 * Checks the answer. Zapisz: walks the child's steps (see `CodingWriteCheck`); fields equal to the card's commands
 * solve the card, reaching the goal by another way does not; a wrong check selects the framed field (and turns the
 * stamp off), so the child corrects from there. Wykonaj: the picture at the end of the path solves it.
 * Not ready (see `canCheck`) → no change.
 */
export function checkPlay(state: CodingPlayState, card: CodingCard): CodingPlayState {
  if (!canCheck(state, card)) {
    return state;
  }
  const { check, solved } =
    card.mode === "wykonaj" && state.pick !== null ? checkFollow(state.pick, card) : checkWrite(state, card);
  if (!solved) {
    const framed = check.mode === "zapisz" ? check.framedField : null;
    return framed === null
      ? { ...state, dirty: false, check }
      : { ...state, dirty: false, check, selected: framed, tool: null };
  }
  return { ...state, dirty: false, check, solved: true, selected: null, tool: null };
}

/**
 * True while leaving would lose the child's work: a child field holds a part or a picture is picked, and the card is
 * not solved. Only then does leaving the game view ask the parent first.
 */
export function playInProgress(state: CodingPlayState, card: CodingCard): boolean {
  return (
    !state.solved &&
    (state.pick !== null || state.fields.some((field, index) => !isGivenField(card, index) && hasPart(card, field)))
  );
}

/** The card's commands for the `data-answer` attribute: "3R,2D"; on Poziomy 1–3 one step each, "1R,1R,1D". */
export function codingAnswer(card: CodingCard): string {
  return codingCommands(card)
    .map(([count, dir]) => `${count}${dir}`)
    .join(",");
}
