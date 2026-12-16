// Provenance: number-maze-on-screen (S-69, phase 1). The rules of the on-screen "Labirynt liczbowy" game (US-51): the
// child's path from the start, cutting it, the goal as the end, the tap with slack, the keyboard, the check button and
// the wrong path with its framed cell and tail.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { numberMazeCardProblems, type NumberMazeCard } from "./card.ts";
import { generateNumberMazeCard } from "./generate.ts";
import { NUMBER_MAZE_LEVELS, numberMazeLevelById } from "./levels.ts";
import {
  canCheck,
  cellsAlong,
  checkPlay,
  pathEnd,
  playInProgress,
  pressKey,
  startPlay,
  tapCell,
  tapTarget,
  wrongTail,
  type NumberMazePlayState,
} from "./play.ts";

/**
 * Poziom 1 (5×5, 1…15). Cells by index:
 *
 *    0  1  2  3  4
 *    5  6  7  8  9
 *   10 11 12 13 14
 *   15 16 17 18 19
 *   20 21 22 23 24
 *
 * The card's path: 0 1 2 3 4 → 9 8 7 6 → 11 12 13 14 → 19 24. Cell 8 (7) is next to cell 13 (12), a later cell of the
 * path: the shortcut 8 → 13 walks only on cells of the card's path.
 */
const CARD: NumberMazeCard = {
  levelId: "poziom1",
  values: [1, 2, 3, 4, 5, 3, 9, 8, 7, 6, 9, 10, 11, 12, 13, 7, 12, 10, 11, 14, 6, 4, 13, 14, 15],
  path: [0, 1, 2, 3, 4, 9, 8, 7, 6, 11, 12, 13, 14, 19, 24],
};
const GOAL = 24;
/** Over a trap: 6 → 5 (3) → 10 → 15 → 20 → 21 → 22 → 23 → the goal. */
const TRAP_PATH = [0, 1, 2, 3, 4, 9, 8, 7, 6, 5, 10, 15, 20, 21, 22, 23, 24];
/** A shortcut over the card's own cells: 8 → 13 skips 7, 6, 11, 12. */
const SHORTCUT_PATH = [0, 1, 2, 3, 4, 9, 8, 13, 14, 19, 24];

/** Taps the cells in order. */
function taps(state: NumberMazePlayState, ...cells: number[]): NumberMazePlayState {
  return cells.reduce((s, cell) => tapCell(s, CARD, cell), state);
}

/** Presses the keys in order. */
function keys(state: NumberMazePlayState, ...pressed: string[]): NumberMazePlayState {
  return pressed.reduce((s, key) => pressKey(s, CARD, key), state);
}

/** A fresh game walked along `path` (start included) by taps. */
function walked(path: readonly number[]): NumberMazePlayState {
  return taps(startPlay(CARD), ...path.slice(1));
}

void describe("the hand-made card", () => {
  void test("is a legal Poziom 1 card", () => {
    assert.deepEqual(numberMazeCardProblems(CARD, numberMazeLevelById("poziom1")), []);
  });
});

void describe("starting a game", () => {
  void test("starts on the start, nothing framed, not in progress, no check", () => {
    const state = startPlay(CARD);
    assert.deepEqual(state.path, [0]);
    assert.equal(pathEnd(state), 0);
    assert.equal(state.dirty, true);
    assert.equal(state.solved, false);
    assert.equal(state.wrongFrom, null);
    assert.deepEqual(wrongTail(state), []);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state, CARD), false);
  });
});

