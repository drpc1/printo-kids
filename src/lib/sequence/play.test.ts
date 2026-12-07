// Provenance: sequences-on-screen (S-64, phase 1). The rules of the on-screen sequence game (US-47): stamp and
// field-then-element input, eraser, the number strip, the check button, wrong fields and the keyboard.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { generateSequenceCard, type SequenceCard, type SequenceRow } from "./generate.ts";
import { sequenceLevelById } from "./levels.ts";
import {
  canCheck,
  checkPlay,
  SEQUENCE_STRIP_LENGTH,
  playInProgress,
  pressKey,
  selectedNumberStrip,
  sequenceEntry,
  sequencePalette,
  startPlay,
  tapField,
  tapNumber,
  tapTool,
  type SequenceField,
  type SequencePlayState,
} from "./play.ts";
import { SEQUENCE_NUMBER_MAX, type SequenceItem } from "./rules.ts";
import { SEQUENCE_SHAPES } from "./shapes.ts";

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

function card(rows: readonly SequenceRow[]): SequenceCard {
  return { levelId: "lat7", fieldsPerRow: 8, rows, key: "test", shapeColors: {} };
}

const SHAPE_ROWS: readonly SequenceRow[] = [
  {
    rule: "AB",
    values: ["serce", "kolo", "serce", "kolo", "serce", "kolo", "serce", "kolo"],
    gaps: [6, 7],
  },
  {
    rule: "ABC",
    values: ["trojkat", "krzyzyk", "kolo", "trojkat", "krzyzyk", "kolo", "trojkat", "krzyzyk"],
    gaps: [3, 5],
  },
];

const NUMBER_ROWS: readonly SequenceRow[] = [
  { rule: "down1", values: [17, 16, 15, 14, 13, 12, 11, 10], gaps: [2, 7] },
  { rule: "mixed", values: ["gwiazdka", 1, "gwiazdka", 2, "gwiazdka", 3, "gwiazdka", 4], gaps: [4, 5, 7] },
];

/** Four rows: two of shapes, then a number row and a mixed row. Empty fields in reading order: */
const CARD = card([...SHAPE_ROWS, ...NUMBER_ROWS]);
const F = {
  r0g6: { row: 0, gap: 6 },
  r0g7: { row: 0, gap: 7 },
  r1g3: { row: 1, gap: 3 },
  r1g5: { row: 1, gap: 5 },
  r2g2: { row: 2, gap: 2 },
  r2g7: { row: 2, gap: 7 },
  r3g4: { row: 3, gap: 4 },
  r3g5: { row: 3, gap: 5 },
  r3g7: { row: 3, gap: 7 },
} as const satisfies Record<string, SequenceField>;
const ANSWERS: readonly SequenceItem[] = ["serce", "kolo", "trojkat", "kolo", 15, 10, "gwiazdka", 3, 4];

/** `random` that always returns `value`. */
const fixed = (value: number) => () => value;

function start(): SequencePlayState {
  return startPlay(CARD, fixed(0));
}

/** A state with every empty field holding `entries`, not yet checked. */
function filled(entries: readonly (SequenceItem | null)[] = ANSWERS): SequencePlayState {
  return { ...start(), entries };
}

void describe("startPlay", () => {
  void test("lists the empty fields in reading order, all empty, nothing selected, no stamp", () => {
    const state = start();
    assert.deepEqual(state.fields, Object.values(F));
    assert.deepEqual(state.entries, Array<null>(9).fill(null));
    assert.equal(state.selected, null);
    assert.equal(state.tool, null);
    assert.equal(state.solved, false);
    assert.deepEqual(state.wrong, []);
    assert.equal(canCheck(state), false);
    assert.equal(playInProgress(state), false);
  });

  void test("a number strip only for fields whose answer is a number", () => {
    const state = start();
    assert.deepEqual(
      state.numberStrips.map((strip) => strip !== null),
      ANSWERS.map((answer) => typeof answer === "number"),
    );
  });
});

