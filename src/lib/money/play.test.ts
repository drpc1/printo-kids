// Provenance: compare-on-screen (S-61, phase 2). The rules of the on-screen "Kto ma więcej" game (US-44): stamp and
// row-then-sign input, clearing by the same sign, the check button, wrong rows and the keyboard.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  canCheck,
  checkPlay,
  MONEY_SIGNS,
  moneySignGlyph,
  playInProgress,
  pressKey,
  startPlay,
  tapRow,
  tapSign,
  type MoneyPlayState,
} from "./play.ts";
import type { MoneyAnswer, MoneyCard } from "./rules.ts";

const ANSWERS: readonly MoneyAnswer[] = ["left", "right", "equal", "right", "left"];

function card(answers: readonly MoneyAnswer[] = ANSWERS): MoneyCard {
  return {
    levelId: "latwy",
    currency: "pln",
    key: "test",
    rows: answers.map((answer) => ({ left: [1], right: [2], answer })),
  };
}

const CARD = card();

/** A state with every row holding `signs`, not yet checked. */
function filled(signs: readonly MoneyAnswer[] = ANSWERS): MoneyPlayState {
  return { ...startPlay(CARD), signs };
}

void describe("signs", () => {
  void test("palette order is <, =, > and the glyphs match", () => {
    assert.deepEqual(MONEY_SIGNS.map(moneySignGlyph), ["<", "=", ">"]);
  });
});

void describe("startPlay", () => {
  void test("starts empty, nothing selected, no stamp, unchecked", () => {
    const state = startPlay(CARD);
    assert.deepEqual(state.signs, [null, null, null, null, null]);
    assert.equal(state.selected, null);
    assert.equal(state.tool, null);
    assert.equal(state.solved, false);
    assert.deepEqual(state.wrong, []);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state), false);
  });
});

void describe("stamp: sign, then rows", () => {
  void test("a sign turns the stamp on and the same sign turns it off", () => {
    let state = tapSign(startPlay(CARD), "left");
    assert.equal(state.tool, "left");
    state = tapSign(state, "left");
    assert.equal(state.tool, null);
  });

  void test("another sign switches the stamp", () => {
    const state = tapSign(tapSign(startPlay(CARD), "left"), "right");
    assert.equal(state.tool, "right");
  });

  void test("tapped rows get the stamp; the same sign stands in several rows", () => {
    let state = tapSign(startPlay(CARD), "equal");
    state = tapRow(tapRow(state, 0), 3);
    assert.deepEqual(state.signs, ["equal", null, null, "equal", null]);
    assert.equal(state.tool, "equal");
    assert.equal(playInProgress(state), true);
  });

  void test("tapping a row that already has the stamp sign clears it", () => {
    let state = tapRow(tapSign(startPlay(CARD), "left"), 1);
    state = tapRow(state, 1);
    assert.equal(state.signs[1], null);
    assert.equal(state.dirty, true);
  });

  void test("a stamp overwrites another sign", () => {
    let state = tapRow(tapSign(startPlay(CARD), "left"), 2);
    state = tapRow(tapSign(state, "right"), 2);
    assert.equal(state.signs[2], "right");
  });
});

void describe("row, then sign", () => {
  void test("a tap with no stamp selects the row and a second tap unselects it", () => {
    let state = tapRow(startPlay(CARD), 2);
    assert.equal(state.selected, 2);
    state = tapRow(state, 2);
    assert.equal(state.selected, null);
    assert.deepEqual(state.signs, [null, null, null, null, null]);
  });

  void test("tapping another row moves the selection", () => {
    assert.equal(tapRow(tapRow(startPlay(CARD), 1), 3).selected, 3);
  });

  void test("a sign goes into the selected row once and unselects it, without turning the stamp on", () => {
    const state = tapSign(tapRow(startPlay(CARD), 1), "right");
    assert.equal(state.signs[1], "right");
    assert.equal(state.selected, null);
    assert.equal(state.tool, null);
  });

  void test("the same sign again in a selected row clears it", () => {
    let state = tapSign(tapRow(startPlay(CARD), 1), "right");
    state = tapSign(tapRow(state, 1), "right");
    assert.equal(state.signs[1], null);
    assert.equal(state.selected, null);
  });

  void test("a different sign replaces the row sign", () => {
    let state = tapSign(tapRow(startPlay(CARD), 1), "right");
    state = tapSign(tapRow(state, 1), "left");
    assert.equal(state.signs[1], "left");
  });

  void test("tapping a row while a stamp is on stamps it and selects nothing", () => {
    const state = tapRow(tapSign(startPlay(CARD), "left"), 0);
    assert.equal(state.selected, null);
    assert.equal(state.signs[0], "left");
  });

  void test("turning the stamp on drops the selection", () => {
    const state = tapSign({ ...startPlay(CARD), selected: 2, tool: "left" }, "right");
    assert.equal(state.selected, null);
    assert.equal(state.tool, "right");
  });

  void test("an out-of-range row is ignored", () => {
    const state = startPlay(CARD);
    assert.equal(tapRow(state, 9), state);
    assert.equal(tapRow(state, -1), state);
  });
});

