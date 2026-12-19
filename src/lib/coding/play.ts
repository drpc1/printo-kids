import { gridTapTarget, type BoardPoint } from "../play/grid-path.ts";
import { codingCommands, walk, type Cell, type CodingCard, type Dir } from "./card.ts";
import { codingLevelById } from "./levels.ts";
import { isFree, step } from "./search.ts";

/**
 * The rules of a coding card solved on screen (PRD US-50, Business Logic "Karty na ekranie"). Pure functions over an
 * immutable state; the game view (`CodingPlay`) keeps the state and draws it. Nothing here is saved anywhere.
 *
 * Zapisz: the child fills the answer boxes (fields) under the grid with arrows, on Poziom 4 with "n →" commands of a
 * number and an arrow, like symbols in sudoku (a stamp, or a field, then a symbol). The example fields are given. The
 * check lets the character walk the child's fields (`CodingWriteCheck`, replayed by the view), and compares every
 * field with the card's command and marks every field that differs (`wrong`), so the child sees all of them at once. Only fields equal to the card's commands solve the card: on
 * Poziom 4 a longer way to the goal with the same number of fields is wrong (the instruction asks for the shortest way;
 * decision 2026-12-16).
 *
 * Wykonaj: every field is given and the child leads the character over the grid cell by cell (the child's route,
 * `CodingPlayState.route`), reading the arrows. A tap on a free cell next to the end of the route (no diagonals, no
 * obstacle, no cell the route already visited) adds it; a tap on an earlier cell of the route cuts the route back to it
 * (no eraser, no undo button). The route has at most as many steps as the card's path. While playing nothing is judged,
 * so the route may go anywhere the rules allow. The check is on once the route has every step; only the card's own path
 * (`walk(card)`) solves the card, another way to the same picture does not. A wrong check keeps the first cell of the
 * route off the card's path (`wrongFrom`).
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

/** The result of a Zapisz check: the character's walk along the child's fields; the wrong fields are `CodingPlayState.wrong`. */
export interface CodingWriteCheck {
  readonly mode: "zapisz";
  /**
   * The whole walk at once, so the view can replay it without the rules knowing time: the start, then the cell after
   * every step the child's fields make, until a step that would enter an obstacle or leave the grid (the character
   * stops before it). The wrong fields are `CodingPlayState.wrong`, whatever the walk.
   */
  readonly cells: readonly Cell[];
}

/** The result of a Wykonaj check. The character already stands on the end of the child's route; `wrongFrom` says where it left the card's path. */
export interface CodingFollowCheck {
  readonly mode: "wykonaj";
}

export type CodingCheck = CodingWriteCheck | CodingFollowCheck;

export interface CodingPlayState {
  /** The answer boxes in reading order; the example fields (Zapisz) and every field (Wykonaj) hold the card's commands. */
  readonly fields: readonly CodingField[];
  /** The field waiting for a symbol (field, then symbol). */
  readonly selected: number | null;
  /** The stamp: every tapped field gets it. */
  readonly tool: CodingTool | null;
  /**
   * Wykonaj: the child's route (droga dziecka): cells from `card.start` to its end in the order the child chose them,
   * none twice, none an obstacle, at most `card.path.length + 1` of them. Zapisz: only the start.
   */
  readonly route: readonly Cell[];
  /**
   * Wykonaj: the first cell of the route off the card's path at the last check (framed on the board), `null` when
   * there is none or it was cut off the route since.
   */
  readonly wrongFrom: Cell | null;
  /**
   * Zapisz: the child fields that differed from the card's command at the last check, minus those changed since (the
   * others keep their mark while the child corrects).
   */
  readonly wrong: readonly number[];
  /** True until a check and again after any change of a field or the route: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** The last check; any change of a field or the route takes it off. */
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
  return { ...state, fields, wrong: state.wrong.filter((mark) => mark !== index), dirty: true, check: null };
}

function sameCell(a: Cell, b: Cell): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

/** The last cell of the child's route. */
function routeEnd(state: CodingPlayState): Cell {
  return state.route[state.route.length - 1];
}

/** The most cells a route has: the start and one for every step of the card's path. */
function maxRoute(card: CodingCard): number {
  return card.path.length + 1;
}

/** The cells next to the end of the route (up, down, left, right) that a tap adds: free, not visited, and only while the route can grow. */
function freeNext(state: CodingPlayState, card: CodingCard): Cell[] {
  if (state.route.length >= maxRoute(card)) {
    return [];
  }
  const end = routeEnd(state);
  return (["U", "D", "L", "R"] as const)
    .map((dir) => step(end, dir))
    .filter((cell) => isFree(card.blocked, cell) && !state.route.some((visited) => sameCell(visited, cell)));
}

