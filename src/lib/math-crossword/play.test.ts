// Provenance: math-crossword-on-screen (S-70, phase 1). The rules of the on-screen math crossword (US-52): selecting
// an empty field, the digit keypad (three digits, a leading zero, replacing a number), "gotowe", the check button,
// wrong fields, the keyboard and leaving during a game.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { MathCell, MathCrosswordCard } from "./card.ts";
import { generateMathCrosswordCard } from "./generate.ts";
import { MATH_CROSSWORD_LEVELS } from "./levels.ts";
import {
  canCheck,
  checkPlay,
  entryOf,
  eraseDigit,
  finishEntry,
  playInProgress,
  pressKey,
  startPlay,
  tapBlank,
  tapOutside,
  typeDigit,
  type MathCrosswordPlayState,
} from "./play.ts";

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

const num = (row: number, col: number, id: number): MathCell => ({ row, col, kind: "num", id });
const op = (row: number, col: number, sign: "+" | "−" | "·"): MathCell => ({ row, col, kind: "op", op: sign });
const eq = (row: number, col: number): MathCell => ({ row, col, kind: "eq" });

/**
 * A ring of four equations on a 5 × 5 board:
 *
 *   3 + 4 = 7        row 0: ids 0, 1, 2
 *   ·       −
 *   2       2        row 2: ids 5, 3
 *   =       =
 *   6 − 1 = 5        row 4: ids 6, 7, 4
 *
 * Empty fields by id: 1, 2, 3, 5, 7. In reading order: 1 (0,2), 2 (0,4), 5 (2,0), 3 (2,4), 7 (4,2).
 */
const CARD: MathCrosswordCard = {
  level: "poziom1",
  cells: [
    num(0, 0, 0),
    op(0, 1, "+"),
    num(0, 2, 1),
    eq(0, 3),
    num(0, 4, 2),
    op(1, 0, "·"),
    op(1, 4, "−"),
    num(2, 0, 5),
    num(2, 4, 3),
    eq(3, 0),
    eq(3, 4),
    num(4, 0, 6),
    op(4, 1, "−"),
    num(4, 2, 7),
    eq(4, 3),
    num(4, 4, 4),
  ],
  equations: [],
  values: [3, 4, 7, 2, 5, 2, 6, 1],
  blanks: [1, 2, 3, 5, 7],
};
const READING = [1, 2, 5, 3, 7];

function typed(state: MathCrosswordPlayState, digits: string): MathCrosswordPlayState {
  return Array.from(digits).reduce((next, digit) => typeDigit(next, digit), state);
}

/** Every empty field filled with its answer, nothing selected. */
function filledRight(): MathCrosswordPlayState {
  return READING.reduce(
    (state, id) => finishEntry(typed(tapBlank(state, id), String(CARD.values[id]))),
    startPlay(CARD),
  );
}

void describe("startPlay", () => {
  void test("the empty fields are in reading order, all empty, nothing selected", () => {
    const state = startPlay(CARD);
    assert.deepEqual(state.blanks, READING);
    assert.deepEqual(state.entries, ["", "", "", "", ""]);
    assert.equal(state.selected, null);
    assert.equal(state.replace, false);
    assert.equal(canCheck(state), false);
    assert.equal(playInProgress(state), false);
    assert.deepEqual(state.wrong, []);
    assert.equal(entryOf(state, 0), "", "a given number cell has no entry");
  });
});

void describe("selecting an empty field", () => {
  void test("a tap selects the field; a tap on the same field unselects it", () => {
    const selected = tapBlank(startPlay(CARD), 5);
    assert.equal(selected.selected, 5);
    assert.equal(tapBlank(selected, 5).selected, null);
  });

  void test("a tap on another empty field ends the entry and selects that one", () => {
    const state = tapBlank(typed(tapBlank(startPlay(CARD), 5), "2"), 3);
    assert.equal(state.selected, 3);
    assert.equal(entryOf(state, 5), "2");
  });

  void test("a tap outside the empty fields and 'gotowe' unselect", () => {
    const selected = tapBlank(startPlay(CARD), 5);
    assert.equal(tapOutside(selected).selected, null);
    assert.equal(finishEntry(selected).selected, null);
  });

  void test("a given number cell is not an empty field", () => {
    const state = startPlay(CARD);
    assert.equal(tapBlank(state, 0), state);
    assert.equal(tapBlank(state, 99), state);
  });
});

