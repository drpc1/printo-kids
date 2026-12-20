// Provenance: sudoku-on-screen (S-56, phase 1). The rules of the on-screen sudoku game (US-43): stamp and
// cell-then-symbol input, eraser, used symbols, the check button and wrong cells.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { generateSudokuCard, type SudokuCard } from "./generate.ts";
import type { SudokuSettings } from "./levels.ts";
import {
  canCheck,
  checkPlay,
  playInProgress,
  pressKey,
  startPlay,
  sudokuPaletteOrder,
  sudokuUsedSymbols,
  tapCell,
  tapTool,
  type PlayState,
} from "./play.ts";
import { SUDOKU_SHAPES } from "./shapes.ts";

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function card(settings: SudokuSettings, seed = 7): SudokuCard {
  const result = generateSudokuCard(mulberry32(seed), null, settings);
  assert.ok(result !== null);
  return result;
}

const FOUR = card({ size: 4, level: "latwy", symbols: "shapes" });
const SIX_DIGITS = card({ size: 6, level: "latwy", symbols: "digits" });
const NINE = card({ size: 9, level: "trudny", symbols: "shapes" });

function givenAt(c: SudokuCard, index: number): number | null {
  return c.givens.flat()[index];
}

function blanks(c: SudokuCard): number[] {
  return c.givens.flat().flatMap((value, index) => (value === null ? [index] : []));
}

function firstGiven(c: SudokuCard): number {
  return c.givens.flat().findIndex((value) => value !== null);
}

/** Fills every blank with the solution, then puts `wrongAt` cells one symbol off. */
function filled(c: SudokuCard, wrongAt: readonly number[] = []): PlayState {
  const solution = c.solution.flat();
  let state = startPlay(c);
  for (const index of blanks(c)) {
    const value = wrongAt.includes(index) ? (solution[index] + 1) % c.size : solution[index];
    // Written straight into the cells: a wrong symbol may already be used up, and the palette would refuse it.
    const cells = [...state.cells];
    cells[index] = value;
    state = { ...state, cells, dirty: true };
  }
  return state;
}