void describe("sequencePalette", () => {
  void test("the card's shapes in catalog order, no numbers", () => {
    assert.deepEqual(sequencePalette(CARD), ["kolo", "trojkat", "gwiazdka", "serce", "krzyzyk"]);
    assert.deepEqual(sequencePalette(card(NUMBER_ROWS)), ["gwiazdka"]);
  });

  void test("generated cards: every shape answer is in the palette and the palette keeps catalog order", () => {
    for (const levelId of ["lat4", "lat5", "lat6", "lat7"] as const) {
      const random = mulberry32(11);
      for (let index = 0; index < 20; index += 1) {
        const generated = generateSequenceCard(random, null, sequenceLevelById(levelId));
        assert.ok(generated !== null);
        const palette = sequencePalette(generated);
        assert.deepEqual(
          palette,
          SEQUENCE_SHAPES.filter((shape) => palette.includes(shape)),
        );
        for (const row of generated.rows) {
          for (const gap of row.gaps) {
            const answer = row.values[gap];
            if (typeof answer === "string") {
              assert.ok(palette.includes(answer));
            }
          }
        }
      }
    }
  });
});

void describe("number strip", () => {
  function stripFor(answer: number, random: () => number): readonly number[] {
    const one = card([{ rule: "up1", values: [answer], gaps: [0] }]);
    const strip = startPlay(one, random).numberStrips[0];
    assert.ok(strip !== null);
    return strip;
  }

  void test("five consecutive numbers with the answer at the place `random` picks", () => {
    assert.deepEqual(stripFor(10, fixed(0)), [6, 7, 8, 9, 10]);
    assert.deepEqual(stripFor(10, fixed(0.5)), [8, 9, 10, 11, 12]);
    assert.deepEqual(stripFor(10, fixed(0.999)), [10, 11, 12, 13, 14]);
  });

  void test("the answer can stand at every place of the strip", () => {
    const places = new Set([0, 0.2, 0.4, 0.6, 0.8].map((value) => stripFor(10, fixed(value)).indexOf(10)));
    assert.deepEqual([...places].sort(), [0, 1, 2, 3, 4]);
  });

  void test("clamped to 1–20 at the ends of the range", () => {
    for (const value of [0, 0.5, 0.999]) {
      assert.deepEqual(stripFor(1, fixed(value)), [1, 2, 3, 4, 5]);
      assert.deepEqual(stripFor(20, fixed(value)), [16, 17, 18, 19, 20]);
    }
    assert.deepEqual(stripFor(2, fixed(0.999)), [2, 3, 4, 5, 6]);
    assert.deepEqual(stripFor(2, fixed(0)), [1, 2, 3, 4, 5]);
    assert.deepEqual(stripFor(19, fixed(0)), [15, 16, 17, 18, 19]);
    assert.deepEqual(stripFor(19, fixed(0.999)), [16, 17, 18, 19, 20]);
  });

  void test("every answer 1–20 at every draw: consecutive, inside 1–20, holds the answer", () => {
    const random = mulberry32(3);
    for (let answer = 1; answer <= SEQUENCE_NUMBER_MAX; answer += 1) {
      for (let draw = 0; draw < 30; draw += 1) {
        const strip = stripFor(answer, random);
        assert.equal(strip.length, SEQUENCE_STRIP_LENGTH);
        assert.ok(strip.includes(answer));
        assert.ok(strip[0] >= 1 && strip[SEQUENCE_STRIP_LENGTH - 1] <= SEQUENCE_NUMBER_MAX);
        assert.ok(strip.every((value, index) => index === 0 || value === strip[index - 1] + 1));
      }
    }
  });

  void test("generated Level 4 cards: each number field's strip holds its answer", () => {
    const random = mulberry32(5);
    for (let index = 0; index < 20; index += 1) {
      const generated = generateSequenceCard(random, null, sequenceLevelById("lat7"));
      assert.ok(generated !== null);
      const state = startPlay(generated, random);
      for (const [position, { row, gap }] of state.fields.entries()) {
        const answer = generated.rows[row].values[gap];
        const strip = state.numberStrips[position];
        if (typeof answer === "number") {
          assert.ok(strip?.includes(answer));
        } else {
          assert.equal(strip, null);
        }
      }
    }
  });

  void test("shown only for a selected number field, the same strip every time it is selected", () => {
    let state = start();
    assert.equal(selectedNumberStrip(state), null);
    state = tapField(state, F.r0g6);
    assert.equal(selectedNumberStrip(state), null);
    state = tapField(state, F.r2g2);
    const first = selectedNumberStrip(state);
    assert.deepEqual(first, [11, 12, 13, 14, 15]);
    state = tapField(tapField(tapField(state, F.r2g2), F.r3g5), F.r2g2);
    assert.deepEqual(selectedNumberStrip(state), first);
  });

  void test("a stamp never shows the strip: tapping a number field with a stamp selects nothing", () => {
    const state = tapField(tapTool(start(), "kolo"), F.r2g2);
    assert.equal(state.selected, null);
    assert.equal(selectedNumberStrip(state), null);
  });
});