void describe("the digit keypad", () => {
  void test("without a selected field the digits change nothing", () => {
    const state = startPlay(CARD);
    assert.equal(typeDigit(state, "4"), state);
    assert.equal(eraseDigit(state), state);
  });

  void test("digits append up to three; a leading zero is replaced", () => {
    const state = tapBlank(startPlay(CARD), 1);
    assert.equal(entryOf(typed(state, "1234"), 1), "123");
    assert.equal(entryOf(typed(state, "04"), 1), "4");
    assert.equal(typeDigit(state, "x"), state);
  });

  void test("the backspace removes the last digit", () => {
    const state = typed(tapBlank(startPlay(CARD), 1), "42");
    assert.equal(entryOf(eraseDigit(state), 1), "4");
    assert.equal(entryOf(eraseDigit(eraseDigit(eraseDigit(state))), 1), "");
  });

  void test("a field selected again with a number: the first digit replaces it, the next ones append", () => {
    const again = tapBlank(finishEntry(typed(tapBlank(startPlay(CARD), 1), "42")), 1);
    assert.equal(again.replace, true);
    const first = typeDigit(again, "7");
    assert.equal(entryOf(first, 1), "7");
    assert.equal(first.replace, false);
    assert.equal(entryOf(typeDigit(first, "1"), 1), "71");
  });

  void test("a full field selected again takes a new number", () => {
    const again = tapBlank(finishEntry(typed(tapBlank(startPlay(CARD), 1), "100")), 1);
    assert.equal(entryOf(typeDigit(again, "3"), 1), "3");
  });

  void test("the backspace on a field selected again removes its last digit and disarms replacing", () => {
    const again = tapBlank(finishEntry(typed(tapBlank(startPlay(CARD), 1), "42")), 1);
    const erased = eraseDigit(again);
    assert.equal(entryOf(erased, 1), "4");
    assert.equal(erased.replace, false);
    assert.equal(entryOf(typeDigit(erased, "5"), 1), "45");
  });

  void test("selecting an empty field does not arm replacing", () => {
    assert.equal(tapBlank(startPlay(CARD), 1).replace, false);
    const moved = tapBlank(typed(tapBlank(startPlay(CARD), 1), "4"), 2);
    assert.equal(moved.replace, false);
  });
});

void describe("the check", () => {
  void test("the check button waits for every empty field", () => {
    const state = filledRight();
    assert.equal(canCheck(state), true);
    assert.equal(canCheck(eraseDigit(tapBlank(state, 7))), false);
    const missing = startPlay(CARD);
    assert.equal(checkPlay(missing, CARD), missing);
  });

  void test("all right: solved, nothing selected, nothing more changes", () => {
    const solved = checkPlay(tapBlank(filledRight(), 3), CARD);
    assert.equal(solved.solved, true);
    assert.equal(solved.dirty, false);
    assert.equal(solved.selected, null);
    assert.deepEqual(solved.wrong, []);
    assert.equal(playInProgress(solved), false);
    assert.equal(tapBlank(solved, 1), solved);
    assert.equal(canCheck(solved), false);
  });

  void test("a wrong number marks its field; the check waits for a change; changing the field clears its mark", () => {
    const wrongOne = finishEntry(typed(tapBlank(filledRight(), 3), "7"));
    const checked = checkPlay(wrongOne, CARD);
    assert.equal(checked.solved, false);
    assert.deepEqual(checked.wrong, [3]);
    assert.equal(canCheck(checked), false);
    const fixed = finishEntry(typed(tapBlank(checked, 3), "2"));
    assert.deepEqual(fixed.wrong, []);
    assert.equal(canCheck(fixed), true);
    assert.equal(checkPlay(fixed, CARD).solved, true);
  });

  void test("the number counts, not its digits: 0 is zero", () => {
    const zero: MathCrosswordCard = { ...CARD, values: [3, 4, 7, 2, 5, 0, 6, 1] };
    const state = READING.reduce(
      (next, id) => finishEntry(typed(tapBlank(next, id), String(zero.values[id]))),
      startPlay(zero),
    );
    assert.equal(entryOf(state, 5), "0");
    assert.equal(checkPlay(state, zero).solved, true);
  });

  void test("selecting a field does not count as a change", () => {
    const checked = checkPlay(finishEntry(typed(tapBlank(filledRight(), 3), "7")), CARD);
    assert.equal(canCheck(tapBlank(checked, 3)), false);
  });
});