void describe("the eraser", () => {
  void test("is a stamp: a tap picks it, another puts it down", () => {
    let state = tapSign(startPlay(CARD), "eraser");
    assert.equal(state.tool, "eraser");
    state = tapSign(state, "eraser");
    assert.equal(state.tool, null);
  });

  void test("clears every tapped row, filled or empty, and stays picked", () => {
    let state = tapSign(tapRow(tapSign(startPlay(CARD), "left"), 0), "eraser");
    state = tapRow(state, 0);
    assert.equal(state.signs[0], null);
    assert.equal(state.tool, "eraser");
    assert.equal(tapRow(state, 1), state);
  });

  void test("a selected row is cleared once and unselected", () => {
    const filledRow = { ...startPlay(CARD), signs: ["left", "right", null, null, null] as const, selected: 1 };
    const state = tapSign(filledRow, "eraser");
    assert.deepEqual(state.signs, ["left", null, null, null, null]);
    assert.equal(state.selected, null);
    assert.equal(state.tool, null);
  });

  void test("clearing a wrong row takes it out of wrong and turns the check off", () => {
    const checked = checkPlay(filled(["right", "right", "equal", "right", "left"]), CARD);
    assert.deepEqual(checked.wrong, [0]);
    const state = tapRow(tapSign(checked, "eraser"), 0);
    assert.deepEqual(state.wrong, []);
    assert.equal(canCheck(state), false);
  });

  void test("a solved card takes no eraser", () => {
    const solved = checkPlay(filled(), CARD);
    assert.equal(tapSign(solved, "eraser"), solved);
  });
});

void describe("canCheck and dirty", () => {
  void test("off until every row has a sign", () => {
    const state = filled();
    assert.equal(canCheck(state), true);
    assert.equal(canCheck({ ...state, signs: [...ANSWERS.slice(0, 4), null] }), false);
  });

  void test("after a bad check it waits for a change", () => {
    const bad = checkPlay(filled(["right", "right", "equal", "right", "left"]), CARD);
    assert.equal(bad.dirty, false);
    assert.equal(canCheck(bad), false);
    assert.equal(checkPlay(bad, CARD), bad);
    const changed = tapSign(tapRow(bad, 0), "left");
    assert.equal(changed.dirty, true);
    assert.equal(canCheck(changed), true);
  });

  void test("writing the sign a row already holds leaves the card unchanged", () => {
    const bad = checkPlay(filled(["right", "right", "equal", "right", "left"]), CARD);
    const same = pressKey({ ...bad, selected: 3 }, CARD, "1");
    assert.equal(same.dirty, false);
  });

  void test("checkPlay on an incomplete card changes nothing", () => {
    const state = startPlay(CARD);
    assert.equal(checkPlay(state, CARD), state);
  });
});

void describe("checkPlay", () => {
  void test("every sign against every answer: only the matching pair is right", () => {
    for (const answer of MONEY_SIGNS) {
      for (const sign of MONEY_SIGNS) {
        const one = card([answer, "left", "left", "left", "left"]);
        const state = { ...startPlay(one), signs: [sign, "left", "left", "left", "left"] as MoneyAnswer[] };
        const checked = checkPlay(state, one);
        if (sign === answer) {
          assert.equal(checked.solved, true);
          assert.deepEqual(checked.wrong, []);
        } else {
          assert.equal(checked.solved, false);
          assert.deepEqual(checked.wrong, [0]);
        }
      }
    }
  });

  void test("a right card is solved: no more edits, no stamp, no selection", () => {
    const solved = checkPlay({ ...filled(), tool: "left", selected: 2 }, CARD);
    assert.equal(solved.solved, true);
    assert.equal(solved.tool, null);
    assert.equal(solved.selected, null);
    assert.equal(canCheck(solved), false);
    assert.equal(playInProgress(solved), false);
    assert.equal(tapRow(solved, 0), solved);
    assert.equal(tapSign(solved, "left"), solved);
    const keyed = pressKey({ ...solved, selected: 0 }, CARD, "2");
    assert.equal(keyed.signs[0], solved.signs[0]);
  });

  void test("a bad check lists the wrong rows, keeps the signs and does not solve", () => {
    const signs: MoneyAnswer[] = ["right", "right", "left", "right", "equal"];
    const checked = checkPlay(filled(signs), CARD);
    assert.deepEqual(checked.wrong, [0, 2, 4]);
    assert.deepEqual(checked.signs, signs);
    assert.equal(checked.solved, false);
    assert.equal(playInProgress(checked), true);
  });

  void test("changing a wrong row clears its mark, the others stay", () => {
    let state = checkPlay(filled(["right", "right", "left", "right", "equal"]), CARD);
    state = tapSign(tapRow(state, 2), "equal");
    assert.deepEqual(state.wrong, [0, 4]);
    state = tapRow(tapSign(state, "left"), 0);
    assert.deepEqual(state.wrong, [4]);
  });

  void test("fixing every wrong row and checking again solves", () => {
    let state = checkPlay(filled(["left", "left", "equal", "right", "left"]), CARD);
    assert.deepEqual(state.wrong, [1]);
    state = tapSign(tapRow(state, 1), "right");
    state = checkPlay(state, CARD);
    assert.equal(state.solved, true);
  });
});

