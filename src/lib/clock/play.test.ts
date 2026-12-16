// Provenance: clock-connect-on-screen (S-67, phase 1). The rules of the on-screen "Zegar" game in the Połącz mode
// (US-49): the line rules are shared with "Cienie" (src/lib/connect-play, tested through shadows/play.test.ts); here the
// card's answer, the start of a game and the check on a clock card.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { clockAnswerOf, type ClockCard } from "./card.ts";
import { generateClockCard } from "./generate.ts";
import { CLOCK_LEVELS, clockModeById } from "./levels.ts";
import {
  canCheck,
  checkPlay,
  linkedDial,
  playInProgress,
  pressKey,
  startPlay,
  tapDot,
  tapEraser,
  type ClockDot,
  type ClockPlayState,
} from "./play.ts";

/** Digital clocks show the times of dials 2, 0, 3, 1, 4, so dial 0 → row 1, 1 → 3, 2 → 0, 3 → 2, 4 → 4. */
const CARD: ClockCard = {
  level: "poziom1",
  mode: "polacz",
  h24: false,
  times: [
    { h: 1, m: 0 },
    { h: 2, m: 0 },
    { h: 3, m: 0 },
    { h: 4, m: 0 },
    { h: 5, m: 0 },
  ],
  order: [2, 0, 3, 1, 4],
};
const ANSWER = [1, 3, 0, 2, 4];

const dial = (row: number): ClockDot => ({ side: "dial", row });
const digital = (row: number): ClockDot => ({ side: "digital", row });

function taps(state: ClockPlayState, ...dots: ClockDot[]): ClockPlayState {
  return dots.reduce(tapDot, state);
}

function linked(links: readonly (number | null)[] = ANSWER): ClockPlayState {
  return { ...startPlay(CARD), links };
}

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

void describe("the answer of a card", () => {
  void test("is, for every dial, the row of the digital clock that shows its time", () => {
    assert.deepEqual(clockAnswerOf(CARD), ANSWER);
  });

  void test("holds on generated cards of every level and with 24 h: the clock in that row shows the dial's time", () => {
    for (const level of CLOCK_LEVELS) {
      for (const h24 of [false, true]) {
        for (let seed = 1; seed <= 5; seed += 1) {
          const card = generateClockCard(mulberry32(seed * 31), null, level, clockModeById("polacz"), h24);
          assert.ok(card !== null);
          const answer = clockAnswerOf(card);
          assert.equal(answer.length, card.times.length);
          answer.forEach((row, dialIndex) => {
            assert.equal(card.order[row], dialIndex);
            assert.notEqual(row, dialIndex, "no clock stands level with its own dial");
          });
        }
      }
    }
  });
});

void describe("starting a game", () => {
  void test("starts with a line-less dial for every time, nothing selected, not in progress", () => {
    const state = startPlay(CARD);
    assert.deepEqual(state.links, [null, null, null, null, null]);
    assert.equal(state.selected, null);
    assert.equal(state.eraser, false);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state), false);
  });

  void test("there is no game outside Połącz", () => {
    assert.throws(() => startPlay({ ...CARD, mode: "odczytaj", order: [0, 1, 2, 3, 4, 5] }));
    assert.throws(() => startPlay({ ...CARD, mode: "dorysuj", order: [0, 1, 2, 3, 4, 5] }));
  });
});

void describe("lines between dials and digital clocks", () => {
  void test("a dial, then a clock draws the line, the other way round too", () => {
    assert.deepEqual(taps(startPlay(CARD), dial(0), digital(1)).links, [1, null, null, null, null]);
    assert.deepEqual(taps(startPlay(CARD), digital(1), dial(0)).links, [1, null, null, null, null]);
  });

  void test("tapping a dot with a line takes it off; a dot taking over a clock frees the old dial", () => {
    const start = taps(startPlay(CARD), dial(0), digital(1));
    assert.deepEqual(tapDot(start, digital(1)).links, [null, null, null, null, null]);
    const taken = taps(start, dial(2), digital(1));
    assert.deepEqual(taken.links, [null, null, 1, null, null]);
    assert.equal(linkedDial(taken, digital(1)), 2);
    assert.equal(linkedDial(taken, dial(0)), null);
  });

  void test("the eraser takes a line off and the selection moves on the same side", () => {
    const erased = tapDot(tapEraser(linked()), dial(4));
    assert.deepEqual(erased.links, [1, 3, 0, 2, null]);
    assert.deepEqual(taps(startPlay(CARD), dial(0), dial(3)).selected, dial(3));
  });
});

void describe("checking", () => {
  void test("waits for a line from every dial", () => {
    assert.equal(canCheck(linked([1, 3, 0, 2, null])), false);
    assert.equal(canCheck(linked()), true);
  });

  void test("the right lines solve the card", () => {
    const state = checkPlay(linked(), CARD);
    assert.equal(state.solved, true);
    assert.deepEqual(state.wrong, []);
    assert.equal(playInProgress(state), false);
  });

  void test("wrong lines are marked by dial, without the right clock, and the check waits for a change", () => {
    const state = checkPlay(linked([3, 1, 0, 2, 4]), CARD);
    assert.equal(state.solved, false);
    assert.deepEqual(state.wrong, [0, 1]);
    assert.equal(canCheck(state), false);
    assert.equal(playInProgress(state), true);
  });

  void test("drawing a line that is already there, after the selection moved to its dial, keeps the marks and the check as they were", () => {
    const checked = checkPlay(linked([3, 1, 0, 2, 4]), CARD);
    assert.deepEqual(checked.wrong, [0, 1]);
    // Dial 4 loses its line (so it is a free dot), is selected, then the selection moves to dial 0, which has a line to clock 3.
    const moved = taps(checked, dial(4), dial(4), dial(0));
    assert.deepEqual(moved.selected, dial(0));
    assert.deepEqual(moved.wrong, [0, 1]);
    const again = tapDot(moved, digital(3));
    assert.deepEqual(again.links, moved.links);
    assert.equal(again.selected, null);
    assert.deepEqual(again.wrong, moved.wrong);
    assert.equal(again.dirty, moved.dirty);
  });

  void test("Enter checks through the keyboard only when the check is ready", () => {
    const partial = linked([1, 3, 0, 2, null]);
    assert.equal(pressKey(partial, CARD, "Enter"), partial);
    assert.equal(pressKey(linked(), CARD, "Enter").solved, true);
    assert.equal(pressKey(linked([3, 1, 0, 2, 4]), CARD, "Enter").solved, false);
  });
});

void describe("the keyboard", () => {
  void test("arrows put the cursor on the first dial and move it between dials and clocks, space draws a line", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowDown");
    assert.deepEqual(state.cursor, dial(0));
    state = pressKey(state, CARD, " ");
    assert.deepEqual(state.selected, dial(0));
    state = pressKey(pressKey(state, CARD, "ArrowRight"), CARD, "ArrowDown");
    assert.deepEqual(state.cursor, digital(1));
    state = pressKey(state, CARD, " ");
    assert.deepEqual(state.links, [1, null, null, null, null]);
  });
});