void describe("stamp: shape, then fields", () => {
  void test("a shape turns the stamp on, the same shape turns it off, another switches it", () => {
    let state = tapTool(start(), "kolo");
    assert.equal(state.tool, "kolo");
    state = tapTool(state, "serce");
    assert.equal(state.tool, "serce");
    state = tapTool(state, "serce");
    assert.equal(state.tool, null);
  });

  void test("tapped fields get the stamp; the same shape stands in several fields", () => {
    let state = tapTool(start(), "kolo");
    state = tapField(tapField(state, F.r0g7), F.r1g5);
    assert.equal(sequenceEntry(state, F.r0g7), "kolo");
    assert.equal(sequenceEntry(state, F.r1g5), "kolo");
    assert.equal(state.tool, "kolo");
    assert.equal(playInProgress(state), true);
  });

  void test("tapping a field that holds the stamp shape clears it", () => {
    let state = tapField(tapTool(start(), "kolo"), F.r0g7);
    state = tapField(state, F.r0g7);
    assert.equal(sequenceEntry(state, F.r0g7), null);
  });

  void test("a stamp overwrites another element", () => {
    let state = tapField(tapTool(start(), "kolo"), F.r0g6);
    state = tapField(tapTool(state, "serce"), F.r0g6);
    assert.equal(sequenceEntry(state, F.r0g6), "serce");
  });

  void test("a shape stamp also fills a field whose answer is a number", () => {
    const state = tapField(tapTool(start(), "trojkat"), F.r2g2);
    assert.equal(sequenceEntry(state, F.r2g2), "trojkat");
  });

  void test("the eraser stamp clears fields, numbers too", () => {
    let state = filled();
    state = tapTool(state, "eraser");
    state = tapField(tapField(state, F.r0g6), F.r2g2);
    assert.equal(sequenceEntry(state, F.r0g6), null);
    assert.equal(sequenceEntry(state, F.r2g2), null);
    assert.equal(state.tool, "eraser");
  });

  void test("a given field or a field off the card is ignored", () => {
    const state = tapTool(start(), "kolo");
    assert.equal(tapField(state, { row: 0, gap: 0 }), state);
    assert.equal(tapField(state, { row: 9, gap: 6 }), state);
    const plain = start();
    assert.equal(tapField(plain, { row: 0, gap: 0 }), plain);
  });
});