void describe("changing a wrong field", () => {
  /** Two fields (3 and 7) wrong after a check, nothing selected. */
  function twoWrong(): MathCrosswordPlayState {
    const first = finishEntry(typed(tapBlank(filledRight(), 3), "7"));
    const both = finishEntry(typed(tapBlank(first, 7), "9"));
    const checked = checkPlay(both, CARD);
    assert.deepEqual(checked.wrong, [3, 7]);
    return checked;
  }

  void test("changing one wrong field clears only its own mark", () => {
    const fixing = finishEntry(typed(tapBlank(twoWrong(), 3), "2"));
    assert.deepEqual(fixing.wrong, [7]);
  });

  void test("typing the same number again changes nothing: the marks stay and the check keeps waiting", () => {
    const again = typeDigit(tapBlank(twoWrong(), 3), "7");
    assert.deepEqual(again.wrong, [3, 7]);
    assert.equal(canCheck(again), false);
  });
});

void describe("pressKey", () => {
  void test("the first arrow selects the first field; digits wait for a selection", () => {
    const state = startPlay(CARD);
    assert.equal(pressKey(state, CARD, "5"), state);
    assert.equal(pressKey(state, CARD, "ArrowDown").selected, 1);
    assert.equal(pressKey(state, CARD, "x"), state);
  });

  void test("a key that only ends in a digit (F1) changes nothing and keeps replacing armed", () => {
    const armed = tapBlank(finishEntry(typed(tapBlank(startPlay(CARD), 1), "42")), 1);
    assert.equal(armed.replace, true);
    assert.equal(pressKey(armed, CARD, "F1"), armed);
    assert.equal(pressKey(armed, CARD, "F12"), armed);
  });

  void test("left and right go through the fields in reading order without wrapping", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowRight");
    const seen = [state.selected];
    for (let step = 0; step < 6; step += 1) {
      state = pressKey(state, CARD, "ArrowRight");
      seen.push(state.selected);
    }
    assert.deepEqual(seen, [1, 2, 5, 3, 7, 7, 7]);
    assert.equal(pressKey(tapBlank(startPlay(CARD), 1), CARD, "ArrowLeft").selected, 1);
    assert.equal(pressKey(tapBlank(startPlay(CARD), 3), CARD, "ArrowLeft").selected, 5);
  });

  void test("up and down go to the nearest field by column in the nearest row with one; a tie goes left", () => {
    const from = (id: number, key: string) => pressKey(tapBlank(startPlay(CARD), id), CARD, key).selected;
    assert.equal(from(2, "ArrowDown"), 3);
    assert.equal(from(1, "ArrowDown"), 5, "tie between columns 0 and 4 from column 2");
    assert.equal(from(7, "ArrowUp"), 5, "tie going up");
    assert.equal(from(5, "ArrowDown"), 7);
    assert.equal(from(3, "ArrowUp"), 2);
    assert.equal(from(1, "ArrowUp"), 1, "no row above");
    assert.equal(from(7, "ArrowDown"), 7, "no row below");
  });

  void test("down goes to the field right below, not to a farther one to its right", () => {
    const crowd: MathCrosswordCard = {
      ...CARD,
      cells: [num(0, 2, 1), num(2, 2, 2), num(2, 3, 3)],
      blanks: [1, 2, 3],
    };
    assert.equal(pressKey(tapBlank(startPlay(crowd), 1), crowd, "ArrowDown").selected, 2);
  });

  void test("an arrow that stays on the same field does not arm replacing", () => {
    const state = typed(tapBlank(startPlay(CARD), 1), "4");
    for (const key of ["ArrowLeft", "ArrowUp"]) {
      const stayed = pressKey(state, CARD, key);
      assert.equal(stayed.selected, 1, key);
      assert.equal(stayed.replace, false, key);
      assert.equal(entryOf(typeDigit(stayed, "2"), 1), "42", key);
    }
  });

  void test("an arrow onto a field with a number arms replacing", () => {
    const state = tapBlank(finishEntry(typed(tapBlank(startPlay(CARD), 2), "42")), 1);
    assert.equal(state.replace, false);
    const moved = pressKey(state, CARD, "ArrowRight");
    assert.equal(moved.selected, 2);
    assert.equal(moved.replace, true);
    assert.equal(entryOf(pressKey(moved, CARD, "7"), 2), "7");
  });

  void test("digits, Backspace and Delete write into the selected field", () => {
    let state = tapBlank(startPlay(CARD), 1);
    state = pressKey(pressKey(pressKey(state, CARD, "1"), CARD, "0"), CARD, "0");
    assert.equal(entryOf(state, 1), "100");
    assert.equal(entryOf(pressKey(state, CARD, "Backspace"), 1), "10");
    assert.equal(entryOf(pressKey(state, CARD, "Delete"), 1), "10");
  });

  void test("Enter ends the entry with a field selected, otherwise checks when ready", () => {
    const entering = typed(tapBlank(startPlay(CARD), 1), "4");
    const ended = pressKey(entering, CARD, "Enter");
    assert.equal(ended.selected, null);
    assert.equal(ended.solved, false);
    const notReady = startPlay(CARD);
    assert.equal(pressKey(notReady, CARD, "Enter"), notReady);
    assert.equal(pressKey(filledRight(), CARD, "Enter").solved, true);
  });

  void test("a solved card ignores keys", () => {
    const solved = checkPlay(filledRight(), CARD);
    for (const key of ["ArrowRight", "5", "Backspace", "Enter"]) {
      assert.equal(pressKey(solved, CARD, key), solved, key);
    }
  });
});

