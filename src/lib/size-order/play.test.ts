// Provenance: size-order-on-screen (S-63, phase 1). The rules of the on-screen "Od najmniejszego" game (US-46): places
// given by tapping from the smallest, taking a place off with every higher one, the check button, wrong rows and the
// keyboard.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answerOf, type SizeOrderCard } from "./card.ts";
import { generateSizeOrderCard } from "./generate.ts";
import { SIZE_ORDER_LEVELS } from "./levels.ts";
import {
  canCheck,
  checkPlay,
  placeOf,
  playInProgress,
  pressKey,
  startPlay,
  tapPicture,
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

/** The places of each row from the card: [2, 4, 1, 3] for the first row, and so on. */
const ANSWERS = CARD.rows.map((row) => answerOf(row));

/** The order in which a row's pictures are tapped to give them the right places: the index of place 1, then 2… */
function rightOrder(row: number): number[] {
  return ANSWERS[row]
    .map((place, col) => ({ place, col }))
    .sort((a, b) => a.place - b.place)
    .map(({ col }) => col);
}

function tapAll(state: SizeOrderPlayState, row: number, order: readonly number[]): SizeOrderPlayState {
  return order.reduce((next, col) => tapPicture(next, row, col), state);
}

/** Every row given its places in the right order, not yet checked. */
function solvedRows(): SizeOrderPlayState {
  return CARD.rows.reduce((state, _row, index) => tapAll(state, index, rightOrder(index)), startPlay(CARD));
}

void describe("giving places", () => {
  void test("starts empty and not in progress", () => {
    const state = startPlay(CARD);
    assert.equal(state.itemCount, 4);
    assert.deepEqual(state.taken, [[], [], [], []]);
    assert.equal(placeOf(state, 0, 1), 0);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state), false);
  });

  void test("each tap gives the picture the next place, counted from 1", () => {
    let state = tapPicture(startPlay(CARD), 0, 2);
    assert.equal(placeOf(state, 0, 2), 1);
    state = tapPicture(state, 0, 0);
    state = tapPicture(state, 0, 3);
    assert.equal(placeOf(state, 0, 0), 2);
    assert.equal(placeOf(state, 0, 3), 3);
    assert.equal(placeOf(state, 0, 1), 0);
    assert.equal(playInProgress(state), true);
  });

  void test("a tap on a picture with a place takes it off with every higher place of the row", () => {
    let state = tapAll(startPlay(CARD), 1, [3, 0, 2, 1]);
    state = tapPicture(state, 1, 0);
    assert.deepEqual(state.taken[1], [3]);
    assert.equal(placeOf(state, 1, 3), 1);
    assert.equal(placeOf(state, 1, 0), 0);
    assert.equal(placeOf(state, 1, 2), 0);
  });

  void test("the last place can be taken off by tapping it, and the row can be filled again", () => {
    let state = tapAll(startPlay(CARD), 2, [1, 0]);
    state = tapPicture(state, 2, 0);
    assert.deepEqual(state.taken[2], [1]);
    state = tapPicture(state, 2, 0);
    assert.deepEqual(state.taken[2], [1, 0]);
  });

  void test("rows are independent", () => {
    const state = tapPicture(tapPicture(startPlay(CARD), 0, 1), 2, 3);
    assert.deepEqual(state.taken, [[1], [], [3], []]);
  });

  void test("a row or picture out of range changes nothing", () => {
    const start = startPlay(CARD);
    assert.equal(tapPicture(start, -1, 0), start);
    assert.equal(tapPicture(start, 4, 0), start);
    assert.equal(tapPicture(start, 0, -1), start);
    assert.equal(tapPicture(start, 0, 4), start);
  });
});