void describe("sudoku game rules", () => {
  void test("the palette lists the card's symbols in the order of the Użyj: frame: shapes by catalog, digits rising", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const c = card({ size: 4, level: "latwy", symbols: "shapes" }, seed);
      const order = sudokuPaletteOrder(c);
      assert.deepEqual(
        order.map((symbol) => c.shapes[symbol]),
        SUDOKU_SHAPES.filter((shape) => c.shapes.includes(shape)),
      );
      assert.deepEqual([...order].sort(), [0, 1, 2, 3]);
    }
    assert.deepEqual(sudokuPaletteOrder(SIX_DIGITS), [0, 1, 2, 3, 4, 5]);
  });

  void test("a stamp fills every tapped cell, the same symbol again clears it, and tapping it in the palette turns it off", () => {
    // Symbol 3 has two givens on this 6×6 card, so a stamp of it can fill two cells before it is used up.
    const [a, b] = blanks(SIX_DIGITS);
    const six = SIX_DIGITS;
    const symbol = Array.from({ length: six.size }, (_, i) => i).findIndex(
      (i) =>
        !sudokuUsedSymbols(startPlay(six), six).has(i) &&
        six.givens.flat().filter((v) => v === i).length <= six.size - 3,
    );
    assert.ok(symbol >= 0);
    let state = tapTool(startPlay(six), six, symbol);
    assert.equal(state.tool, symbol);
    state = tapCell(state, six, a).state;
    state = tapCell(state, six, b).state;
    assert.equal(state.cells[a], symbol);
    assert.equal(state.cells[b], symbol);
    state = tapCell(state, six, a).state;
    assert.equal(state.cells[a], null);
    state = tapTool(state, six, symbol);
    assert.equal(state.tool, null);
    state = tapCell(state, six, b).state;
    assert.equal(state.cells[b], symbol, "with no stamp a tap only selects the cell");
    assert.equal(state.selected, b);
  });

  void test("cell then symbol fills the selected cell once and leaves no stamp; the eraser works both ways", () => {
    const [a, b] = blanks(FOUR);
    let state = tapCell(startPlay(FOUR), FOUR, a).state;
    assert.equal(state.selected, a);
    state = tapTool(state, FOUR, 1);
    assert.equal(state.cells[a], 1);
    assert.equal(state.selected, null);
    assert.equal(state.tool, null);

    state = tapCell(state, FOUR, a).state;
    state = tapTool(state, FOUR, "eraser");
    assert.equal(state.cells[a], null);
    assert.equal(state.tool, null);

    state = tapCell(tapTool(state, FOUR, 3), FOUR, b).state;
    assert.equal(state.cells[b], 3);
    state = tapTool(tapTool(state, FOUR, 3), FOUR, "eraser");
    assert.equal(state.tool, "eraser");
    state = tapCell(state, FOUR, b).state;
    assert.equal(state.cells[b], null, "the eraser stamp clears a tapped cell");
  });

  void test("a given cell never changes: a tap reports it, the keyboard and the palette leave it alone", () => {
    const given = firstGiven(FOUR);
    const value = givenAt(FOUR, given);
    for (const tool of [1, "eraser"] as const) {
      const result = tapCell(tapTool(startPlay(FOUR), FOUR, tool), FOUR, given);
      assert.equal(result.given, true);
      assert.equal(result.state.cells[given], value);
    }
    const plain = tapCell(startPlay(FOUR), FOUR, given);
    assert.equal(plain.given, true);
    assert.equal(plain.state.selected, null, "a tap on a given cell does not select it");

    // The keyboard cursor may stand on a given cell; digits, Backspace and the palette do not change it.
    const state: PlayState = { ...startPlay(FOUR), selected: given };
    for (const key of ["1", "2", "Backspace", "Delete"]) {
      assert.equal(pressKey(state, FOUR, key).cells[given], value);
    }
    assert.equal(tapTool(state, FOUR, 0).cells[given], value);
  });

  void test("a symbol counts as used once the board holds a row's worth of it, givens and wrong cells included", () => {
    const start = startPlay(FOUR);
    const counts = new Map<number, number>();
    for (const value of start.cells) {
      if (value !== null) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    for (const symbol of [0, 1, 2, 3]) {
      assert.equal(sudokuUsedSymbols(start, FOUR).has(symbol), (counts.get(symbol) ?? 0) >= 4);
    }
    // Filling every blank with one symbol makes it used even though most of those cells are wrong.
    let state = tapTool(start, FOUR, 0);
    for (const index of blanks(FOUR)) {
      state = tapCell(state, FOUR, index).state;
    }
    assert.ok(sudokuUsedSymbols(state, FOUR).has(0));
    assert.equal(state.tool, null, "the stamp turns itself off once its symbol is used up");
  });

  void test("a used symbol cannot be picked, typed or stamped until a cell holding it is cleared", () => {
    const [a] = blanks(FOUR);
    const cells = [...startPlay(FOUR).cells];
    cells[a] = 0; // symbol 0 has three givens, so one more uses it up
    let state: PlayState = { ...startPlay(FOUR), cells };
    assert.ok(sudokuUsedSymbols(state, FOUR).has(0));
    assert.equal(tapTool(state, FOUR, 0), state, "the palette ignores a used symbol");
    const [, b] = blanks(FOUR);
    const cursor: PlayState = { ...state, selected: b };
    assert.equal(
      pressKey(cursor, FOUR, String(sudokuPaletteOrder(FOUR).indexOf(0) + 1)),
      cursor,
      "its digit key does nothing",
    );
    // Clearing the cell frees the symbol again.
    state = tapCell(tapTool(state, FOUR, "eraser"), FOUR, a).state;
    assert.equal(sudokuUsedSymbols(state, FOUR).has(0), false);
    assert.equal(tapTool(state, FOUR, 0).tool, 0);
  });

  void test("the check is ready only on a full board and again only after the board changes", () => {
    const [a] = blanks(NINE);
    let state = startPlay(NINE);
    assert.equal(canCheck(state), false);
    state = filled(NINE, [a]);
    assert.equal(canCheck(state), true);
    state = checkPlay(state, NINE);
    assert.equal(canCheck(state), false, "no second check without a change");
    assert.equal(pressKey(state, NINE, "Enter"), state, "Enter does nothing while the check is not ready");
    state = tapTool(tapCell(state, NINE, a).state, NINE, NINE.solution.flat()[a]);
    assert.equal(canCheck(state), true);
    const emptied = tapTool(tapCell(state, NINE, a).state, NINE, "eraser");
    assert.equal(canCheck(emptied), false, "a board with an empty cell cannot be checked");
  });

  void test("a wrong check marks exactly the wrong child cells; a mark leaves only the cell that changes", () => {
    const blank = blanks(SIX_DIGITS);
    const wrongAt = [blank[0], blank[3], blank[5]];
    let state = checkPlay(filled(SIX_DIGITS, wrongAt), SIX_DIGITS);
    assert.equal(state.solved, false);
    assert.deepEqual(
      [...state.wrong].sort((x, y) => x - y),
      [...wrongAt].sort((x, y) => x - y),
    );
    assert.equal("solution" in state, false, "the state never carries the answer");

    state = tapTool(tapCell(state, SIX_DIGITS, wrongAt[0]).state, SIX_DIGITS, SIX_DIGITS.solution.flat()[wrongAt[0]]);
    assert.deepEqual(
      [...state.wrong].sort((x, y) => x - y),
      [wrongAt[1], wrongAt[2]].sort((x, y) => x - y),
    );
  });

  void test("a right check solves the board, which then ignores taps and keys", () => {
    const state = pressKey(filled(FOUR), FOUR, "Enter");
    assert.equal(state.solved, true);
    assert.deepEqual(state.wrong, []);
    assert.equal(state.tool, null);
    assert.equal(state.selected, null);
    const [a] = blanks(FOUR);
    assert.equal(tapCell(tapTool(state, FOUR, 0), FOUR, a).state.cells[a], state.cells[a]);
    assert.equal(pressKey({ ...state, selected: a }, FOUR, "Backspace").cells[a], state.cells[a]);
  });

  void test("arrows move the cursor inside the board without wrapping rows; digits follow the palette order", () => {
    let state = pressKey(startPlay(FOUR), FOUR, "ArrowDown");
    assert.equal(state.selected, 0, "the first arrow selects the first cell");
    state = pressKey(state, FOUR, "ArrowLeft");
    assert.equal(state.selected, 0, "left at the row start stays");
    state = pressKey(
      pressKey(pressKey(pressKey(state, FOUR, "ArrowRight"), FOUR, "ArrowRight"), FOUR, "ArrowRight"),
      FOUR,
      "ArrowRight",
    );
    assert.equal(state.selected, 3, "right at the row end stays");
    state = pressKey(state, FOUR, "ArrowUp");
    assert.equal(state.selected, 3, "up at the top stays");
    for (let step = 0; step < 5; step += 1) state = pressKey(state, FOUR, "ArrowDown");
    assert.equal(state.selected, 15, "down at the bottom stays");

    const [blank] = blanks(FOUR);
    const palette = sudokuPaletteOrder(FOUR);
    state = { ...startPlay(FOUR), selected: blank };
    // Symbol 2 is used up on this card from the start, so the digit that names it does nothing.
    const free = palette.findIndex((symbol) => !sudokuUsedSymbols(state, FOUR).has(symbol));
    state = pressKey(state, FOUR, String(free + 1));
    assert.equal(state.cells[blank], palette[free]);
    assert.equal(pressKey(state, FOUR, "5").cells[blank], palette[free], "a digit past the palette does nothing");
    assert.equal(pressKey(state, FOUR, "Backspace").cells[blank], null);
  });
  void test("an arrow with a stamp on hands the board to the keyboard: the stamp turns off, so stamp and cursor never mix", () => {
    let state = tapTool(startPlay(FOUR), FOUR, 1);
    state = pressKey(state, FOUR, "ArrowRight");
    assert.equal(state.tool, null);
    assert.equal(state.selected, 0);
    const [blank] = blanks(FOUR);
    state = tapTool({ ...state, selected: blank }, FOUR, 3);
    assert.equal(state.cells[blank], 3, "the palette then fills the cursor cell");
  });

  void test("a palette tap while the cursor stands on a given cell turns the stamp on instead of being lost", () => {
    const given = firstGiven(FOUR);
    const state = tapTool({ ...startPlay(FOUR), selected: given }, FOUR, 1);
    assert.equal(state.tool, 1);
    assert.equal(state.selected, null);
    assert.equal(state.cells[given], givenAt(FOUR, given));
  });

  void test("a check on a board with an empty cell changes nothing", () => {
    const [a] = blanks(FOUR);
    const partial = tapTool(tapCell(filled(FOUR), FOUR, a).state, FOUR, "eraser");
    assert.equal(checkPlay(partial, FOUR), partial);
  });

  void test("Enter on a full wrong board marks the wrong cells and does not solve it", () => {
    const [a] = blanks(FOUR);
    const state = pressKey(filled(FOUR, [a]), FOUR, "Enter");
    assert.equal(state.solved, false);
    assert.deepEqual(state.wrong, [a]);
    assert.equal(state.dirty, false);
  });

  void test("left at the start of any row stays in that row", () => {
    for (const c of [FOUR, NINE]) {
      for (let row = 1; row < c.size; row += 1) {
        const start = row * c.size;
        assert.equal(pressKey({ ...startPlay(c), selected: start }, c, "ArrowLeft").selected, start);
        const end = start - 1;
        assert.equal(pressKey({ ...startPlay(c), selected: end }, c, "ArrowRight").selected, end);
      }
    }
  });
  void test("a game is in progress once a child cell holds a symbol and until the board is solved", () => {
    const start = startPlay(FOUR);
    assert.equal(playInProgress(start, FOUR), false, "an untouched board is not in progress");
    const [a] = blanks(FOUR);
    const placed = tapCell(tapTool(start, FOUR, 0), FOUR, a).state;
    assert.equal(playInProgress(placed, FOUR), true);
    const cleared = tapCell(tapTool(placed, FOUR, "eraser"), FOUR, a).state; // placing the last 0 used the stamp up
    assert.equal(playInProgress(cleared, FOUR), false, "clearing every child cell ends it");
    assert.equal(
      playInProgress(pressKey(filled(FOUR), FOUR, "Enter"), FOUR),
      false,
      "a solved board is not in progress",
    );
  });

  void test("a used-up symbol cannot be written again onto a checked board, and a solved board stops answering taps", () => {
    const wrongCell = blanks(FOUR)[0];
    const checked = checkPlay(filled(FOUR, [wrongCell]), FOUR);
    assert.deepEqual(checked.wrong, [wrongCell]);
    const selected = tapCell(checked, FOUR, wrongCell).state;
    const symbol = checked.cells[wrongCell];
    assert.ok(symbol !== null);
    const again = tapTool(selected, FOUR, symbol);
    assert.deepEqual(again.wrong, [wrongCell], "writing the same symbol is not a change");
    assert.equal(again.dirty, false);

    const solved = checkPlay(filled(FOUR), FOUR);
    assert.equal(solved.solved, true);
    assert.equal(solved.dirty, false);
    const tapped = tapCell(solved, FOUR, blanks(FOUR)[0]);
    assert.equal(tapped.state, solved, "a solved board does not select cells");
    assert.equal(tapped.given, false);
  });

  void test("a tap reports a given cell only for a given cell, and a second tap unselects the cell", () => {
    const blank = blanks(FOUR)[0];
    const start = startPlay(FOUR);
    const selected = tapCell(start, FOUR, blank);
    assert.equal(selected.given, false);
    assert.equal(selected.state.selected, blank);
    const unselected = tapCell(selected.state, FOUR, blank);
    assert.equal(unselected.state.selected, null);
    assert.equal(unselected.given, false);
    assert.equal(tapCell(start, FOUR, firstGiven(FOUR)).given, true);
    assert.equal(tapCell({ ...start, tool: "eraser" }, FOUR, blank).given, false);
    assert.equal(tapCell({ ...start, tool: 0 }, FOUR, blank).given, false);
  });

  void test("arrow keys move the cursor one cell and stop at every edge", () => {
    const size = FOUR.size;
    const selectedAfter = (selected: number, key: string) =>
      pressKey({ ...startPlay(FOUR), selected }, FOUR, key).selected;
    assert.equal(selectedAfter(5, "ArrowLeft"), 4);
    assert.equal(selectedAfter(5, "ArrowRight"), 6);
    assert.equal(selectedAfter(5, "ArrowUp"), 5 - size);
    assert.equal(selectedAfter(5, "ArrowDown"), 5 + size);
    assert.equal(selectedAfter(4, "ArrowLeft"), 4, "no wrap to the row above");
    assert.equal(selectedAfter(7, "ArrowRight"), 7, "no wrap to the row below");
    assert.equal(selectedAfter(size - 1, "ArrowUp"), size - 1, "the top row stops");
    assert.equal(selectedAfter(size, "ArrowUp"), 0, "the second row moves up");
    assert.equal(selectedAfter(size * (size - 1), "ArrowDown"), size * (size - 1), "the bottom row stops");
    assert.equal(selectedAfter(size * (size - 2), "ArrowDown"), size * (size - 1), "the row above the last moves down");
  });

  void test("keys with no selected cell, on a solved board or outside 1-9, Backspace and Delete change nothing", () => {
    const start = startPlay(FOUR);
    assert.equal(pressKey(start, FOUR, "1"), start, "no selected cell");
    assert.equal(pressKey(start, FOUR, "Delete"), start, "no selected cell");

    const solved = checkPlay(filled(FOUR), FOUR);
    assert.equal(pressKey(solved, FOUR, "ArrowRight"), solved);

    const selected = { ...start, selected: blanks(FOUR)[0] };
    for (const key of ["x", "a1", "10", "0", ""]) {
      assert.equal(pressKey(selected, FOUR, key), selected, `key "${key}"`);
    }
  });

  void test("Delete clears the selected child cell like Backspace", () => {
    const blank = blanks(FOUR)[0];
    const written = pressKey({ ...startPlay(FOUR), selected: blank }, FOUR, "1");
    assert.equal(written.cells[blank], sudokuPaletteOrder(FOUR)[0]);
    assert.equal(pressKey(written, FOUR, "Delete").cells[blank], null);
    assert.equal(pressKey(written, FOUR, "Backspace").cells[blank], null);
  });
});
