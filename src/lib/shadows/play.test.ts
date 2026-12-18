// Provenance: shadows-on-screen (S-65, phase 1). The rules of the on-screen "Cienie" game (US-48): a line from two
// taps, taking a line off, moving the selection, taking a line over, the check button, wrong lines and the keyboard.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { ShadowsCard } from "./card.ts";
import {
  canCheck,
  checkPlay,
  linkedPicture,
  playInProgress,
  pressKey,
  startPlay,
  tapDot,
  canErase,
  tapEraser,
  type ShadowsDot,
  type ShadowsPlayState,
} from "./play.ts";

/** Shadow rows hold pictures 2, 0, 3, 1, so picture 0 → shadow row 1, 1 → 3, 2 → 0, 3 → 2. */
const CARD: ShadowsCard = { levelId: "latwy", pictures: ["a", "b", "c", "d"], shadowOrder: [2, 0, 3, 1] };
const ANSWER = [1, 3, 0, 2];

const picture = (row: number): ShadowsDot => ({ side: "picture", row });
const shadow = (row: number): ShadowsDot => ({ side: "shadow", row });

/** Taps the dots in order. */
function taps(state: ShadowsPlayState, ...dots: ShadowsDot[]): ShadowsPlayState {
  return dots.reduce(tapDot, state);
}

/** A state with every picture holding `links`, not yet checked. */
function linked(links: readonly (number | null)[] = ANSWER): ShadowsPlayState {
  return { ...startPlay(CARD), links };
}

void describe("starting a game", () => {
  void test("starts with no lines, nothing selected, not in progress", () => {
    const state = startPlay(CARD);
    assert.deepEqual(state.links, [null, null, null, null]);
    assert.equal(state.selected, null);
    assert.equal(state.cursor, null);
    assert.equal(state.dirty, true);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state), false);
  });
});

void describe("a line from two taps", () => {
  void test("picture, then shadow draws the line and drops the selection", () => {
    const selected = tapDot(startPlay(CARD), picture(0));
    assert.deepEqual(selected.selected, picture(0));
    assert.deepEqual(selected.links, [null, null, null, null]);
    const state = tapDot(selected, shadow(1));
    assert.deepEqual(state.links, [1, null, null, null]);
    assert.equal(state.selected, null);
    assert.equal(playInProgress(state), true);
  });

  void test("shadow, then picture draws the same line", () => {
    const state = taps(startPlay(CARD), shadow(1), picture(0));
    assert.deepEqual(state.links, [1, null, null, null]);
    assert.equal(state.selected, null);
  });

  void test("the same dot again takes the selection off", () => {
    const state = taps(startPlay(CARD), picture(2), picture(2));
    assert.equal(state.selected, null);
    assert.deepEqual(state.links, [null, null, null, null]);
  });

  void test("another dot on the same side takes the selection", () => {
    assert.deepEqual(taps(startPlay(CARD), picture(0), picture(3)).selected, picture(3));
    assert.deepEqual(taps(startPlay(CARD), shadow(0), shadow(2)).selected, shadow(2));
  });

  void test("a dot with a line, tapped with nothing selected, loses its line from either end", () => {
    const start = taps(startPlay(CARD), picture(0), shadow(1), picture(2), shadow(0));
    assert.deepEqual(tapDot(start, picture(0)).links, [null, null, 0, null]);
    assert.deepEqual(tapDot(start, shadow(0)).links, [1, null, null, null]);
    assert.equal(tapDot(start, picture(0)).selected, null);
  });

  void test("taking the last line off ends the game in progress", () => {
    const state = taps(startPlay(CARD), picture(0), shadow(1), shadow(1));
    assert.deepEqual(state.links, [null, null, null, null]);
    assert.equal(playInProgress(state), false);
  });

  void test("a line to a shadow with a line takes it over, so no two pictures share a shadow", () => {
    const start = taps(startPlay(CARD), picture(0), shadow(1));
    const state = taps(start, picture(2), shadow(1));
    assert.deepEqual(state.links, [null, null, 1, null]);
  });

  void test("a line to a picture with a line takes it over and frees its old shadow", () => {
    const start = taps(startPlay(CARD), picture(0), shadow(1));
    const state = taps(start, shadow(3), picture(0));
    assert.deepEqual(state.links, [3, null, null, null]);
    assert.equal(linkedPicture(state, shadow(1)), null);
    assert.equal(linkedPicture(state, shadow(3)), 0);
  });

  void test("a selection moved onto a dot with a line links from that dot", () => {
    const start = taps(startPlay(CARD), picture(0), shadow(1));
    const state = taps(start, shadow(2), shadow(1), picture(3));
    assert.deepEqual(state.links, [null, null, null, 1]);
  });

  void test("a dot off the board leaves the state as it is", () => {
    const state = startPlay(CARD);
    assert.equal(tapDot(state, picture(4)), state);
    assert.equal(tapDot(state, shadow(-1)), state);
  });

  void test("a dot off the board has no line", () => {
    const state = linked();
    assert.equal(linkedPicture(state, picture(4)), null);
    assert.equal(linkedPicture(state, picture(-1)), null);
    assert.equal(linkedPicture(state, shadow(4)), null);
    assert.equal(linkedPicture(state, picture(3)), 3);
  });
});