void describe("checking", () => {
  void test("is off until every picture of every row has a place", () => {
    assert.equal(canCheck(tapPicture(startPlay(CARD), 0, 1)), false);
    const full = solvedRows();
    assert.equal(canCheck(full), true);
    assert.equal(canCheck(tapPicture(full, 3, rightOrder(3)[3])), false);
  });

  void test("the right places solve the card", () => {
    const state = checkPlay(solvedRows(), CARD);
    assert.equal(state.solved, true);
    assert.deepEqual(state.wrong, []);
    assert.equal(playInProgress(state), false);
  });

  void test("a row with two pictures swapped is wrong, and only that row", () => {
    let state = startPlay(CARD);
    for (let row = 0; row < CARD.rows.length; row += 1) {
      const order = [...rightOrder(row)];
      if (row === 2) {
        [order[0], order[1]] = [order[1], order[0]];
      }
      state = tapAll(state, row, order);
    }
    const checked = checkPlay(state, CARD);
    assert.equal(checked.solved, false);
    assert.deepEqual(checked.wrong, [2]);
  });

  void test("the reverse order is wrong in every row", () => {
    const state = CARD.rows.reduce(
      (next, _row, index) => tapAll(next, index, [...rightOrder(index)].reverse()),
      startPlay(CARD),
    );
    assert.deepEqual(checkPlay(state, CARD).wrong, [0, 1, 2, 3]);
  });

  void test("after a wrong check the button waits for a change, and a change clears that row's mark", () => {
    let state = CARD.rows.reduce(
      (next, _row, index) => tapAll(next, index, index < 2 ? [...rightOrder(index)].reverse() : rightOrder(index)),
      startPlay(CARD),
    );
    state = checkPlay(state, CARD);
    assert.deepEqual(state.wrong, [0, 1]);
    assert.equal(canCheck(state), false);
    state = tapPicture(state, 1, rightOrder(1).at(-1) ?? 0);
    assert.deepEqual(state.wrong, [0]);
    assert.equal(canCheck(state), false);
    state = tapAll(state, 1, rightOrder(1));
    assert.equal(canCheck(state), true);
  });

  void test("checking while not ready changes nothing", () => {
    const state = tapPicture(startPlay(CARD), 0, 1);
    assert.equal(checkPlay(state, CARD), state);
  });

  void test("a solved card takes no more changes", () => {
    const solved = checkPlay(solvedRows(), CARD);
    assert.equal(tapPicture(solved, 0, 1), solved);
    assert.equal(pressKey(solved, CARD, "Backspace"), solved);
    assert.equal(pressKey(solved, CARD, "ArrowDown"), solved);
  });

  void test("on every generated card the answer order solves it and any single swap does not", () => {
    for (const level of SIZE_ORDER_LEVELS) {
      let seed = level.id.length;
      const random = (): number => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      for (let draw = 0; draw < 3; draw += 1) {
        const card = generateSizeOrderCard(random, level);
        assert.ok(card);
        const order = card.rows.map((row) =>
          answerOf(row)
            .map((place, col) => ({ place, col }))
            .sort((a, b) => a.place - b.place)
            .map(({ col }) => col),
        );
        const fill = (orders: readonly (readonly number[])[]): SizeOrderPlayState =>
          orders.reduce(
            (state, list, row) => list.reduce((next, col) => tapPicture(next, row, col), state),
            startPlay(card),
          );
        assert.equal(checkPlay(fill(order), card).solved, true);
        const swapped = order.map((list, row) => (row === 0 ? [list[1], list[0], ...list.slice(2)] : list));
        assert.deepEqual(checkPlay(fill(swapped), card).wrong, [0]);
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
  });

  void test("Space taps the picture under the cursor: gives a place, then takes it off", () => {
    let state = pressKey(pressKey(startPlay(CARD), CARD, "ArrowDown"), CARD, "ArrowRight");
    state = pressKey(state, CARD, " ");
    assert.deepEqual(state.taken[0], [1]);
    state = pressKey(state, CARD, " ");
    assert.deepEqual(state.taken[0], []);
  });

  void test("Backspace and Delete take off the last place of the cursor row", () => {
    let state = pressKey(tapAll(startPlay(CARD), 2, [3, 0, 1]), CARD, "ArrowDown");
    state = tapPicture(state, 2, 1);
    state = tapPicture(state, 2, 1);
    assert.deepEqual(state.taken[2], [3, 0, 1]);
    state = pressKey(state, CARD, "Backspace");
    assert.deepEqual(state.taken[2], [3, 0]);
    state = pressKey(state, CARD, "Delete");
    assert.deepEqual(state.taken[2], [3]);
  });

  void test("keys with no cursor, other keys and an empty row change nothing", () => {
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
