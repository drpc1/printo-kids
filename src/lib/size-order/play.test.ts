// Provenance: size-order-on-screen (S-63, phase 4). The rules of the on-screen "Od najmniejszego" game (US-46): the
// child drags a picture to another place of its row and the others shift (an insertion), the check button, wrong rows
// and the keyboard (Space picks up and drops, arrows move).
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answerOf, type SizeOrderCard } from "./card.ts";
import { generateSizeOrderCard } from "./generate.ts";
import { SIZE_ORDER_LEVELS } from "./levels.ts";
import {
  canCheck,
  checkPlay,
  moveInRow,
  playInProgress,
  pressKey,
  startPlay,
  type SizeOrderPlayState,
} from "./play.ts";

/** Four rows of four pictures; the heights are in the order the pictures stand on the card. */
const HEIGHTS = [
  [0.63, 1, 0.5, 0.79],
  [1, 0.5, 0.79, 0.63],
  [0.5, 0.63, 1, 0.79],
  [0.79, 0.5, 0.63, 1],
];

const CARD: SizeOrderCard = {
  levelId: "sredni",
  rows: HEIGHTS.map((heights, index) => ({
    picture: { kind: "shape", id: "circle" },
    heights,
    crayon: index % 2 === 0 ? "red" : "blue",
  })),
};

/** The pictures of a row from the smallest: the order that solves it (row 0 is [2, 0, 3, 1]). */
function rightOrder(card: SizeOrderCard, row: number): number[] {
  return answerOf(card.rows[row])
    .map((place, picture) => ({ place, picture }))
    .sort((a, b) => a.place - b.place)
    .map(({ picture }) => picture);
}

/** Drags the pictures of a row, one insertion at a time, until the row stands in the given order. */
function arrange(state: SizeOrderPlayState, row: number, target: readonly number[]): SizeOrderPlayState {
  return target.reduce((next, picture, position) => {
    const from = next.order[row].indexOf(picture);
    return moveInRow(next, row, from, position);
  }, state);
}

/** Every row of the card dragged into the right order, not yet checked. */
function solvedRows(card: SizeOrderCard = CARD): SizeOrderPlayState {
  return card.rows.reduce((state, _row, index) => arrange(state, index, rightOrder(card, index)), startPlay(card));
}

void describe("moving a picture in its row", () => {
  void test("starts in the order of the card, nothing moved and not in progress", () => {
    const state = startPlay(CARD);
    assert.equal(state.itemCount, 4);
    assert.deepEqual(state.order, [
      [0, 1, 2, 3],
      [0, 1, 2, 3],
      [0, 1, 2, 3],
      [0, 1, 2, 3],
    ]);
    assert.deepEqual(state.moved, [false, false, false, false]);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state), false);
  });

  void test("a picture dragged forward is inserted there and the ones in between shift back", () => {
    assert.deepEqual(moveInRow(startPlay(CARD), 0, 0, 2).order[0], [1, 2, 0, 3]);
    assert.deepEqual(moveInRow(startPlay(CARD), 0, 0, 3).order[0], [1, 2, 3, 0]);
  });

  void test("a picture dragged back is inserted there and the ones in between shift forward", () => {
    assert.deepEqual(moveInRow(startPlay(CARD), 0, 3, 1).order[0], [0, 3, 1, 2]);
    assert.deepEqual(moveInRow(startPlay(CARD), 0, 3, 0).order[0], [3, 0, 1, 2]);
  });

  void test("a picture in the middle moves without disturbing the order of the others", () => {
    const state = moveInRow(moveInRow(startPlay(CARD), 1, 1, 3), 1, 2, 0);
    assert.deepEqual(state.order[1], [3, 0, 2, 1]);
    // After the first drag the row is [0, 2, 3, 1]; the second takes 3 to the front and 0 and 2 keep their order.
    assert.deepEqual(moveInRow(startPlay(CARD), 1, 1, 3).order[1], [0, 2, 3, 1]);
  });

  void test("a move marks the row as moved, puts the check on hold and keeps the other rows", () => {
    const state = moveInRow(startPlay(CARD), 2, 0, 1);
    assert.deepEqual(state.moved, [false, false, true, false]);
    assert.equal(state.dirty, true);
    assert.deepEqual(state.order[0], [0, 1, 2, 3]);
    assert.deepEqual(state.order[3], [0, 1, 2, 3]);
    assert.equal(playInProgress(state), true);
  });

  void test("the same place, a position or a row out of range change nothing", () => {
    const start = startPlay(CARD);
    assert.equal(moveInRow(start, 0, 2, 2), start);
    assert.equal(moveInRow(start, -1, 0, 1), start);
    assert.equal(moveInRow(start, 4, 0, 1), start);
    assert.equal(moveInRow(start, 0, -1, 1), start);
    assert.equal(moveInRow(start, 0, 0, 4), start);
    assert.equal(moveInRow(start, 0, 0.5, 1), start);
  });

  void test("a row stays moved after its pictures are put back where they were", () => {
    const state = moveInRow(moveInRow(startPlay(CARD), 0, 0, 3), 0, 3, 0);
    assert.deepEqual(state.order[0], [0, 1, 2, 3]);
    assert.equal(state.moved[0], true);
  });
});