void describe("checking", () => {
  void test("the check waits for a line from every picture", () => {
    assert.equal(canCheck(linked([1, 3, 0, null])), false);
    assert.equal(canCheck(linked()), true);
    const state = linked([1, 3, 0, null]);
    assert.equal(checkPlay(state, CARD), state);
  });

  void test("the right lines solve the card and drop the cursor", () => {
    const state = checkPlay({ ...linked(), cursor: shadow(2) }, CARD);
    assert.equal(state.solved, true);
    assert.deepEqual(state.wrong, []);
    assert.equal(state.cursor, null);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state), false);
  });

  void test("wrong lines are marked by picture, without the right pair, and the check waits for a change", () => {
    const state = checkPlay(linked([0, 3, 1, 2]), CARD);
    assert.equal(state.solved, false);
    assert.deepEqual(state.wrong, [0, 2]);
    assert.deepEqual(state.links, [0, 3, 1, 2]);
    assert.equal(state.dirty, false);
    assert.equal(canCheck(state), false);
    assert.equal(playInProgress(state), true);
  });

  void test("changing a line takes both touched pictures out of wrong and turns the check back on", () => {
    const checked = checkPlay(linked([0, 3, 1, 2]), CARD);
    // Every dot has a line, so a tap takes picture 1's (right) line off first; wrong stays [0, 2].
    const freed = tapDot(checked, picture(1));
    assert.deepEqual(freed.links, [0, null, 1, 2]);
    assert.deepEqual(freed.wrong, [0, 2]);
    // Picture 1 → shadow 0 takes shadow 0 over from the wrong picture 0: both lines changed.
    const moved = taps(freed, picture(1), shadow(0));
    assert.deepEqual(moved.links, [null, 0, 1, 2]);
    assert.deepEqual(moved.wrong, [2]);
    assert.equal(moved.dirty, true);
    assert.equal(canCheck(moved), false);
    // Shadow 1 → picture 0 takes shadow 1 over from the wrong picture 2.
    const taken = taps(moved, picture(0), shadow(1));
    assert.deepEqual(taken.links, [1, 0, null, 2]);
    assert.deepEqual(taken.wrong, []);
    const done = taps(taken, picture(2), shadow(0), picture(1), shadow(3));
    assert.deepEqual(done.links, ANSWER);
    assert.equal(canCheck(done), true);
    assert.equal(checkPlay(done, CARD).solved, true);
  });

  void test("taking a wrong line off takes its picture out of wrong only", () => {
    const checked = checkPlay(linked([0, 3, 1, 2]), CARD);
    const state = tapDot(checked, picture(2));
    assert.deepEqual(state.wrong, [0]);
    assert.equal(state.dirty, true);
  });

  void test("a solved card takes no taps and no keys", () => {
    const solved = checkPlay(linked(), CARD);
    assert.equal(tapDot(solved, picture(0)), solved);
    assert.equal(pressKey(solved, CARD, "ArrowDown"), solved);
    assert.equal(pressKey(solved, CARD, " "), solved);
    assert.equal(pressKey(solved, CARD, "Backspace"), solved);
    assert.equal(pressKey(solved, CARD, "Enter"), solved);
  });
});