void describe("field, then element", () => {
  void test("a tap with no stamp selects the field, a second tap unselects it, another moves it", () => {
    let state = tapField(start(), F.r1g3);
    assert.deepEqual(state.selected, F.r1g3);
    state = tapField(state, F.r1g5);
    assert.deepEqual(state.selected, F.r1g5);
    state = tapField(state, F.r1g5);
    assert.equal(state.selected, null);
    assert.equal(playInProgress(state), false);
  });

  void test("a shape goes into the selected field once and unselects it, without turning the stamp on", () => {
    const state = tapTool(tapField(start(), F.r1g3), "trojkat");
    assert.equal(sequenceEntry(state, F.r1g3), "trojkat");
    assert.equal(state.selected, null);
    assert.equal(state.tool, null);
  });

  void test("a shape also goes into a selected number field", () => {
    const state = tapTool(tapField(start(), F.r3g5), "kolo");
    assert.equal(sequenceEntry(state, F.r3g5), "kolo");
  });

  void test("the eraser clears the selected field and unselects it", () => {
    const state = tapTool(tapField(filled(), F.r0g7), "eraser");
    assert.equal(sequenceEntry(state, F.r0g7), null);
    assert.equal(state.selected, null);
    assert.equal(state.tool, null);
  });

  void test("with a stamp on, a palette tap switches the stamp and drops any selection", () => {
    const state = tapTool({ ...start(), selected: F.r0g6, tool: "kolo" }, "serce");
    assert.equal(state.selected, null);
    assert.equal(state.tool, "serce");
  });

  void test("a number of the strip goes into the selected field once and unselects it", () => {
    const state = tapNumber(tapField(start(), F.r2g2), 15);
    assert.equal(sequenceEntry(state, F.r2g2), 15);
    assert.equal(state.selected, null);
    assert.equal(state.tool, null);
    const replaced = tapNumber(tapField(state, F.r2g2), 13);
    assert.equal(sequenceEntry(replaced, F.r2g2), 13);
  });

  void test("a number replaces a shape stamped into a number field", () => {
    let state = tapField(tapTool(start(), "kolo"), F.r2g7);
    state = tapNumber(tapField(tapTool(state, "kolo"), F.r2g7), 10);
    assert.equal(sequenceEntry(state, F.r2g7), 10);
  });
});

void describe("canCheck and checkPlay", () => {
  void test("off until every empty field holds an element", () => {
    assert.equal(canCheck(filled()), true);
    assert.equal(canCheck(filled([...ANSWERS.slice(0, 8), null])), false);
  });

  void test("a right card is solved: no more edits, no stamp, no selection", () => {
    const solved = checkPlay({ ...filled(), selected: F.r0g6 }, CARD);
    assert.equal(solved.solved, true);
    assert.equal(solved.selected, null);
    assert.equal(solved.tool, null);
    assert.deepEqual(solved.wrong, []);
    assert.equal(canCheck(solved), false);
    assert.equal(playInProgress(solved), false);
    assert.equal(tapField(solved, F.r0g6), solved);
    assert.equal(tapTool(solved, "kolo"), solved);
    assert.equal(pressKey({ ...solved, selected: F.r0g6 }, CARD, "1").entries, solved.entries);
  });

  void test("a bad check lists the wrong fields, keeps the elements and waits for a change", () => {
    const entries: SequenceItem[] = ["serce", "serce", "trojkat", "kolo", "kolo", 10, "gwiazdka", 4, 4];
    const bad = checkPlay(filled(entries), CARD);
    assert.equal(bad.solved, false);
    assert.deepEqual(bad.wrong, [F.r0g7, F.r2g2, F.r3g5]);
    assert.deepEqual(bad.entries, entries);
    assert.equal(bad.dirty, false);
    assert.equal(canCheck(bad), false);
    assert.equal(checkPlay(bad, CARD), bad);
    assert.equal(playInProgress(bad), true);
  });

  void test("writing the element a field already holds leaves the check waiting", () => {
    const bad = checkPlay(filled(["serce", "serce", "trojkat", "kolo", 15, 10, "gwiazdka", 3, 4]), CARD);
    const same = tapTool(tapField(bad, F.r0g6), "serce");
    assert.equal(same.dirty, false);
  });

  void test("changing a wrong field clears its mark only; fixing all and checking again solves", () => {
    let state = checkPlay(filled(["serce", "serce", "trojkat", "kolo", "kolo", 10, "gwiazdka", 4, 4]), CARD);
    state = tapTool(tapField(state, F.r0g7), "kolo");
    assert.deepEqual(state.wrong, [F.r2g2, F.r3g5]);
    assert.equal(canCheck(state), true);
    state = tapNumber(tapField(state, F.r2g2), 15);
    state = tapNumber(tapField(state, F.r3g5), 3);
    assert.deepEqual(state.wrong, []);
    assert.equal(checkPlay(state, CARD).solved, true);
  });

  void test("checkPlay on an incomplete card changes nothing", () => {
    const state = start();
    assert.equal(checkPlay(state, CARD), state);
  });
});