void describe("taps on cells", () => {
  void test("a free cell next to the end adds it and the game is in progress", () => {
    const state = taps(startPlay(CARD), 1, 2, 7);
    assert.deepEqual(state.path, [0, 1, 2, 7]);
    assert.equal(pathEnd(state), 7);
    assert.equal(playInProgress(state), true);
  });

  void test("a cell not next to the end, a diagonal cell and the end itself leave the same state", () => {
    const state = taps(startPlay(CARD), 1, 2);
    assert.equal(tapCell(state, CARD, 4), state, "two cells away");
    assert.equal(tapCell(state, CARD, 8), state, "diagonal");
    assert.equal(tapCell(state, CARD, 6), state, "diagonal");
    assert.equal(tapCell(state, CARD, 2), state, "the end");
  });

  void test("a cell off the board leaves the same state", () => {
    const state = startPlay(CARD);
    assert.equal(tapCell(state, CARD, -1), state);
    assert.equal(tapCell(state, CARD, 25), state);
    assert.equal(tapCell(state, CARD, 0.5), state);
  });

  void test("an earlier cell of the path cuts the path back to it", () => {
    const state = taps(startPlay(CARD), 1, 2, 7, 6);
    const cut = tapCell(state, CARD, 1);
    assert.deepEqual(cut.path, [0, 1]);
    assert.equal(cut.dirty, true);
    // The cut-off cells are free again.
    assert.deepEqual(tapCell(cut, CARD, 6).path, [0, 1, 6]);
  });

  void test("the start cuts the whole path off and ends the game in progress", () => {
    const state = tapCell(taps(startPlay(CARD), 1, 2, 7), CARD, 0);
    assert.deepEqual(state.path, [0]);
    assert.equal(playInProgress(state), false);
  });

  void test("the path ends on the goal: a free cell next to it adds nothing, a cut still works", () => {
    const atGoal = walked(TRAP_PATH);
    assert.equal(pathEnd(atGoal), GOAL);
    // 19 is free (off the trap path) and next to the goal.
    assert.equal(tapCell(atGoal, CARD, 19), atGoal);
    assert.deepEqual(tapCell(atGoal, CARD, 23).path, TRAP_PATH.slice(0, -1));
  });

  void test("a trap is walked onto without any judgement", () => {
    const state = taps(startPlay(CARD), 5, 10);
    assert.deepEqual(state.path, [0, 5, 10]);
    assert.equal(state.wrongFrom, null);
    assert.deepEqual(wrongTail(state), []);
  });
});

void describe("the cells a leading finger crosses", () => {
  // Poziom 1 grid, 5×5: cell = row * 5 + col.
  const along = (from: [number, number], to: [number, number]) =>
    cellsAlong({ col: from[0], row: from[1] }, { col: to[0], row: to[1] }, 5, 5);

  void test("a finger that stays in its cell crosses only that cell", () => {
    assert.deepEqual(along([0.3, 0.6], [0.8, 0.2]), [0]);
  });

  void test("a jump over cells in a row or a column crosses every cell between, in order, either way", () => {
    assert.deepEqual(along([0.5, 0.5], [3.5, 0.5]), [0, 1, 2, 3]);
    assert.deepEqual(along([3.5, 0.5], [0.5, 0.5]), [3, 2, 1, 0]);
    assert.deepEqual(along([1.5, 3.9], [1.5, 0.1]), [16, 11, 6, 1]);
  });

  void test("a cut corner goes through the cell the line crosses, each cell sharing a side with the one before", () => {
    // Right of the corner: across the column border first, cell 1, then down to 6.
    assert.deepEqual(along([0.2, 0.5], [1.5, 1.2]), [0, 1, 6]);
    // Below the corner: down first, cell 5, then right to 6.
    assert.deepEqual(along([0.5, 0.2], [1.2, 1.5]), [0, 5, 6]);
    // Exactly through the corner: the column changes first.
    assert.deepEqual(along([0.5, 0.5], [1.5, 1.5]), [0, 1, 6]);
    assert.deepEqual(along([1.5, 1.5], [0.5, 0.5]), [6, 5, 0]);
  });

  void test("cells off the board are left out", () => {
    assert.deepEqual(along([3.5, 0.5], [6.5, 0.5]), [3, 4]);
    assert.deepEqual(along([-0.5, 0.5], [1.5, 0.5]), [0, 1]);
  });

  void test("a long slanted line crosses the cells in the order the line meets their borders, in all four directions", () => {
    assert.deepEqual(along([0.2, 0.1], [3.8, 2.9]), [0, 1, 6, 7, 12, 13]);
    assert.deepEqual(along([3.8, 2.9], [0.2, 0.1]), [13, 12, 7, 6, 1, 0]);
    assert.deepEqual(along([0.2, 2.9], [3.8, 0.1]), [10, 11, 6, 7, 2, 3]);
    assert.deepEqual(along([3.8, 0.1], [0.2, 2.9]), [3, 2, 7, 6, 11, 10]);
  });

  void test("cells above and below the board are left out", () => {
    assert.deepEqual(along([2.5, -1.5], [2.5, 1.5]), [2, 7]);
    assert.deepEqual(along([2.5, 3.5], [2.5, 6.5]), [17, 22]);
  });

  void test("tapping the crossed cells one by one leads the path over a fast finger", () => {
    // The card's path runs 0 → 1 → 2 → 3 → 4 along the top row; one sample jumps from cell 0 to cell 3.
    const state = along([0.5, 0.5], [3.5, 0.5]).reduce(
      (current, cell) => tapCell(current, CARD, cell),
      startPlay(CARD),
    );
    assert.deepEqual(state.path, [0, 1, 2, 3]);
  });
});