/** Cuts the route back so that it ends at `index`; the framed cell goes when it falls off the route. */
function cutTo(state: CodingPlayState, index: number): CodingPlayState {
  const route = state.route.slice(0, index + 1);
  const framed = state.wrongFrom;
  const wrongFrom = framed !== null && route.some((cell) => sameCell(cell, framed)) ? framed : null;
  return { ...state, route, wrongFrom, dirty: true, check: null };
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
    route: [card.start],
    wrongFrom: null,
    wrong: [],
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

/** The first wrong field after `index` in reading order; `null` after the last one. */
function nextWrongField(state: CodingPlayState, index: number): number | null {
  return state.wrong.find((mark) => mark > index) ?? null;
}

/**
 * Puts the tool's part into a field once (field, then symbol). A field full after it hands the selection on to the next
 * field that is not full, or to none; a field still missing a part keeps it. A field that was full already is being
 * corrected: an arrow put into it hands the selection to the next wrong field of the last check (none left: the next
 * field that is not full), so after a wrong check the child writes over the wrong fields without tapping each one and
 * without touching the right ones. With no wrong field marked it goes to the next child field even when that one is
 * full. A number or the eraser keeps the selection. The stamp is off afterwards, so a stamp and a selected field are
 * never on at once.
 * A field that was empty (the child cleared a wrong one to write it again) and is full after the write behaves the same
 * way while other wrong fields are marked: the selection goes to the next wrong field, not past them to an empty one.
 */
function writeInto(state: CodingPlayState, card: CodingCard, index: number, tool: CodingTool): CodingPlayState {
  const corrected = isFieldFull(state.fields[index]);
  const written = setField(state, card, index, applyTool(card, state.fields[index], tool, false));
  const marked = state.wrong.some((mark) => mark !== index);
  const selected = corrected
    ? tool.kind === "dir"
      ? marked
        ? (nextWrongField(state, index) ?? nextEmptyField(written, card, index))
        : (nextChildField(card, written.fields, index) ?? nextEmptyField(written, card, index))
      : index
    : isFieldFull(written.fields[index])
      ? marked
        ? (nextWrongField(state, index) ?? nextEmptyField(written, card, index))
        : nextEmptyField(written, card, index)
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

/**
 * A tap on a cell (Wykonaj only; a finger moving onto one counts too). An earlier cell of the route cuts the route back
 * to it. A free cell next to the end adds it, unless the route has every step already. The end itself, an obstacle, a
 * cell off the grid and any other cell leave the state as it is. A solved card takes no taps.
 */
export function tapRoute(state: CodingPlayState, card: CodingCard, cell: Cell): CodingPlayState {
  if (state.solved || card.mode !== "wykonaj") {
    return state;
  }
  const index = state.route.findIndex((visited) => sameCell(visited, cell));
  if (index === state.route.length - 1) {
    return state;
  }
  if (index !== -1) {
    return cutTo(state, index);
  }
  if (!freeNext(state, card).some((free) => sameCell(free, cell))) {
    return state;
  }
  return { ...state, route: [...state.route, cell], dirty: true, check: null };
}

/**
 * The cell a tap at `point` means (a tap with slack, stuknięcie z zapasem; see `gridTapTarget`): the cell under the
 * point when it is on the route or a free cell next to the end, otherwise the free cell next to the end nearest the
 * point when the point lies within 1.5 cells of the end. `null` off the grid or outside Wykonaj. The cell under the
 * point may be an obstacle or a cell too far from the end; `tapRoute` leaves those alone.
 */
export function routeTarget(state: CodingPlayState, card: CodingCard, point: BoardPoint): Cell | null {
  if (card.mode !== "wykonaj") {
    return null;
  }
  const { cols, rows } = codingLevelById(card.level);
  const toIndex = (cell: Cell): number => cell[1] * cols + cell[0];
  const index = gridTapTarget(point, cols, rows, state.route.map(toIndex), freeNext(state, card).map(toIndex));
  return index === null ? null : [index % cols, Math.floor(index / cols)];
}

/**
 * Wykonaj: how many of the first fields (arrows, on Poziom 4 "n →" commands) the route has done: a field counts once
 * every step of its command is made, so on Poziom 4 "3 →" counts after three steps. The count follows the length of
 * the route only; it says nothing about whether the route is right. Zapisz: 0.
 */
export function doneFields(state: CodingPlayState, card: CodingCard): number {
  if (card.mode !== "wykonaj") {
    return 0;
  }
  let steps = state.route.length - 1;
  let done = 0;
  for (const [count] of codingCommands(card)) {
    if (steps < count) {
      break;
    }
    steps -= count;
    done += 1;
  }
  return done;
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
  if (key === "Backspace" || key === "Delete") {
    return state.route.length > 1 ? cutTo(state, state.route.length - 2) : state;
  }
  const dir = ARROW_DIRS[key] as Dir | undefined;
  if (dir === undefined) {
    return state;
  }
  const cell = step(routeEnd(state), dir);
  if (state.route.length > 1 && sameCell(cell, state.route[state.route.length - 2])) {
    return cutTo(state, state.route.length - 2);
  }
  return state.route.some((visited) => sameCell(visited, cell)) ? state : tapRoute(state, card, cell);
}

/**
 * A key on a computer. Zapisz: an arrow key writes its arrow and 1–9 (Poziom 4) its number into the selected field,
 * with none selected into the first field that is not full, then the selection moves on as after a palette tap;
 * Backspace and Delete clear the selected field, with none selected the last child field holding anything, which is
 * then selected. Wykonaj: an arrow key looks at the cell next to the end of the route in its direction: the previous
 * cell of the route cuts the last cell off, a free cell is added, anything else does nothing; Backspace and Delete cut
 * the last cell off (never the start). Enter checks when the check is ready. Any other key leaves the state as it is.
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

/** The check button is on when every field is full (Zapisz) or the route has every step (Wykonaj), and changed since a check. */
export function canCheck(state: CodingPlayState, card: CodingCard): boolean {
  if (state.solved || !state.dirty) {
    return false;
  }
  return card.mode === "zapisz" ? state.fields.every(isFieldFull) : state.route.length === maxRoute(card);
}

function checkWrite(
  state: CodingPlayState,
  card: CodingCard,
): { check: CodingWriteCheck; solved: boolean; wrong: readonly number[] } {
  const commands = codingCommands(card);
  const wrong = state.fields.flatMap((field, index) =>
    field.count !== commands[index]?.[0] || field.dir !== commands[index]?.[1] ? [index] : [],
  );
  const solved = state.fields.length === commands.length && wrong.length === 0;
  return { check: { mode: "zapisz", cells: walkFields(state.fields, card) }, solved, wrong };
}

/**
 * The cells the character walks over when it follows the child's fields in order: each field with both parts makes its
 * number of steps in its arrow's direction; the walk ends before a step into an obstacle or
 * off the grid. Fields missing a part are skipped.
 */
function walkFields(fields: readonly CodingField[], card: CodingCard): Cell[] {
  const cells: Cell[] = [card.start];
  for (const { count, dir } of fields) {
    if (count === null || dir === null) {
      continue;
    }
    for (let made = 0; made < count; made += 1) {
      const next = step(cells[cells.length - 1], dir);
      if (!isFree(card.blocked, next)) {
        return cells;
      }
      cells.push(next);
    }
  }
  return cells;
}

/** Wykonaj: the route solves the card only when it is the card's own path; otherwise its first cell off it is framed. */
function checkFollow(
  state: CodingPlayState,
  card: CodingCard,
): { check: CodingFollowCheck; solved: boolean; wrongFrom: Cell | null } {
  const way = walk(card);
  const wrongFrom = state.route.find((cell, index) => !sameCell(cell, way[index])) ?? null;
  return { check: { mode: "wykonaj" }, solved: wrongFrom === null, wrongFrom };
}

/**
 * Checks the answer. Zapisz: every field unlike the card's command is marked wrong and the first of them is selected
 * (the stamp goes off), so the child corrects from there; fields equal to the card's commands solve the card, reaching
 * the goal by another way does not. Wykonaj: the route equal to the card's path solves it; another route, even to the
 * same picture, does not and its first cell off the card's path is kept as `wrongFrom`.
 * Not ready (see `canCheck`) → no change.
 */
export function checkPlay(state: CodingPlayState, card: CodingCard): CodingPlayState {
  if (!canCheck(state, card)) {
    return state;
  }
  if (card.mode === "wykonaj") {
    const { check, solved, wrongFrom } = checkFollow(state, card);
    return solved
      ? { ...state, dirty: false, check, wrong: [], wrongFrom: null, solved: true, selected: null, tool: null }
      : { ...state, dirty: false, check, wrongFrom };
  }
  const { check, solved, wrong } = checkWrite(state, card);
  if (solved) {
    return { ...state, dirty: false, check, wrong: [], solved: true, selected: null, tool: null };
  }
  return wrong.length === 0
    ? { ...state, dirty: false, check, wrong }
    : { ...state, dirty: false, check, wrong, selected: wrong[0], tool: null };
}

/**
 * True while leaving would lose the child's work: a child field holds a part or the route is longer than the start, and
 * the card is not solved. Only then does leaving the game view ask the parent first.
 */
export function playInProgress(state: CodingPlayState, card: CodingCard): boolean {
  return (
    !state.solved &&
    (state.route.length > 1 || state.fields.some((field, index) => !isGivenField(card, index) && hasPart(card, field)))
  );
}

/** The card's commands for the `data-answer` attribute: "3R,2D"; on Poziomy 1–3 one step each, "1R,1R,1D". */
export function codingAnswer(card: CodingCard): string {
  return codingCommands(card)
    .map(([count, dir]) => `${count}${dir}`)
    .join(",");
}