void describe("leaving during a game", () => {
  void test("in progress once a field holds a number, until solved", () => {
    const state = typed(tapBlank(startPlay(CARD), 1), "4");
    assert.equal(playInProgress(state), true);
    assert.equal(playInProgress(eraseDigit(state)), false);
    assert.equal(playInProgress(tapBlank(startPlay(CARD), 1)), false);
  });
});

void describe("generated cards", () => {
  for (const level of MATH_CROSSWORD_LEVELS) {
    void test(`${level.id}: every empty field in reading order, and the card's values solve it`, () => {
      const card = generateMathCrosswordCard(mulberry32(11), null, level);
      assert.ok(card);
      const state = startPlay(card);
      assert.deepEqual(
        [...state.blanks].sort((a, b) => a - b),
        [...card.blanks],
      );
      const at = new Map(card.cells.flatMap((cell) => (cell.kind === "num" ? [[cell.id, cell] as const] : [])));
      const order = state.blanks.map((id) => {
        const cell = at.get(id);
        assert.ok(cell);
        return cell.row * 1000 + cell.col;
      });
      assert.deepEqual(
        order,
        [...order].sort((a, b) => a - b),
      );
      const filled = state.blanks.reduce(
        (next, id) => finishEntry(typed(tapBlank(next, id), String(card.values[id]))),
        state,
      );
      assert.equal(checkPlay(filled, card).solved, true);
    });
  }
});