void describe("the tap with slack", () => {
  // End on cell 6 (centre 1.5, 1.5), came from cell 1 above; free next: 5, 7, 11.
  const at6 = (): NumberMazePlayState => taps(startPlay(CARD), 1, 6);

  void test("a point on the path or on a free cell next to the end is that cell", () => {
    const state = at6();
    assert.equal(tapTarget(state, CARD, { col: 2.9, row: 1.1 }), 7);
    assert.equal(tapTarget(state, CARD, { col: 1.5, row: 0.5 }), 1);
  });

  void test("a point in the cell diagonal to the end reaches the nearest free cell next to the end", () => {
    const state = at6();
    // Cell 12 (2, 2), nearer the centre of 7 than of 11.
    assert.equal(tapTarget(state, CARD, { col: 2.3, row: 2.1 }), 7);
    // Cell 12 again, nearer 11.
    assert.equal(tapTarget(state, CARD, { col: 2.1, row: 2.3 }), 11);
    // Cell 10 (0, 2), nearer 5 than 11.
    assert.equal(tapTarget(state, CARD, { col: 0.8, row: 2.1 }), 5);
  });

  void test("a point 1.4 cells from the end's centre still reaches; one 1.6 away is just the cell under it", () => {
    const state = at6();
    const at = (distance: number) => ({
      col: 1.5 + distance * Math.cos(Math.PI / 6),
      row: 1.5 + distance * Math.sin(Math.PI / 6),
    });
    assert.equal(tapTarget(state, CARD, at(1.4)), 7);
    assert.equal(tapTarget(state, CARD, at(1.6)), 12);
    assert.equal(tapCell(state, CARD, 12), state, "the cell under the point is not next to the end");
  });

  void test("the slack never leads to a cell of the path: the nearest free cell wins even when the path cell is nearer", () => {
    // Cell 2 (2, 0) is diagonal to the end 6; the path cell 1 is nearest its point, but only free cells are added.
    assert.equal(tapTarget(at6(), CARD, { col: 2.1, row: 0.8 }), 7);
  });

  void test("a point exactly 1.5 cells from the end's centre still reaches", () => {
    assert.equal(tapTarget(startPlay(CARD), CARD, { col: 2, row: 0.5 }), 1);
  });

  void test("a tie goes to the first free cell", () => {
    // The corner between cells 7 and 11 below-right of the end 6 is as near one as the other: down (11) comes first.
    assert.equal(tapTarget(at6(), CARD, { col: 2, row: 2 }), 11);
  });

  void test("a point just off the left, top or bottom edge, out of the slack, is no cell and never a cell of another row", () => {
    // Left of the board in row 1 is not cell 4 of the row above, the end of this path.
    assert.equal(tapTarget(walked([0, 1, 2, 3, 4]), CARD, { col: -0.5, row: 1.2 }), null);
    assert.equal(tapTarget(startPlay(CARD), CARD, { col: 3.5, row: -0.5 }), null);
    assert.equal(tapTarget(startPlay(CARD), CARD, { col: 3.5, row: 5.5 }), null);
  });

  void test("a point on a cell of the path is that cell, even within the slack: the cut is exact", () => {
    const state = taps(startPlay(CARD), 1, 2, 7, 6);
    // The point lies in cell 0, within the slack of the end (1.5, 1.5) and nearer the centre of the free cell 5.
    assert.equal(tapTarget(state, CARD, { col: 0.9, row: 0.9 }), 0);
    assert.deepEqual(tapCell(state, CARD, 0).path, [0]);
  });

  void test("the slack reaches from just off the edge of the board", () => {
    // End on the start (centre 0.5, 0.5): free next 1 and 5; the point is nearer the centre of 5.
    assert.equal(tapTarget(startPlay(CARD), CARD, { col: -0.2, row: 0.9 }), 5);
  });

  void test("a point off the board and out of the slack is no cell", () => {
    assert.equal(tapTarget(startPlay(CARD), CARD, { col: -2, row: -2 }), null);
    assert.equal(tapTarget(startPlay(CARD), CARD, { col: 5.2, row: 4.5 }), null);
  });

  void test("the slack is off on the goal", () => {
    const atGoal = walked(CARD.path);
    // Cell 18 (3, 3) lies 0.85 from the goal's centre (4.5, 4.5).
    assert.equal(tapTarget(atGoal, CARD, { col: 3.9, row: 3.9 }), 18);
    assert.equal(tapTarget(atGoal, CARD, { col: 3.5, row: 4.5 }), 23);
    assert.equal(tapTarget(atGoal, CARD, { col: 5.1, row: 4.5 }), null);
  });
});