void describe("checking", () => {
  void test("is off until a picture of any row was moved, then on", () => {
    assert.equal(canCheck(startPlay(CARD)), false);
    assert.equal(canCheck(moveInRow(startPlay(CARD), 0, 0, 1)), true);
    assert.equal(canCheck(moveInRow(startPlay(CARD), 3, 0, 1)), true);
    assert.equal(canCheck(solvedRows()), true);
  });

  void test("a row left alone is wrong when the others were moved and checked", () => {
    const threeRows = CARD.rows
      .slice(0, 3)
      .reduce((state, _row, index) => arrange(state, index, rightOrder(CARD, index)), startPlay(CARD));
    const checked = checkPlay(threeRows, CARD);
    assert.equal(checked.solved, false);
    assert.deepEqual(checked.wrong, [3]);
  });

  void test("Enter on a card nothing was moved on checks nothing", () => {
    const start = startPlay(CARD);
    assert.equal(pressKey(start, CARD, "Enter"), start);
  });

  void test("the right order in every row solves the card", () => {
    const state = checkPlay(solvedRows(), CARD);
    assert.equal(state.solved, true);
    assert.deepEqual(state.wrong, []);
    assert.equal(playInProgress(state), false);
  });

  void test("one picture in the wrong place makes that row wrong and only that row", () => {
    let state = solvedRows();
    state = moveInRow(state, 2, 0, 1);
    const checked = checkPlay(state, CARD);
    assert.equal(checked.solved, false);
    assert.deepEqual(checked.wrong, [2]);
  });

  void test("the reverse order is wrong in every row", () => {
    const state = CARD.rows.reduce(
      (next, _row, index) => arrange(next, index, [...rightOrder(CARD, index)].reverse()),
      startPlay(CARD),
    );
    assert.deepEqual(checkPlay(state, CARD).wrong, [0, 1, 2, 3]);
  });

  void test("the order of the card is wrong in every row, even for a row moved and put back", () => {
    const state = CARD.rows.reduce(
      (next, _row, index) => moveInRow(moveInRow(next, index, 0, 1), index, 1, 0),
      startPlay(CARD),
    );
    assert.equal(canCheck(state), true);
    assert.deepEqual(checkPlay(state, CARD).wrong, [0, 1, 2, 3]);
  });

  void test("after a wrong check the button waits for a change, and a change clears that row's mark", () => {
    let state = CARD.rows.reduce(
      (next, _row, index) =>
        arrange(next, index, index < 2 ? [...rightOrder(CARD, index)].reverse() : rightOrder(CARD, index)),
      startPlay(CARD),
    );
    state = checkPlay(state, CARD);
    assert.deepEqual(state.wrong, [0, 1]);
    assert.equal(canCheck(state), false);
    state = moveInRow(state, 1, 0, 3);
    assert.deepEqual(state.wrong, [0]);
    assert.equal(canCheck(state), true);
    state = arrange(arrange(state, 0, rightOrder(CARD, 0)), 1, rightOrder(CARD, 1));
    assert.equal(checkPlay(state, CARD).solved, true);
  });

  void test("checking while not ready changes nothing", () => {
    const start = startPlay(CARD);
    assert.equal(checkPlay(start, CARD), start);
    const checked = checkPlay(moveInRow(start, 0, 0, 1), CARD);
    assert.equal(checkPlay(checked, CARD), checked);
  });

  void test("a solved card takes no more changes", () => {
    const solved = checkPlay(solvedRows(), CARD);
    assert.equal(moveInRow(solved, 0, 0, 1), solved);
    assert.equal(pressKey(solved, CARD, "ArrowDown"), solved);
    assert.equal(pressKey(solved, CARD, " "), solved);
  });

  void test("on every generated card the answer order solves it and one adjacent swap does not", () => {
    for (const level of SIZE_ORDER_LEVELS) {
      let seed = level.id.length;
      const random = (): number => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      for (let draw = 0; draw < 3; draw += 1) {
        const card = generateSizeOrderCard(random, level);
        assert.ok(card);
        assert.equal(checkPlay(solvedRows(card), card).solved, true);
        const swapped = moveInRow(solvedRows(card), 0, 0, 1);
        assert.deepEqual(checkPlay(swapped, card).wrong, [0]);
      }
    }
  });
});

