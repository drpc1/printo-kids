import type { SudokuCard } from "./generate.ts";
import { SUDOKU_SHAPES } from "./shapes.ts";

/**
 * The rules of a sudoku card solved on screen (PRD US-43, Business Logic "Karty na ekranie"). Pure functions over an
 * immutable state; the game view (`SudokuPlay`) keeps the state and draws it. Nothing here is saved anywhere.
 *
 * Cells are indexed row by row, `row * size + column`. A cell value is a symbol index of the card (`card.shapes[i]`
 * for shapes, digit `i + 1` for digits) or `null` for an empty cell.
 */

/** A palette entry picked as a stamp: a symbol index or the eraser. */
export type PlayTool = number | "eraser";

export interface PlayState {
  /** Givens and the child's cells, flat. */
  readonly cells: readonly (number | null)[];
  /** The cell waiting for a symbol (cell, then symbol), also the keyboard cursor. */
  readonly selected: number | null;
  /** The stamp: every tapped cell gets it. */
  readonly tool: PlayTool | null;
  /** True until a check and again after any cell change: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Child cells that differed from the solution at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

export function startPlay(card: SudokuCard): PlayState {
  return { cells: card.givens.flat(), selected: null, tool: null, dirty: true, solved: false, wrong: [] };
}

/** The card's symbols in the order of the "Użyj:" frame: shapes in catalog order, digits rising. */
export function sudokuPaletteOrder(card: SudokuCard): number[] {
  const symbols = Array.from({ length: card.size }, (_, index) => index);
  if (card.symbols === "digits") {
    return symbols;
  }
  return symbols.sort((a, b) => SUDOKU_SHAPES.indexOf(card.shapes[a]) - SUDOKU_SHAPES.indexOf(card.shapes[b]));
}

function isGiven(card: SudokuCard, index: number): boolean {
  return card.givens[Math.floor(index / card.size)][index % card.size] !== null;
}

/** Writes one child cell. A given cell, a solved board or an unchanged value leave the state as it is. */
function setCell(state: PlayState, card: SudokuCard, index: number, value: number | null): PlayState {
  if (state.solved || isGiven(card, index) || state.cells[index] === value) {
    return state;
  }
  const cells = [...state.cells];
  cells[index] = value;
  return { ...state, cells, dirty: true, wrong: state.wrong.filter((cell) => cell !== index) };
}

/**
 * A tap on a cell. A given cell never changes and is reported (the view flashes it). With no stamp the tap selects or
 * unselects the cell; the eraser stamp clears it; a symbol stamp fills it, or clears it when it already holds that symbol.
 */
export function tapCell(state: PlayState, card: SudokuCard, index: number): { state: PlayState; given: boolean } {
  if (state.solved) {
    return { state, given: false };
  }
  if (isGiven(card, index)) {
    return { state, given: true };
  }
  if (state.tool === null) {
    return { state: { ...state, selected: state.selected === index ? null : index }, given: false };
  }
  if (state.tool === "eraser") {
    return { state: setCell(state, card, index, null), given: false };
  }
  const value = state.cells[index] === state.tool ? null : state.tool;
  return { state: releaseUsedStamp(setCell(state, card, index, value), card), given: false };
}

/**
 * A tap on a palette entry. With a selected child cell and no stamp the symbol (or the eraser) goes into that cell once
 * and the cell is unselected. Otherwise the tap turns the stamp on, or off when it is already the stamp; a keyboard
 * cursor on a given cell does not swallow the tap.
 */
export function tapTool(state: PlayState, card: SudokuCard, value: PlayTool): PlayState {
  if (state.solved || (value !== "eraser" && sudokuUsedSymbols(state, card).has(value))) {
    return state;
  }
  if (state.selected !== null && state.tool === null && !isGiven(card, state.selected)) {
    const written = setCell(state, card, state.selected, value === "eraser" ? null : value);
    return { ...written, selected: null };
  }
  return { ...state, selected: null, tool: state.tool === value ? null : value };
}

/** The cell an arrow moves the cursor to; the cursor stops at the board edge and never wraps a row. */
function moved(index: number, size: number, key: string): number | null {
  switch (key) {
    case "ArrowLeft":
      return index % size === 0 ? index : index - 1;
    case "ArrowRight":
      return index % size === size - 1 ? index : index + 1;
    case "ArrowUp":
      return index < size ? index : index - size;
    case "ArrowDown":
      return index >= size * (size - 1) ? index : index + size;
    default:
      return null;
  }
}

/**
 * A key on a computer: arrows move the cursor (the first arrow picks the first cell; no wrapping) and turn a stamp off, digits 1–N put the
 * Nth palette symbol into the selected cell, Backspace and Delete clear it, Enter checks when the check is ready.
 * Any other key leaves the state as it is.
 */
export function pressKey(state: PlayState, card: SudokuCard, key: string): PlayState {
  if (key === "Enter") {
    return canCheck(state) ? checkPlay(state, card) : state;
  }
  if (state.solved) {
    return state;
  }
  const target = moved(state.selected ?? 0, card.size, key);
  if (target !== null) {
    // The keyboard takes over: an arrow turns the stamp off, so a stamp and a cursor are never on at once.
    return { ...state, tool: null, selected: state.selected === null ? 0 : target };
  }
  if (state.selected === null) {
    return state;
  }
  if (key === "Backspace" || key === "Delete") {
    return setCell(state, card, state.selected, null);
  }
  if (/^[1-9]$/.test(key)) {
    const symbol = sudokuPaletteOrder(card)[Number(key) - 1] as number | undefined;
    return symbol === undefined || sudokuUsedSymbols(state, card).has(symbol)
      ? state
      : setCell(state, card, state.selected, symbol);
  }
  return state;
}

/**
 * Symbols the board holds a row's worth of (givens and child cells, wrong ones too). The palette turns them into hollow dashed slots and
 * they cannot be picked until the child clears a cell that holds one (decision 2026-12-01, test with a child).
 */
export function sudokuUsedSymbols(state: PlayState, card: SudokuCard): ReadonlySet<number> {
  const counts = new Map<number, number>();
  for (const value of state.cells) {
    if (value !== null) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }
  return new Set([...counts].filter(([, count]) => count >= card.size).map(([symbol]) => symbol));
}

/** A stamp whose symbol the last write used up turns itself off. */
function releaseUsedStamp(state: PlayState, card: SudokuCard): PlayState {
  if (typeof state.tool === "number" && sudokuUsedSymbols(state, card).has(state.tool)) {
    return { ...state, tool: null };
  }
  return state;
}

/** The check button is on for a full board that changed since the last check. */
export function canCheck(state: PlayState): boolean {
  return !state.solved && state.dirty && state.cells.every((value) => value !== null);
}

/** Compares the child cells with the card's one solution. No wrong cell solves the board. Not ready (see `canCheck`) → no change. */
export function checkPlay(state: PlayState, card: SudokuCard): PlayState {
  if (!canCheck(state)) {
    return state;
  }
  const solution = card.solution.flat();
  const wrong = state.cells.flatMap((value, index) =>
    !isGiven(card, index) && value !== solution[index] ? [index] : [],
  );
  if (wrong.length > 0) {
    return { ...state, dirty: false, wrong };
  }
  return { ...state, dirty: false, wrong: [], solved: true, selected: null, tool: null };
}

/**
 * True while leaving would lose the child's work: a child cell holds a symbol and the board is not solved. Only then
 * does leaving the game view ask the parent first (PRD US-43, decision 2026-11-30).
 */
export function playInProgress(state: PlayState, card: SudokuCard): boolean {
  return !state.solved && state.cells.some((value, index) => value !== null && !isGiven(card, index));
}