void describe("the keyboard", () => {
  void test("an arrow to a free cell adds it", () => {
    assert.deepEqual(keys(startPlay(CARD), "ArrowRight", "ArrowRight", "ArrowDown").path, [0, 1, 2, 7]);
  });

  void test("an arrow onto the previous cell of the path cuts the last cell off", () => {
    const state = keys(startPlay(CARD), "ArrowRight", "ArrowDown", "ArrowUp");
    assert.deepEqual(state.path, [0, 1]);
    assert.equal(state.dirty, true);
  });

  void test("an arrow onto an earlier cell of the path or off the board does nothing", () => {
    const loop = taps(startPlay(CARD), 1, 6, 5);
    assert.equal(pressKey(loop, CARD, "ArrowUp"), loop, "cell 0 is on the path, not the previous cell");
    assert.equal(pressKey(loop, CARD, "ArrowLeft"), loop, "off the board");
    const start = startPlay(CARD);
    assert.equal(pressKey(start, CARD, "ArrowUp"), start);
    assert.equal(pressKey(start, CARD, "ArrowLeft"), start);
  });

  void test("no arrow adds a cell past the goal, the arrow back still cuts", () => {
    const atGoal = walked(CARD.path);
    assert.equal(pressKey(atGoal, CARD, "ArrowLeft"), atGoal);
    assert.deepEqual(pressKey(atGoal, CARD, "ArrowUp").path, CARD.path.slice(0, -1));
  });

  void test("Backspace and Delete cut the last cell off, never the start", () => {
    const state = taps(startPlay(CARD), 1, 2);
    assert.deepEqual(pressKey(state, CARD, "Backspace").path, [0, 1]);
    assert.deepEqual(pressKey(state, CARD, "Delete").path, [0, 1]);
    const start = startPlay(CARD);
    assert.equal(pressKey(start, CARD, "Backspace"), start);
    assert.equal(pressKey(start, CARD, "Delete"), start);
  });

  void test("other keys leave the same state", () => {
    const state = taps(startPlay(CARD), 1);
    for (const key of [" ", "x", "Escape", "Tab", ""]) {
      assert.equal(pressKey(state, CARD, key), state, `key "${key}"`);
    }
  });

  void test("Enter checks only when the check is ready", () => {
    const partial = taps(startPlay(CARD), 1, 2);
    assert.equal(pressKey(partial, CARD, "Enter"), partial);
    assert.equal(pressKey(walked(CARD.path), CARD, "Enter").solved, true);
  });
});

void describe("checking", () => {
  void test("the check waits for the goal and, after a check, for a change of the path", () => {
    const before = walked(CARD.path.slice(0, -1));
    assert.equal(canCheck(before, CARD), false, "before the goal");
    assert.equal(checkPlay(before, CARD), before, "not ready: no check");
    const atGoal = walked(TRAP_PATH);
    assert.equal(canCheck(atGoal, CARD), true, "on the goal");
    const checked = checkPlay(atGoal, CARD);
    assert.equal(canCheck(checked, CARD), false, "after the check");
    assert.equal(checkPlay(checked, CARD), checked);
    const changed = taps(checked, 23, 24);
    assert.deepEqual(changed.path, TRAP_PATH);
    assert.equal(canCheck(changed, CARD), true, "after a change");
  });

  void test("the card's path solves the card", () => {
    const state = checkPlay(walked(CARD.path), CARD);
    assert.equal(state.solved, true);
    assert.equal(state.dirty, false);
    assert.equal(state.wrongFrom, null);
    assert.deepEqual(wrongTail(state), []);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state, CARD), false);
  });

  void test("a path over a trap frames the trap and turns the rest of the path into the tail", () => {
    const state = checkPlay(walked(TRAP_PATH), CARD);
    assert.equal(state.solved, false);
    assert.equal(state.dirty, false);
    assert.equal(state.wrongFrom, 5);
    assert.deepEqual(wrongTail(state), [5, 10, 15, 20, 21, 22, 23, 24]);
    assert.deepEqual(state.path, TRAP_PATH, "the path stays");
    assert.equal(playInProgress(state), true);
  });

  void test("a first step off the card's path frames the cell after the start and the whole rest is the tail", () => {
    const path = [0, 5, 10, 15, 20, 21, 22, 23, 24];
    const state = checkPlay(walked(path), CARD);
    assert.equal(state.wrongFrom, 5);
    assert.deepEqual(wrongTail(state), path.slice(1));
  });

  void test("a shortcut over the card's own cells frames the first cell out of turn", () => {
    const state = checkPlay(walked(SHORTCUT_PATH), CARD);
    assert.equal(state.solved, false);
    assert.equal(state.wrongFrom, 13);
    assert.deepEqual(wrongTail(state), [13, 14, 19, 24]);
  });

  void test("a solved card takes no taps and no keys", () => {
    const solved = checkPlay(walked(CARD.path), CARD);
    assert.equal(tapCell(solved, CARD, 19), solved);
    assert.equal(tapCell(solved, CARD, 0), solved);
    for (const key of ["ArrowUp", "ArrowLeft", "Backspace", "Delete", "Enter"]) {
      assert.equal(pressKey(solved, CARD, key), solved, `key "${key}"`);
    }
  });
});