void describe("keyboard", () => {
  void test("the first arrow puts the cursor on the first picture; arrows move and stop at the edges", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowDown");
    assert.deepEqual(state.cursor, { row: 0, col: 0 });
    state = pressKey(pressKey(state, CARD, "ArrowLeft"), CARD, "ArrowUp");
    assert.deepEqual(state.cursor, { row: 0, col: 0 });
    state = pressKey(pressKey(state, CARD, "ArrowDown"), CARD, "ArrowRight");
    assert.deepEqual(state.cursor, { row: 1, col: 1 });
    for (let index = 0; index < 8; index += 1) {
      state = pressKey(pressKey(state, CARD, "ArrowDown"), CARD, "ArrowRight");
    }
    assert.deepEqual(state.cursor, { row: 3, col: 3 });
    assert.equal(state.moved.some(Boolean), false);
  });

  void test("Space picks up the picture under the cursor and drops it again", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowDown");
    assert.equal(state.lifted, false);
    state = pressKey(state, CARD, " ");
    assert.equal(state.lifted, true);
    state = pressKey(state, CARD, " ");
    assert.equal(state.lifted, false);
    assert.deepEqual(state.order[0], [0, 1, 2, 3]);
  });

  void test("Left and Right move a picked-up picture one place and the cursor follows it", () => {
    let state = pressKey(pressKey(startPlay(CARD), CARD, "ArrowDown"), CARD, " ");
    state = pressKey(state, CARD, "ArrowRight");
    state = pressKey(state, CARD, "ArrowRight");
    assert.deepEqual(state.order[0], [1, 2, 0, 3]);
    assert.deepEqual(state.cursor, { row: 0, col: 2 });
    assert.equal(state.moved[0], true);
    assert.equal(state.lifted, true);
    state = pressKey(state, CARD, "ArrowLeft");
    assert.deepEqual(state.order[0], [1, 0, 2, 3]);
    assert.deepEqual(state.cursor, { row: 0, col: 1 });
  });

  void test("a picked-up picture stops at the ends of its row", () => {
    let state = pressKey(pressKey(startPlay(CARD), CARD, "ArrowDown"), CARD, " ");
    const atStart = pressKey(state, CARD, "ArrowLeft");
    assert.equal(atStart, state);
    state = pressKey(pressKey(pressKey(state, CARD, "ArrowRight"), CARD, "ArrowRight"), CARD, "ArrowRight");
    assert.deepEqual(state.order[0], [1, 2, 3, 0]);
    assert.equal(pressKey(state, CARD, "ArrowRight"), state);
  });

  void test("Up and Down drop the picture and move the cursor to the next row", () => {
    let state = pressKey(pressKey(startPlay(CARD), CARD, "ArrowDown"), CARD, " ");
    state = pressKey(state, CARD, "ArrowDown");
    assert.equal(state.lifted, false);
    assert.deepEqual(state.cursor, { row: 1, col: 0 });
    assert.deepEqual(state.order[0], [0, 1, 2, 3]);
  });

  void test("a drag takes over from the keyboard", () => {
    const state = moveInRow(pressKey(pressKey(startPlay(CARD), CARD, "ArrowDown"), CARD, " "), 1, 0, 2);
    assert.equal(state.cursor, null);
    assert.equal(state.lifted, false);
  });

  void test("Space without a cursor and other keys change nothing", () => {
    const start = startPlay(CARD);
    assert.equal(pressKey(start, CARD, " "), start);
    assert.equal(pressKey(start, CARD, "Backspace"), start);
    const cursor = pressKey(start, CARD, "ArrowDown");
    assert.equal(pressKey(cursor, CARD, "x"), cursor);
    assert.equal(pressKey(cursor, CARD, "Backspace"), cursor);
  });

  void test("Enter checks when ready and is ignored otherwise", () => {
    const start = startPlay(CARD);
    assert.equal(pressKey(start, CARD, "Enter"), start);
    assert.equal(pressKey(solvedRows(), CARD, "Enter").solved, true);
  });
});

void describe("edges the mutation run pointed at", () => {
  void test("a fresh game is dirty, nothing is lifted and no row is wrong", () => {
    const state = startPlay(CARD);
    assert.equal(state.dirty, true);
    assert.equal(state.lifted, false);
    assert.deepEqual(state.wrong, []);
  });

  void test("a lifted picture can move from the second place to the first, and not past the ends", () => {
    const lifted = { ...startPlay(CARD), cursor: { row: 0, col: 1 }, lifted: true };
    const left = pressKey(lifted, CARD, "ArrowLeft");
    assert.deepEqual(left.order[0], [1, 0, 2, 3]);
    assert.deepEqual(left.cursor, { row: 0, col: 0 });
    assert.equal(pressKey(left, CARD, "ArrowLeft"), left, "the first place stops");
    const last = { ...startPlay(CARD), cursor: { row: 0, col: 3 }, lifted: true };
    assert.equal(pressKey(last, CARD, "ArrowRight"), last, "the last place stops");
  });

  void test("Up and Down move the cursor between rows, and an unknown arrow key changes nothing", () => {
    const at = { ...startPlay(CARD), cursor: { row: 1, col: 2 } };
    assert.deepEqual(pressKey(at, CARD, "ArrowUp").cursor, { row: 0, col: 2 });
    assert.deepEqual(pressKey(at, CARD, "ArrowDown").cursor, { row: 2, col: 2 });
    assert.equal(pressKey(at, CARD, "ArrowFoo"), at);
  });

  void test("a solved card has no cursor, nothing lifted and is not dirty", () => {
    const ready = { ...solvedRows(), cursor: { row: 0, col: 0 }, lifted: true };
    const solved = pressKey(ready, CARD, "Enter");
    assert.equal(solved.solved, true);
    assert.equal(solved.dirty, false);
    assert.equal(solved.lifted, false);
    assert.equal(solved.cursor, null);
  });
});