void describe("pressKey", () => {
  void test("the first arrow picks the first empty field and turns a stamp off", () => {
    for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) {
      const state = pressKey(tapTool(start(), "kolo"), CARD, key);
      assert.deepEqual(state.selected, F.r0g6);
      assert.equal(state.tool, null);
    }
  });

  void test("left and right walk the empty fields in reading order across rows and stop at the ends", () => {
    let state = pressKey(start(), CARD, "ArrowRight");
    const walked: SequenceField[] = [];
    for (let index = 0; index < 10; index += 1) {
      state = pressKey(state, CARD, "ArrowRight");
      assert.ok(state.selected !== null);
      walked.push(state.selected);
    }
    assert.deepEqual(walked.slice(0, 8), Object.values(F).slice(1));
    assert.deepEqual(state.selected, F.r3g7);
    state = pressKey({ ...state, selected: F.r1g3 }, CARD, "ArrowLeft");
    assert.deepEqual(state.selected, F.r0g7);
    state = pressKey({ ...state, selected: F.r0g6 }, CARD, "ArrowLeft");
    assert.deepEqual(state.selected, F.r0g6);
  });

  void test("up and down go to the nearest empty field of the row above or below, the left one on a tie", () => {
    const at = (selected: SequenceField, key: string) => pressKey({ ...start(), selected }, CARD, key).selected;
    assert.deepEqual(at(F.r0g7, "ArrowDown"), F.r1g5);
    assert.deepEqual(at(F.r1g3, "ArrowDown"), F.r2g2);
    assert.deepEqual(at(F.r1g5, "ArrowDown"), F.r2g7);
    assert.deepEqual(at(F.r2g2, "ArrowDown"), F.r3g4);
    assert.deepEqual(at(F.r3g4, "ArrowUp"), F.r2g2);
    assert.deepEqual(at(F.r2g7, "ArrowUp"), F.r1g5);
    assert.deepEqual(at(F.r1g3, "ArrowUp"), F.r0g6);
    assert.deepEqual(at(F.r0g6, "ArrowUp"), F.r0g6);
    assert.deepEqual(at(F.r3g7, "ArrowDown"), F.r3g7);
    const tie = card([
      { rule: "AB", values: ["kolo", "serce", "kolo", "serce", "kolo"], gaps: [2] },
      { rule: "AB", values: ["kolo", "serce", "kolo", "serce", "kolo"], gaps: [1, 3] },
    ]);
    const down = pressKey({ ...startPlay(tie, fixed(0)), selected: { row: 0, gap: 2 } }, tie, "ArrowDown");
    assert.deepEqual(down.selected, { row: 1, gap: 1 });
  });

  void test("digits put the Nth palette shape into a shape field and keep it selected", () => {
    let state = pressKey({ ...start(), selected: F.r0g6 }, CARD, "4");
    assert.equal(sequenceEntry(state, F.r0g6), "serce");
    assert.deepEqual(state.selected, F.r0g6);
    state = pressKey(state, CARD, "1");
    assert.equal(sequenceEntry(state, F.r0g6), "kolo");
    assert.equal(pressKey(state, CARD, "6"), state);
  });

  void test("digits put the Nth number of the strip into a number field", () => {
    const selected = { ...start(), selected: F.r2g2 };
    assert.equal(sequenceEntry(pressKey(selected, CARD, "5"), F.r2g2), 15);
    assert.equal(sequenceEntry(pressKey(selected, CARD, "1"), F.r2g2), 11);
    assert.equal(pressKey(selected, CARD, "6"), selected);
  });

  void test("Backspace and Delete clear the selected field", () => {
    for (const key of ["Backspace", "Delete"]) {
      const state = pressKey({ ...filled(), selected: F.r2g7 }, CARD, key);
      assert.equal(sequenceEntry(state, F.r2g7), null);
    }
  });

  void test("without a selected field digits and Backspace do nothing; other keys never do", () => {
    const plain = start();
    assert.equal(pressKey(plain, CARD, "1"), plain);
    assert.equal(pressKey(plain, CARD, "Backspace"), plain);
    const selected = { ...start(), selected: F.r0g6 };
    for (const key of ["0", "a", " ", "Tab"]) {
      assert.equal(pressKey(selected, CARD, key), selected);
    }
  });

  void test("Enter checks a full card and ignores an incomplete one", () => {
    const incomplete = start();
    assert.equal(pressKey(incomplete, CARD, "Enter"), incomplete);
    assert.equal(pressKey(filled(), CARD, "Enter").solved, true);
    const bad: SequenceItem[] = ["kolo", ...ANSWERS.slice(1)];
    assert.deepEqual(pressKey(filled(bad), CARD, "Enter").wrong, [F.r0g6]);
  });
});