void describe("cutting around the framed cell", () => {
  const checked = (): NumberMazePlayState => checkPlay(walked(TRAP_PATH), CARD);

  void test("a cut behind the framed cell keeps the frame and a shorter tail", () => {
    const state = tapCell(checked(), CARD, 10);
    assert.equal(state.wrongFrom, 5);
    assert.deepEqual(wrongTail(state), [5, 10]);
    assert.equal(state.dirty, true);
  });

  void test("a cut onto the framed cell keeps the frame", () => {
    const state = tapCell(checked(), CARD, 5);
    assert.equal(state.wrongFrom, 5);
    assert.deepEqual(wrongTail(state), [5]);
  });

  void test("a cut before the framed cell takes the frame and the tail off", () => {
    const state = tapCell(checked(), CARD, 6);
    assert.equal(state.wrongFrom, null);
    assert.deepEqual(wrongTail(state), []);
    // Walking back onto the same trap does not frame it again before a check.
    assert.equal(tapCell(state, CARD, 5).wrongFrom, null);
  });

  void test("Backspace back to the framed cell's previous cell takes the frame off", () => {
    const state = keys(tapCell(checked(), CARD, 5), "Backspace");
    assert.equal(state.wrongFrom, null);
  });

  void test("after a cut behind the framed cell new cells up to the goal join the tail until the next check", () => {
    const state = taps(tapCell(checked(), CARD, 10), 11, 12, 13, 14, 19, 24);
    assert.equal(state.wrongFrom, 5);
    assert.deepEqual(wrongTail(state), [5, 10, 11, 12, 13, 14, 19, 24]);
    assert.equal(canCheck(state, CARD), true);
    const again = checkPlay(state, CARD);
    assert.equal(again.wrongFrom, 5);
    assert.equal(again.dirty, false);
  });

  void test("a fixed path after a wrong check solves the card", () => {
    const fixed = taps(tapCell(checked(), CARD, 6), 11, 12, 13, 14, 19, 24);
    assert.deepEqual(fixed.path, CARD.path);
    const state = checkPlay(fixed, CARD);
    assert.equal(state.solved, true);
    assert.equal(state.wrongFrom, null);
  });
});

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

void describe("cards from the generator", () => {
  for (const level of NUMBER_MAZE_LEVELS) {
    void test(`${level.id}: the card's path walked by taps and by keys solves the card`, () => {
      for (let seed = 1; seed <= 5; seed += 1) {
        const card = generateNumberMazeCard(seeded(seed), level);
        assert.ok(card !== null, `seed ${seed}`);
        const byTaps = card.path.slice(1).reduce((s, cell) => tapCell(s, card, cell), startPlay(card));
        assert.deepEqual(byTaps.path, card.path, `seed ${seed}`);
        assert.equal(canCheck(byTaps, card), true, `seed ${seed}`);
        assert.equal(checkPlay(byTaps, card).solved, true, `seed ${seed}`);

        const arrows = card.path.slice(1).map((cell, index) => {
          const from = card.path[index];
          if (cell === from + 1) return "ArrowRight";
          if (cell === from - 1) return "ArrowLeft";
          return cell > from ? "ArrowDown" : "ArrowUp";
        });
        const byKeys = [...arrows, "Enter"].reduce((s, key) => pressKey(s, card, key), startPlay(card));
        assert.equal(byKeys.solved, true, `seed ${seed}`);
      }
    });
  }
});