void describe("pressKey", () => {
  void test("ArrowDown picks the first row, then moves and stops at the last row", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowDown");
    assert.equal(state.selected, 0);
    state = pressKey(state, CARD, "ArrowDown");
    assert.equal(state.selected, 1);
    for (let i = 0; i < 10; i += 1) state = pressKey(state, CARD, "ArrowDown");
    assert.equal(state.selected, 4);
  });

  void test("ArrowUp picks the first row, then moves and stops at the first row", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowUp");
    assert.equal(state.selected, 0);
    state = pressKey({ ...state, selected: 2 }, CARD, "ArrowUp");
    assert.equal(state.selected, 1);
    state = pressKey({ ...state, selected: 0 }, CARD, "ArrowUp");
    assert.equal(state.selected, 0);
  });

  void test("an arrow turns the stamp off", () => {
    const state = pressKey(tapSign(startPlay(CARD), "left"), CARD, "ArrowDown");
    assert.equal(state.tool, null);
    assert.equal(state.selected, 0);
  });

  void test("1, 2 and 3 write <, = and > into the selected row and keep it selected", () => {
    let state = pressKey(startPlay(CARD), CARD, "ArrowDown");
    state = pressKey(state, CARD, "1");
    assert.equal(state.signs[0], "right");
    state = pressKey(state, CARD, "2");
    assert.equal(state.signs[0], "equal");
    state = pressKey(state, CARD, "3");
    assert.equal(state.signs[0], "left");
    assert.equal(state.selected, 0);
  });

  void test("Backspace and Delete clear the selected row", () => {
    for (const key of ["Backspace", "Delete"]) {
      const state = pressKey({ ...filled(), selected: 1 }, CARD, key);
      assert.equal(state.signs[1], null);
    }
  });

  void test("a digit outside 1-3 and other keys change nothing", () => {
    const state = { ...startPlay(CARD), selected: 0 };
    for (const key of ["4", "0", "a", "ArrowLeft", " "]) {
      assert.equal(pressKey(state, CARD, key), state);
    }
  });

  void test("without a selected row signs and Backspace do nothing", () => {
    const state = startPlay(CARD);
    assert.equal(pressKey(state, CARD, "1"), state);
    assert.equal(pressKey(state, CARD, "Backspace"), state);
  });

  void test("Enter checks a full card and ignores an incomplete one", () => {
    const incomplete = startPlay(CARD);
    assert.equal(pressKey(incomplete, CARD, "Enter"), incomplete);
    assert.equal(pressKey(filled(), CARD, "Enter").solved, true);
    assert.deepEqual(pressKey(filled(["right", "right", "equal", "right", "left"]), CARD, "Enter").wrong, [0]);
  });
});

void describe("playInProgress", () => {
  void test("true while any row holds a sign and the card is not solved", () => {
    assert.equal(playInProgress(tapSign(tapRow(startPlay(CARD), 0), "left")), true);
    assert.equal(playInProgress(tapSign(startPlay(CARD), "left")), false);
    assert.equal(playInProgress(tapRow(startPlay(CARD), 0)), false);
  });

  void test("false again after the only sign is cleared", () => {
    const state = tapSign(tapRow(tapSign(tapRow(startPlay(CARD), 0), "left"), 0), "left");
    assert.equal(playInProgress(state), false);
  });
});

void describe("edges the mutation run pointed at", () => {
  void test("a tap past the last row changes nothing", () => {
    const state = startPlay(CARD);
    assert.equal(tapRow(state, CARD.rows.length), state);
    assert.equal(tapRow(state, -1), state);
  });

  void test("a solved card ignores arrows and sign keys and is no longer dirty", () => {
    const solved = checkPlay(filled(), CARD);
    assert.equal(solved.solved, true);
    assert.equal(solved.dirty, false);
    assert.equal(pressKey(solved, CARD, "ArrowDown"), solved);
    assert.equal(pressKey({ ...solved, selected: 0 }, CARD, "1").signs[0], solved.signs[0]);
  });

  void test("only a single 1, 2 or 3 writes a sign", () => {
    const selected = { ...startPlay(CARD), selected: 0 };
    for (const key of ["11", "a1", "0", "4", "x", ""]) {
      assert.equal(pressKey(selected, CARD, key), selected, `key "${key}"`);
    }
  });
});