void describe("playInProgress", () => {
  void test("true while an empty field holds an element and the card is not solved", () => {
    assert.equal(playInProgress(tapTool(tapField(start(), F.r0g6), "serce")), true);
    assert.equal(playInProgress(tapNumber(tapField(start(), F.r2g2), 15)), true);
    assert.equal(playInProgress(tapTool(start(), "serce")), false);
  });

  void test("false again after the only element is cleared", () => {
    const state = tapTool(tapField(tapTool(tapField(start(), F.r0g6), "serce"), F.r0g6), "eraser");
    assert.equal(playInProgress(state), false);
  });
});

void describe("edges the mutation run pointed at", () => {
  void test("a solved card is no longer dirty and ignores arrows and digits", () => {
    const solved = checkPlay({ ...filled(), selected: F.r0g6 }, CARD);
    assert.equal(solved.solved, true);
    assert.equal(solved.dirty, false);
    assert.equal(pressKey(solved, CARD, "ArrowRight"), solved);
    const picked = { ...solved, selected: F.r0g6 };
    assert.equal(pressKey(picked, CARD, "1"), picked);
  });

  void test("a card without empty fields ignores arrows", () => {
    const full = card(SHAPE_ROWS.map((row) => ({ ...row, gaps: [] })));
    const state = startPlay(full, fixed(0));
    assert.equal(state.fields.length, 0);
    assert.equal(pressKey(state, full, "ArrowRight"), state);
    assert.equal(pressKey(state, full, "ArrowDown"), state);
  });

  void test("a number tap changes nothing with no selected field, a shape field or a solved card", () => {
    const state = start();
    assert.equal(tapNumber(state, 17), state, "no selected field");
    const onShape = { ...state, selected: F.r0g6 };
    assert.equal(tapNumber(onShape, 1), onShape, "a field without a number strip");
    const solved = checkPlay({ ...filled(), selected: F.r0g6 }, CARD);
    const strip = selectedNumberStrip({ ...solved, selected: F.r2g2 });
    assert.ok(strip !== null && strip.length > 0);
    const onNumber = { ...solved, selected: F.r2g2 };
    assert.equal(tapNumber(onNumber, strip[0]), onNumber, "a solved card");
  });
});