void describe("the eraser", () => {
  void test("starts put down, a tap picks it and another puts it down, dropping a half-made line", () => {
    assert.equal(startPlay(CARD).eraser, false);
    const picked = tapEraser({ ...linked([1, null, null, null]), selected: picture(2) });
    assert.equal(picked.eraser, true);
    assert.equal(picked.selected, null);
    assert.equal(tapEraser(picked).eraser, false);
  });

  void test("with no line on the board the eraser cannot be picked", () => {
    const empty = startPlay(CARD);
    assert.equal(canErase(empty), false);
    assert.equal(tapEraser(empty), empty);
    assert.equal(canErase(linked([1, null, null, null])), true);
  });

  void test("taking off the last line puts the eraser down; a line left keeps it", () => {
    const eraser = tapEraser(linked([1, null, 0, null]));
    const one = tapDot(eraser, picture(0));
    assert.equal(one.eraser, true, "a line is left");
    const none = tapDot(one, picture(2));
    assert.deepEqual(none.links, [null, null, null, null]);
    assert.equal(none.eraser, false);
    assert.equal(canErase(none), false);
    assert.equal(tapEraser(none), none);
  });

  void test("with the eraser a tap on either end of a line takes the line off and keeps the eraser", () => {
    const eraser = tapEraser(linked([1, null, 0, null]));
    const fromPicture = tapDot(eraser, picture(0));
    assert.deepEqual(fromPicture.links, [null, null, 0, null]);
    assert.equal(fromPicture.eraser, true);
    const fromShadow = tapDot(fromPicture, shadow(0));
    assert.deepEqual(fromShadow.links, [null, null, null, null]);
    assert.equal(fromShadow.dirty, true);
  });

  void test("with the eraser a dot without a line is not selected and the state stays as it is", () => {
    const eraser = tapEraser(linked([null, null, 0, null]));
    assert.equal(tapDot(eraser, picture(1)), eraser);
    assert.equal(tapDot(eraser, shadow(2)), eraser);
  });

  void test("erasing a wrong line takes its picture out of wrong", () => {
    const checked = tapEraser(checkPlay(linked([0, 3, 1, 2]), CARD));
    const state = tapDot(checked, shadow(1));
    assert.deepEqual(state.links, [0, 3, null, 2]);
    assert.deepEqual(state.wrong, [0]);
    assert.equal(canCheck(state), false);
  });

  void test("a solved card keeps the eraser put down and takes no eraser tap", () => {
    const solved = checkPlay(tapEraser(linked()), CARD);
    assert.equal(solved.eraser, false);
    assert.equal(tapEraser(solved), solved);
  });
});

