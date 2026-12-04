// Provenance: odd-one-out-on-screen (S-62, phase 1). The rules of the on-screen "Który nie pasuje" game (US-45):
// one pick per row, moving and taking it off, the check button, wrong rows and the keyboard.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  canCheck,
  checkPlay,
  playInProgress,
  pressKey,
  startPlay,
  tapPicture,
  type OddOneOutPlayState,
} from "./play.ts";
import type { OddItem, OddOneOutCard } from "./rules.ts";

const ITEM: OddItem = { shape: "circle", icon: null, size: "big", count: 1, crayon: null };
const ANSWERS = [2, 0, 3, 1];

function card(answers: readonly number[] = ANSWERS): OddOneOutCard {
  return {
    levelId: "latwy",
    colors: false,
    key: "test",
    rows: answers.map((answer) => ({ rule: "shape", items: [ITEM, ITEM, ITEM, ITEM], answer })),
  };
}

const CARD = card();

/** A state with every row holding `picks`, not yet checked. */
function filled(picks: readonly number[] = ANSWERS): OddOneOutPlayState {
  return { ...startPlay(CARD), picks };
}

void describe("tapping a picture", () => {
  void test("starts empty and not in progress", () => {
    const state = startPlay(CARD);
    assert.deepEqual(state.picks, [null, null, null, null]);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state), false);
  });

  void test("a tap picks, another tap in the row moves the pick, the same tap takes it off", () => {
    let state = tapPicture(startPlay(CARD), 1, 2);
    assert.deepEqual(state.picks, [null, 2, null, null]);
    state = tapPicture(state, 1, 0);
    assert.deepEqual(state.picks, [null, 0, null, null]);
    state = tapPicture(state, 1, 0);
    assert.deepEqual(state.picks, [null, null, null, null]);
  });

  void test("a pick in one row leaves the others alone", () => {
    const state = tapPicture(tapPicture(startPlay(CARD), 0, 1), 2, 3);
    assert.deepEqual(state.picks, [1, null, 3, null]);
    assert.equal(playInProgress(state), true);
  });

  void test("a row or picture out of range changes nothing", () => {
    const start = startPlay(CARD);
    assert.equal(tapPicture(start, -1, 0), start);
    assert.equal(tapPicture(start, 4, 0), start);
    assert.equal(tapPicture(start, 0, -1), start);
  });
});

void describe("checking", () => {
  void test("is off until every row has a pick", () => {
    assert.equal(canCheck(tapPicture(startPlay(CARD), 0, 1)), false);
    assert.equal(canCheck(filled()), true);
  });

  void test("the right picks solve the card", () => {
    const state = checkPlay(filled(), CARD);
    assert.equal(state.solved, true);
    assert.deepEqual(state.wrong, []);
    assert.equal(playInProgress(state), false);
  });

  void test("each wrong pick is a wrong row, and only those rows", () => {
    const picks = [2, 1, 3, 0];
    const state = checkPlay(filled(picks), CARD);
    assert.equal(state.solved, false);
    assert.deepEqual(state.wrong, [1, 3]);
  });

  void test("every pick that is not the answer is wrong", () => {
    for (let row = 0; row < ANSWERS.length; row += 1) {
      for (let pick = 0; pick < 4; pick += 1) {
        const picks = [...ANSWERS];
        picks[row] = pick;
        const state = checkPlay(filled(picks), CARD);
        assert.equal(state.solved, pick === ANSWERS[row], `row ${row} pick ${pick}`);
        assert.deepEqual(state.wrong, pick === ANSWERS[row] ? [] : [row]);
      }
    }
  });

  void test("after a wrong check the button waits for a change, and a change clears that row's mark", () => {
    let state = checkPlay(filled([2, 1, 3, 0]), CARD);
    assert.equal(canCheck(state), false);
    state = tapPicture(state, 1, 0);
    assert.deepEqual(state.wrong, [3]);
    assert.equal(canCheck(state), true);
  });

  void test("checking while not ready changes nothing", () => {
    const state = tapPicture(startPlay(CARD), 0, 1);
    assert.equal(checkPlay(state, CARD), state);
  });

  void test("a solved card takes no more changes", () => {
    const solved = checkPlay(filled(), CARD);
    assert.equal(tapPicture(solved, 0, 1), solved);
    assert.equal(pressKey(solved, CARD, "Backspace"), solved);
  });
});

void describe("keyboard", () => {
  void test("the first arrow picks the first picture; arrows move and stop at the edges", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowDown");
    assert.deepEqual(state.cursor, { row: 0, col: 0 });
    state = pressKey(state, CARD, "ArrowLeft");
    state = pressKey(state, CARD, "ArrowUp");
    assert.deepEqual(state.cursor, { row: 0, col: 0 });
    state = pressKey(pressKey(state, CARD, "ArrowDown"), CARD, "ArrowRight");
    assert.deepEqual(state.cursor, { row: 1, col: 1 });
    for (let index = 0; index < 8; index += 1) {
      state = pressKey(pressKey(state, CARD, "ArrowDown"), CARD, "ArrowRight");
    }
    assert.deepEqual(state.cursor, { row: 3, col: 3 });
  });

  void test("a digit picks that picture in the cursor row; the same digit takes it off", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowDown");
    state = pressKey(state, CARD, "3");
    assert.deepEqual(state.picks, [2, null, null, null]);
    state = pressKey(state, CARD, "3");
    assert.deepEqual(state.picks, [null, null, null, null]);
  });

  void test("a digit past the row's last picture, and keys with no cursor, change nothing", () => {
    const start = startPlay(CARD);
    assert.equal(pressKey(start, CARD, "1"), start);
    const cursor = pressKey(start, CARD, "ArrowDown");
    assert.equal(pressKey(cursor, CARD, "5"), cursor);
    assert.equal(pressKey(cursor, CARD, "x"), cursor);
  });

  void test("Backspace takes the pick off and Enter checks when ready", () => {
    let state = pressKey({ ...filled(), cursor: { row: 2, col: 0 } }, CARD, "Backspace");
    assert.equal(state.picks[2], null);
    assert.equal(pressKey(state, CARD, "Enter"), state);
    state = pressKey(pressKey(state, CARD, "1"), CARD, "Enter");
    assert.equal(state.solved, false);
    assert.deepEqual(state.wrong, [2]);
    state = pressKey(pressKey(state, CARD, "1"), CARD, "4");
    state = pressKey(state, CARD, "Enter");
    assert.equal(state.solved, true);
  });

  void test("Enter on a right card solves it", () => {
    assert.equal(pressKey(filled(), CARD, "Enter").solved, true);
  });
});