void describe("the keyboard", () => {
  void test("the first arrow puts the cursor on the first picture", () => {
    assert.deepEqual(pressKey(startPlay(CARD), CARD, "ArrowRight").cursor, picture(0));
    assert.deepEqual(pressKey(startPlay(CARD), CARD, "ArrowUp").cursor, picture(0));
  });

  void test("up and down move in the column, left and right switch columns, without wrapping", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowDown");
    state = pressKey(state, CARD, "ArrowDown");
    assert.deepEqual(state.cursor, picture(1));
    state = pressKey(state, CARD, "ArrowRight");
    assert.deepEqual(state.cursor, shadow(1));
    state = pressKey(state, CARD, "ArrowRight");
    assert.deepEqual(state.cursor, shadow(1));
    state = pressKey(state, CARD, "ArrowLeft");
    assert.deepEqual(state.cursor, picture(1));
    state = pressKey(state, CARD, "ArrowUp");
    state = pressKey(state, CARD, "ArrowUp");
    assert.deepEqual(state.cursor, picture(0));
    state = ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown"].reduce((s, key) => pressKey(s, CARD, key), state);
    assert.deepEqual(state.cursor, picture(3));
  });

  void test("space taps the cursor's dot: two spaces draw a line", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowDown");
    state = pressKey(state, CARD, " ");
    assert.deepEqual(state.selected, picture(0));
    state = pressKey(pressKey(state, CARD, "ArrowRight"), CARD, "ArrowDown");
    state = pressKey(state, CARD, " ");
    assert.deepEqual(state.links, [1, null, null, null]);
    assert.equal(state.selected, null);
  });

  void test("Backspace and Delete take the cursor dot's line off", () => {
    const start = { ...taps(startPlay(CARD), picture(0), shadow(1)), cursor: shadow(1) };
    assert.deepEqual(pressKey(start, CARD, "Backspace").links, [null, null, null, null]);
    assert.deepEqual(pressKey({ ...start, cursor: picture(0) }, CARD, "Delete").links, [null, null, null, null]);
    const free = { ...start, cursor: picture(3) };
    assert.equal(pressKey(free, CARD, "Delete"), free);
  });

  void test("keys other than arrows do nothing before the cursor exists", () => {
    const state = startPlay(CARD);
    assert.equal(pressKey(state, CARD, " "), state);
    assert.equal(pressKey(state, CARD, "Backspace"), state);
    assert.equal(pressKey(state, CARD, "x"), state);
  });

  void test("Enter checks only when the check is ready", () => {
    const partial = linked([1, 3, null, null]);
    assert.equal(pressKey(partial, CARD, "Enter"), partial);
    assert.equal(pressKey(linked(), CARD, "Enter").solved, true);
  });
});

void describe("edges the mutation run pointed at", () => {
  void test("a fresh game has no wrong pictures and the eraser is down", () => {
    const state = startPlay(CARD);
    assert.deepEqual(state.wrong, []);
    assert.equal(state.eraser, false);
  });

  void test("a picture and the shadow in the same row are different dots, and another dot on the same side takes the selection", () => {
    const line = taps(startPlay(CARD), picture(2), shadow(2));
    assert.deepEqual(line.links, [null, null, 2, null], "same row, other side: a line, not an unselect");
    assert.equal(line.selected, null);

    const moved = taps(startPlay(CARD), picture(2), picture(3));
    assert.deepEqual(moved.selected, picture(3));
    const movedShadow = taps(startPlay(CARD), shadow(0), shadow(1));
    assert.deepEqual(movedShadow.selected, shadow(1));
  });

  void test("Backspace and Delete take the cursor's line off, other keys do not", () => {
    const at = { ...linked([1, null, null, null]), cursor: picture(0) };
    assert.deepEqual(pressKey(at, CARD, "Backspace").links, [null, null, null, null]);
    assert.deepEqual(pressKey(at, CARD, "Delete").links, [null, null, null, null]);
    for (const key of ["x", "a", "0", "Escape", ""]) {
      assert.equal(pressKey(at, CARD, key), at, `key "${key}"`);
    }
  });

  void test("a solved card is no longer dirty and has nothing selected, no cursor and no eraser", () => {
    const ready = { ...linked(), selected: picture(0), cursor: picture(0), eraser: true };
    const solved = checkPlay(ready, CARD);
    assert.equal(solved.solved, true);
    assert.equal(solved.dirty, false);
    assert.equal(solved.selected, null);
    assert.equal(solved.cursor, null);
    assert.equal(solved.eraser, false);
  });
});
