// Provenance: coding-on-screen (S-68, phase 1). The rules of the on-screen coding game (US-50): Zapisz with the stamp
// and field-then-symbol input of arrows and (Poziom 4) numbers, the selection moving on to the next field that is not
// full, the keyboard, the check button, the walk of the character with its stop, wrong steps and framed field;
// Wykonaj with the picked picture.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { CodingSettings } from "../card-settings.ts";
import { codingCommands, codingProblems, walk, type CodingCard, type Dir } from "./card.ts";
import { codingEngine } from "./engine.ts";
import { CODING_LEVELS, CODING_MODES } from "./levels.ts";
import {
  canCheck,
  checkPlay,
  CODING_MAX_COUNT,
  codingAnswer,
  isGivenField,
  nextEmptyField,
  playInProgress,
  pressKey,
  sameTool,
  startPlay,
  tapField,
  tapPicture,
  tapTool,
  type CodingCheck,
  type CodingPlayState,
  type CodingTool,
  type CodingWriteCheck,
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

const toGrid = (rows: readonly string[]): boolean[][] => rows.map((row) => Array.from(row, (c) => c === "1"));

/** Steps from runs: `runs([2, "R"], [1, "D"])` is R, R, D. */
const runs = (...parts: [number, Dir][]): Dir[] =>
  parts.flatMap(([count, dir]) => Array.from({ length: count }, () => dir));

/**
 * Poziom 1 Zapisz, a corridor (1 = obstacle): right along the bottom row, then up column 3. Six fields, the first one
 * the example (1R).
 *
 *   11111
 *   111G1
 *   11101
 *   11101
 *   S0001
 */
const CORRIDOR: CodingCard = {
  level: "poziom1",
  mode: "zapisz",
  blocked: toGrid(["11111", "11101", "11101", "11101", "00001"]),
  start: [0, 4],
  goal: [3, 1],
  path: ["R", "R", "R", "U", "U", "U"],
  targets: [],
};

/**
 * Poziom 4 Zapisz on 10×10: 5R, 4D, 3L, 4D, 6R from (0, 0) to (8, 8); the first two fields are examples. Column 1 next
 * to the 4D down column 2 is free too, so 4L, 4D, 7R reaches the goal by a longer way; (9, 8) past the goal is free and
 * (0, 4) left of column 1 is not.
 */
const LONG: CodingCard = {
  level: "poziom4",
  mode: "zapisz",
  blocked: toGrid([
    "0000001111",
    "1111101111",
    "1111101111",
    "1111101111",
    "1000001111",
    "1001111111",
    "1001111111",
    "1001111111",
    "1000000000",
    "1111111111",
  ]),
  start: [0, 0],
  goal: [8, 8],
  path: runs([5, "R"], [4, "D"], [3, "L"], [4, "D"], [6, "R"]),
  targets: [],
};

/** Poziom 1 Wykonaj: one obstacle at (1, 0); the arrows RRDDRD lead from (0, 1) to the star. */
const FOLLOW: CodingCard = {
  level: "poziom1",
  mode: "wykonaj",
  blocked: toGrid(["01000", "00000", "00000", "00000", "00000"]),
  start: [0, 1],
  goal: [3, 4],
  path: ["R", "R", "D", "D", "R", "D"],
  targets: [
    { kind: "heart", cell: [4, 4], isGoal: false },
    { kind: "star", cell: [3, 4], isGoal: true },
    { kind: "circle", cell: [4, 3], isGoal: false },
  ],
};
const GOAL_PICTURE = 1;

const arrow = (dir: Dir): CodingTool => ({ kind: "dir", dir });
const number = (count: number): CodingTool => ({ kind: "count", count });
const ERASER: CodingTool = { kind: "eraser" };

/** A game whose fields are `commands` ("3R"): the example fields as they are, the child's written straight in. */
function written(card: CodingCard, commands: readonly string[]): CodingPlayState {
  const start = startPlay(card);
  assert.equal(commands.length, start.fields.length);
  const fields = commands.map((command) => ({ count: Number(command.slice(0, -1)), dir: command.at(-1) as Dir }));
  fields.forEach((field, index) => {
    if (isGivenField(card, index)) assert.deepEqual(field, start.fields[index], `field ${index} is an example`);
  });
  return { ...start, fields, selected: null };
}

function writeCheck(check: CodingCheck | null): CodingWriteCheck {
  assert.ok(check !== null && check.mode === "zapisz");
  return check;
}

/** Taps the fields in order. */
function taps(state: CodingPlayState, card: CodingCard, ...fields: number[]): CodingPlayState {
  return fields.reduce((s, field) => tapField(s, card, field), state);
}

/** Presses the keys in order. */
function keys(state: CodingPlayState, card: CodingCard, ...pressed: string[]): CodingPlayState {
  return pressed.reduce((s, key) => pressKey(s, card, key), state);
}

/** A new game with nothing selected, as after a tap on the field selected at the start: the palette then stamps. */
function unselected(card: CodingCard): CodingPlayState {
  const start = startPlay(card);
  return tapField(start, card, start.selected ?? 0);
}

void describe("the hand-made cards", () => {
  void test("are legal cards of their level and mode", () => {
    for (const card of [CORRIDOR, LONG, FOLLOW]) {
      assert.deepEqual(codingProblems(card, { level: card.level, mode: card.mode }), []);
    }
  });
});

void describe("starting a game", () => {
  void test("Zapisz: the example fields hold the card's commands, the child's fields are empty", () => {
    const state = startPlay(CORRIDOR);
    assert.deepEqual(state.fields, [
      { count: 1, dir: "R" },
      ...Array.from({ length: 5 }, () => ({ count: 1, dir: null })),
    ]);
    assert.deepEqual(
      [0, 1, 2].map((i) => isGivenField(CORRIDOR, i)),
      [true, false, false],
    );
    const long = startPlay(LONG);
    assert.deepEqual(long.fields, [
      { count: 5, dir: "R" },
      { count: 4, dir: "D" },
      { count: null, dir: null },
      { count: null, dir: null },
      { count: null, dir: null },
    ]);
    assert.deepEqual(
      [1, 2].map((i) => isGivenField(LONG, i)),
      [true, false],
    );
    assert.equal(state.selected, 1, "the first empty child field is selected, past the example");
    assert.equal(long.selected, 2, "on Poziom 4 past both examples");
    for (const s of [state, long]) {
      assert.equal(s.tool, null);
      assert.equal(s.pick, null);
      assert.equal(s.dirty, true);
      assert.equal(s.solved, false);
      assert.equal(s.check, null);
    }
  });

  void test("Wykonaj: every field is given and holds the card's command", () => {
    const state = startPlay(FOLLOW);
    assert.deepEqual(
      state.fields,
      FOLLOW.path.map((dir) => ({ count: 1, dir })),
    );
    assert.ok(state.fields.every((_, i) => isGivenField(FOLLOW, i)));
    assert.equal(nextEmptyField(state, FOLLOW, null), null);
    assert.equal(state.selected, null, "Wykonaj has no field to select");
  });

  void test("Zapisz: the child can put in an arrow at once; a tap on the selected field unselects it and the palette stamps", () => {
    const start = startPlay(CORRIDOR);
    const first = tapTool(start, CORRIDOR, arrow("R"));
    assert.deepEqual(first.fields[1], { count: 1, dir: "R" });
    assert.equal(first.selected, 2);
    assert.equal(first.tool, null);
    const stamp = tapTool(tapField(start, CORRIDOR, 1), CORRIDOR, arrow("R"));
    assert.equal(stamp.selected, null);
    assert.ok(sameTool(stamp.tool, arrow("R")));
  });

  void test("example fields never change: taps, stamps, the eraser and keys leave them alone", () => {
    const start = startPlay(LONG);
    for (const tool of [arrow("U"), number(2), ERASER]) {
      assert.equal(tapField(tapTool(start, LONG, tool), LONG, 0).fields[0], start.fields[0]);
    }
    assert.equal(tapField(start, LONG, 1), start, "a tap on an example field does not select it");
    const cursor: CodingPlayState = { ...start, selected: 1 };
    for (const key of ["ArrowUp", "3", "Backspace", "Delete"]) {
      assert.deepEqual(pressKey(cursor, LONG, key).fields, start.fields, `key ${key}`);
    }
    assert.equal(tapTool(cursor, LONG, arrow("L")).fields[1], start.fields[1]);
  });

  void test("the answer lists the card's commands", () => {
    assert.equal(codingAnswer(CORRIDOR), "1R,1R,1R,1U,1U,1U");
    assert.equal(codingAnswer(LONG), "5R,4D,3L,4D,6R");
    assert.equal(codingAnswer(FOLLOW), "1R,1R,1D,1D,1R,1D");
  });
});

void describe("the stamp", () => {
  void test("an arrow stamp fills every tapped field, the same arrow again clears it, a second palette tap turns it off", () => {
    let state = tapTool(unselected(CORRIDOR), CORRIDOR, arrow("R"));
    assert.ok(sameTool(state.tool, arrow("R")));
    state = taps(state, CORRIDOR, 1, 2);
    assert.deepEqual(state.fields[1], { count: 1, dir: "R" });
    assert.deepEqual(state.fields[2], { count: 1, dir: "R" });
    assert.equal(state.selected, null, "a stamp selects nothing");
    state = tapField(state, CORRIDOR, 1);
    assert.deepEqual(state.fields[1], { count: 1, dir: null });
    state = tapField(tapTool(state, CORRIDOR, arrow("U")), CORRIDOR, 2);
    assert.deepEqual(state.fields[2], { count: 1, dir: "U" }, "another arrow replaces the arrow");
    state = tapTool(state, CORRIDOR, arrow("U"));
    assert.equal(state.tool, null);
    state = tapField(state, CORRIDOR, 2);
    assert.deepEqual(state.fields[2], { count: 1, dir: "U" }, "with no stamp a tap only selects the field");
    assert.equal(state.selected, 2);
  });

  void test("Poziom 4: a number and an arrow stamp set their own part; the same value clears only that part", () => {
    let state = tapField(tapTool(unselected(LONG), LONG, number(3)), LONG, 2);
    assert.deepEqual(state.fields[2], { count: 3, dir: null });
    state = tapField(tapTool(state, LONG, arrow("L")), LONG, 2);
    assert.deepEqual(state.fields[2], { count: 3, dir: "L" });
    state = tapField(tapTool(state, LONG, number(3)), LONG, 2);
    assert.deepEqual(state.fields[2], { count: null, dir: "L" }, "the same number clears the number only");
    state = tapField(tapTool(state, LONG, number(4)), LONG, 2);
    state = tapField(tapTool(state, LONG, arrow("L")), LONG, 2);
    assert.deepEqual(state.fields[2], { count: 4, dir: null }, "the same arrow clears the arrow only");
  });

  void test("the eraser stamp clears the whole field; on Poziomy 1–3 the hidden 1 stays", () => {
    let state = written(LONG, ["5R", "4D", "3L", "4D", "6R"]);
    state = tapField(tapTool(state, LONG, ERASER), LONG, 3);
    assert.deepEqual(state.fields[3], { count: null, dir: null });
    let corridor = tapField(tapTool(unselected(CORRIDOR), CORRIDOR, arrow("R")), CORRIDOR, 1);
    corridor = tapField(tapTool(corridor, CORRIDOR, ERASER), CORRIDOR, 1);
    assert.deepEqual(corridor.fields[1], { count: 1, dir: null });
  });

  void test("a number does nothing on Poziomy 1–3, and only 1–9 is a number on Poziom 4", () => {
    const start = startPlay(CORRIDOR);
    assert.equal(tapTool(start, CORRIDOR, number(2)), start);
    const selected = tapField(start, CORRIDOR, 1);
    assert.equal(tapTool(selected, CORRIDOR, number(1)), selected);
    const long = startPlay(LONG);
    for (const count of [0, 10, 1.5, -1]) {
      assert.equal(tapTool(long, LONG, number(count)), long, `number ${count}`);
    }
  });

  void test("the largest number, 9, is on the palette: a stamp, and a key", () => {
    const long = unselected(LONG);
    assert.ok(sameTool(tapTool(long, LONG, number(9)).tool, number(9)));
    assert.deepEqual(pressKey(long, LONG, "9").fields[2], { count: 9, dir: null });
  });

  void test("a palette tap on the stamp's own entry turns it off, on any other entry moves the stamp there", () => {
    const stamps = [arrow("R"), arrow("L"), number(3), number(4), ERASER];
    for (const first of stamps) {
      const on = tapTool(unselected(LONG), LONG, first);
      assert.ok(sameTool(on.tool, first));
      assert.equal(tapTool(on, LONG, first).tool, null, "the same entry again turns the stamp off");
      for (const second of stamps.filter((other) => !sameTool(other, first))) {
        assert.ok(sameTool(tapTool(on, LONG, second).tool, second), `from ${first.kind} to ${second.kind}`);
      }
    }
  });
});

void describe("field, then symbol", () => {
  void test("a full field hands the selection to the next empty child field, skipping examples and full fields, wrapping, then none", () => {
    let state = tapField(unselected(CORRIDOR), CORRIDOR, 1);
    assert.equal(state.selected, 1);
    state = tapTool(state, CORRIDOR, arrow("R"));
    assert.deepEqual(state.fields[1], { count: 1, dir: "R" });
    assert.equal(state.selected, 2);
    assert.equal(state.tool, null, "no stamp is left on");
    state = tapTool(state, CORRIDOR, arrow("R"));
    assert.equal(state.selected, 3);
    state = tapTool(tapField(taps(state, CORRIDOR, 3), CORRIDOR, 5), CORRIDOR, arrow("U"));
    assert.equal(state.selected, 3, "from the last field it wraps past the example and the full fields");
    state = tapTool(state, CORRIDOR, arrow("U"));
    assert.equal(state.selected, 4);
    state = tapTool(state, CORRIDOR, arrow("U"));
    assert.equal(state.selected, null, "no empty field is left");
    assert.equal(codingAnswer(CORRIDOR), state.fields.map((f) => `${f.count}${f.dir}`).join(","));
  });

  void test("nextEmptyField looks after the field and wraps; with no field it starts at the first", () => {
    const state = written(CORRIDOR, ["1R", "1R", "1R", "1U", "1U", "1U"]);
    const holes: CodingPlayState = {
      ...state,
      fields: state.fields.map((f, i) => (i === 2 || i === 4 ? { count: 1, dir: null } : f)),
    };
    assert.equal(nextEmptyField(holes, CORRIDOR, null), 2);
    assert.equal(nextEmptyField(holes, CORRIDOR, 2), 4);
    assert.equal(nextEmptyField(holes, CORRIDOR, 4), 2);
    assert.equal(nextEmptyField(holes, CORRIDOR, 5), 2);
    assert.equal(nextEmptyField(state, CORRIDOR, 3), null);
  });

  void test("Poziom 4: a number alone or an arrow alone keeps the selection; both move it on", () => {
    let state = tapTool(tapField(unselected(LONG), LONG, 2), LONG, number(3));
    assert.deepEqual(state.fields[2], { count: 3, dir: null });
    assert.equal(state.selected, 2);
    state = tapTool(state, LONG, arrow("L"));
    assert.deepEqual(state.fields[2], { count: 3, dir: "L" });
    assert.equal(state.selected, 3);
    state = tapTool(state, LONG, arrow("D"));
    assert.deepEqual(state.fields[3], { count: null, dir: "D" });
    assert.equal(state.selected, 3);
    state = tapTool(state, LONG, number(4));
    assert.equal(state.selected, 4);
  });

  void test("the palette writes rather than toggles, and the eraser clears the selected field and keeps it selected", () => {
    let state = tapTool(tapField(unselected(LONG), LONG, 2), LONG, number(3));
    state = tapTool(state, LONG, number(3));
    assert.deepEqual(state.fields[2], { count: 3, dir: null }, "the same number again stays");
    state = tapTool(state, LONG, ERASER);
    assert.deepEqual(state.fields[2], { count: null, dir: null });
    assert.equal(state.selected, 2);
    assert.equal(state.tool, null);
  });

  void test("a second tap unselects the field; a palette tap with nothing selected turns the stamp on", () => {
    const selected = tapField(unselected(CORRIDOR), CORRIDOR, 2);
    assert.equal(tapField(selected, CORRIDOR, 2).selected, null);
    const stamp = tapTool(unselected(CORRIDOR), CORRIDOR, ERASER);
    assert.ok(sameTool(stamp.tool, ERASER));
    assert.equal(stamp.selected, null);
  });
});

void describe("the keyboard in Zapisz", () => {
  void test("an arrow with nothing selected goes into the first empty child field, then the selection moves on", () => {
    let state = tapTool(unselected(CORRIDOR), CORRIDOR, arrow("U"));
    state = pressKey(state, CORRIDOR, "ArrowRight");
    assert.deepEqual(state.fields[1], { count: 1, dir: "R" });
    assert.equal(state.selected, 2);
    assert.equal(state.tool, null, "the keyboard turns the stamp off");
    state = keys(state, CORRIDOR, "ArrowRight", "ArrowUp", "ArrowUp", "ArrowUp");
    assert.equal(codingAnswer(CORRIDOR), state.fields.map((f) => `${f.count}${f.dir}`).join(","));
    assert.equal(state.selected, null);
    assert.equal(pressKey(state, CORRIDOR, "ArrowDown"), state, "with every field full an arrow has nowhere to go");
  });

  void test("digits do nothing on Poziomy 1–3; on Poziom 4 1–9 write the number like the palette", () => {
    const corridor = tapField(startPlay(CORRIDOR), CORRIDOR, 1);
    for (const key of ["1", "3", "9"]) {
      assert.equal(pressKey(corridor, CORRIDOR, key), corridor, `key ${key}`);
    }
    let state = pressKey(startPlay(LONG), LONG, "3");
    assert.deepEqual(state.fields[2], { count: 3, dir: null });
    assert.equal(state.selected, 2);
    state = pressKey(state, LONG, "ArrowLeft");
    assert.equal(state.selected, 3);
    for (const key of ["0", "x", "10", "Tab"]) {
      assert.equal(pressKey(state, LONG, key), state, `key "${key}"`);
    }
  });

  void test("Backspace and Delete clear the selected field; with none selected the last child field holding anything, which gets selected", () => {
    let state = keys(startPlay(LONG), LONG, "3", "ArrowLeft", "4");
    assert.equal(state.selected, 3);
    state = pressKey(state, LONG, "Delete");
    assert.deepEqual(state.fields[3], { count: null, dir: null });
    assert.equal(state.selected, 3);
    state = pressKey({ ...state, selected: null }, LONG, "Backspace");
    assert.deepEqual(state.fields[2], { count: null, dir: null }, "the last field holding a part is cleared");
    assert.equal(state.selected, 2);
    const empty = startPlay(LONG);
    assert.equal(pressKey(empty, LONG, "Backspace"), empty, "nothing to clear: the examples stay");
  });

  void test("Backspace clears the selected field, not the last one holding something", () => {
    let state = keys(startPlay(LONG), LONG, "3", "ArrowLeft", "4", "ArrowDown");
    state = tapField(state, LONG, 2);
    state = pressKey(state, LONG, "Backspace");
    assert.deepEqual(state.fields[2], { count: null, dir: null });
    assert.deepEqual(state.fields[3], { count: 4, dir: "D" }, "the later field keeps what the child put there");
    assert.equal(state.selected, 2);
  });

  void test("Enter checks a full board and does nothing before", () => {
    const partial = keys(startPlay(CORRIDOR), CORRIDOR, "ArrowRight");
    assert.equal(pressKey(partial, CORRIDOR, "Enter"), partial);
    const solved = keys(partial, CORRIDOR, "ArrowRight", "ArrowUp", "ArrowUp", "ArrowUp", "Enter");
    assert.equal(solved.solved, true);
  });
});

void describe("the keyboard in Wykonaj", () => {
  void test("arrows move the pick through the pictures in card order without wrapping; Enter checks; other keys do nothing", () => {
    const start = startPlay(FOLLOW);
    let state = pressKey(start, FOLLOW, "ArrowLeft");
    assert.equal(state.pick, 0, "the first arrow picks the first picture");
    state = keys(state, FOLLOW, "ArrowRight", "ArrowDown");
    assert.equal(state.pick, 2);
    assert.equal(pressKey(state, FOLLOW, "ArrowRight"), state, "the last picture stays");
    state = keys(state, FOLLOW, "ArrowUp", "ArrowLeft", "ArrowLeft");
    assert.equal(state.pick, 0);
    for (const key of ["Backspace", "Delete", "1", "x"]) {
      assert.equal(pressKey(state, FOLLOW, key), state, `key ${key}`);
    }
    state = keys(state, FOLLOW, "ArrowRight", "Enter");
    assert.equal(state.solved, true);
  });
});

void describe("the keyboard in Wykonaj, more closely", () => {
  void test("the first arrow of any direction picks the first picture, whichever way it points", () => {
    for (const key of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]) {
      assert.equal(pressKey(startPlay(FOLLOW), FOLLOW, key).pick, 0, key);
    }
  });

  void test("right and down move on, left and up move back, one picture at a time", () => {
    const middle = tapPicture(startPlay(FOLLOW), FOLLOW, 1);
    assert.deepEqual(
      ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].map((key) => pressKey(middle, FOLLOW, key).pick),
      [2, 2, 0, 0],
    );
  });

  void test("a key that is not an arrow leaves the pick where it is, picked or not", () => {
    const none = startPlay(FOLLOW);
    const middle = tapPicture(none, FOLLOW, 1);
    for (const key of ["x", "Tab", "1", "Backspace", " "]) {
      assert.equal(pressKey(none, FOLLOW, key), none, `key "${key}" with no pick`);
      assert.equal(pressKey(middle, FOLLOW, key), middle, `key "${key}" with a pick`);
    }
  });
});

void describe("the check button", () => {
  void test("is off before every field is full, on when full, off after a check until a field changes", () => {
    let state = startPlay(LONG);
    assert.equal(canCheck(state, LONG), false);
    state = keys(state, LONG, "3", "ArrowLeft", "4", "ArrowDown", "6");
    assert.equal(canCheck(state, LONG), false, "the last field has no arrow yet");
    state = pressKey(state, LONG, "ArrowLeft");
    assert.equal(canCheck(state, LONG), true);
    state = checkPlay(state, LONG);
    assert.equal(state.solved, false);
    assert.equal(canCheck(state, LONG), false, "no second check without a change");
    assert.equal(checkPlay(state, LONG), state);
    assert.equal(state.selected, 4, "the wrong check selects the framed field");
    state = tapTool(state, LONG, arrow("R"));
    assert.equal(canCheck(state, LONG), true);
    state = tapTool(tapField(state, LONG, 4), LONG, ERASER);
    assert.equal(canCheck(state, LONG), false, "a field with nothing in it cannot be checked");
  });

  void test("Wykonaj: on once a picture is picked", () => {
    const start = startPlay(FOLLOW);
    assert.equal(canCheck(start, FOLLOW), false);
    assert.equal(checkPlay(start, FOLLOW), start);
    assert.equal(canCheck(tapPicture(start, FOLLOW, 0), FOLLOW), true);
  });
});

void describe("a wrong Zapisz check", () => {
  const cellsOf = (check: CodingWriteCheck): string[] => check.cells.map(([c, r]) => `${c},${r}`);

  void test("stops before an obstacle: the field of the step that could not be made is framed", () => {
    const state = checkPlay(written(CORRIDOR, ["1R", "1L", "1U", "1U", "1U", "1U"]), CORRIDOR);
    assert.equal(state.solved, false);
    assert.equal(state.dirty, false);
    const check = writeCheck(state.check);
    assert.deepEqual(cellsOf(check), ["0,4", "1,4", "0,4"]);
    assert.deepEqual(check.stepField, [0, 1]);
    assert.deepEqual(check.stop, { kind: "blocked", field: 2 });
    assert.equal(check.wrongFromStep, 1);
    assert.equal(check.framedField, 2);
  });

  void test("stops before the edge of the grid", () => {
    const check = writeCheck(checkPlay(written(CORRIDOR, ["1R", "1D", "1U", "1U", "1U", "1U"]), CORRIDOR).check);
    assert.deepEqual(cellsOf(check), ["0,4", "1,4"]);
    assert.deepEqual(check.stepField, [0]);
    assert.deepEqual(check.stop, { kind: "blocked", field: 1 });
    assert.equal(check.wrongFromStep, null, "every step made is on the card's path");
    assert.equal(check.framedField, 1);
  });

  void test("ends off the goal: the first field unlike the card's command is framed", () => {
    const check = writeCheck(checkPlay(written(CORRIDOR, ["1R", "1L", "1R", "1R", "1R", "1U"]), CORRIDOR).check);
    assert.deepEqual(cellsOf(check), ["0,4", "1,4", "0,4", "1,4", "2,4", "3,4", "3,3"]);
    assert.deepEqual(check.stepField, [0, 1, 2, 3, 4, 5]);
    assert.deepEqual(check.stop, { kind: "end" });
    assert.equal(check.wrongFromStep, 1);
    assert.equal(check.framedField, 1);
  });

  void test("Poziom 4: stops before an obstacle in the middle of a command", () => {
    const check = writeCheck(checkPlay(written(LONG, ["5R", "4D", "5L", "4D", "6R"]), LONG).check);
    assert.equal(check.cells.length, 1 + 9 + 4);
    assert.deepEqual(check.cells.at(-1), [1, 4]);
    assert.deepEqual(check.stepField, [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2]);
    assert.deepEqual(check.stop, { kind: "blocked", field: 2 });
    assert.equal(check.wrongFromStep, 12, "the fourth step left is the first off the card's path");
    assert.equal(check.framedField, 2);
  });

  void test("Poziom 4: stops before the edge in the middle of a command", () => {
    const check = writeCheck(checkPlay(written(LONG, ["5R", "4D", "3L", "4D", "9R"]), LONG).check);
    assert.equal(check.cells.length, 1 + 16 + 7);
    assert.deepEqual(check.cells.at(-1), [9, 8]);
    assert.deepEqual(check.stepField.slice(16), [4, 4, 4, 4, 4, 4, 4]);
    assert.deepEqual(check.stop, { kind: "blocked", field: 4 });
    assert.equal(check.wrongFromStep, 22, "the step past the goal is past the card's path");
    assert.equal(check.framedField, 4);
  });

  void test("Poziom 4: the goal by a longer way with as many fields is wrong", () => {
    const state = checkPlay(written(LONG, ["5R", "4D", "4L", "4D", "7R"]), LONG);
    assert.equal(state.solved, false);
    const check = writeCheck(state.check);
    assert.equal(check.cells.length, 1 + 24);
    assert.deepEqual(check.cells.at(-1), LONG.goal, "the character stands on the goal");
    assert.deepEqual(check.stop, { kind: "end" });
    assert.equal(check.wrongFromStep, 12);
    assert.equal(check.framedField, 2);
  });

  void test("Poziom 4: a walk that stays on the card's path and stops short has no wrong step but a framed field", () => {
    const check = writeCheck(checkPlay(written(LONG, ["5R", "4D", "3L", "4D", "5R"]), LONG).check);
    assert.deepEqual(check.cells.at(-1), [7, 8]);
    assert.deepEqual(check.stop, { kind: "end" });
    assert.equal(check.wrongFromStep, null);
    assert.equal(check.framedField, 4);
  });

  void test("a change of a field after the check takes the check off; selecting a field does not", () => {
    const checked = checkPlay(written(CORRIDOR, ["1R", "1L", "1U", "1U", "1U", "1U"]), CORRIDOR);
    assert.equal(checked.selected, writeCheck(checked.check).framedField, "the wrong check selects the framed field");
    const selected = tapField(checked, CORRIDOR, 3);
    assert.equal(selected.check, checked.check);
    assert.equal(selected.dirty, false);
    const changed = tapTool(selected, CORRIDOR, arrow("R"));
    assert.equal(changed.check, null);
    assert.equal(changed.dirty, true);
    const unchanged = tapTool(checked, CORRIDOR, arrow(checked.fields[checked.selected ?? 0].dir ?? "U"));
    assert.equal(unchanged.check, checked.check, "writing the same arrow is not a change");
  });
});

void describe("correcting after a wrong check", () => {
  void test("the framed field is selected and each arrow writes over the next field, full or not, to the end", () => {
    let state = checkPlay(written(CORRIDOR, ["1R", "1R", "1R", "1U", "1L", "1L"]), CORRIDOR);
    const framed = writeCheck(state.check).framedField;
    assert.ok(framed !== null && framed < 5, "a full field follows the framed one");
    assert.equal(state.selected, framed);
    assert.equal(state.tool, null);
    const answer = ["R", "R", "R", "U", "U", "U"] as const;
    for (let index = framed; index < answer.length; index += 1) {
      assert.equal(state.selected, index, `field ${index} is selected although it is full`);
      state = tapTool(state, CORRIDOR, arrow(answer[index]));
    }
    assert.equal(state.selected, null, "past the last field with no empty field left nothing is selected");
    assert.equal(pressKey(state, CORRIDOR, "Enter").solved, true);
  });

  void test("after the last field the selection goes to an empty field when there is one", () => {
    const state = { ...written(CORRIDOR, ["1R", "1R", "1R", "1U", "1U", "1L"]), selected: 5 };
    const holes: CodingPlayState = {
      ...state,
      fields: state.fields.map((f, i) => (i === 2 ? { count: 1, dir: null } : f)),
    };
    assert.equal(tapTool(holes, CORRIDOR, arrow("U")).selected, 2);
  });

  void test("Poziom 4: a number put into a full field keeps the selection; the arrow moves it on", () => {
    let state = checkPlay(written(LONG, ["5R", "4D", "3L", "4D", "6L"]), LONG);
    assert.equal(state.selected, 4);
    state = { ...state, selected: 2 };
    state = tapTool(state, LONG, number(2));
    assert.deepEqual(state.fields[2], { count: 2, dir: "L" });
    assert.equal(state.selected, 2);
    state = tapTool(state, LONG, arrow("L"));
    assert.equal(state.selected, 3, "the next field is full and gets the selection");
    state = tapTool(state, LONG, ERASER);
    assert.equal(state.selected, 3, "the eraser keeps the selection");
  });
});

void describe("a right Zapisz check", () => {
  void test("solves the card: the walk ends on the goal, nothing framed, and the card then ignores taps and keys", () => {
    const state = checkPlay(written(LONG, ["5R", "4D", "3L", "4D", "6R"]), LONG);
    assert.equal(state.solved, true);
    const check = writeCheck(state.check);
    assert.deepEqual(check.cells, walk(LONG));
    assert.deepEqual(check.stop, { kind: "end" });
    assert.equal(check.wrongFromStep, null);
    assert.equal(check.framedField, null);
    assert.equal(tapField(state, LONG, 3), state);
    assert.equal(tapTool(state, LONG, ERASER), state);
    for (const key of ["Backspace", "ArrowUp", "3", "Enter"]) {
      assert.equal(pressKey(state, LONG, key), state, `key ${key}`);
    }
  });
});

void describe("Wykonaj", () => {
  void test("a tap picks a picture, another tap moves the pick, the same tap takes it off; fields and palette do nothing", () => {
    const start = startPlay(FOLLOW);
    let state = tapPicture(start, FOLLOW, 0);
    assert.equal(state.pick, 0);
    state = tapPicture(state, FOLLOW, 2);
    assert.equal(state.pick, 2);
    state = tapPicture(state, FOLLOW, 2);
    assert.equal(state.pick, null);
    assert.equal(tapPicture(start, FOLLOW, 3), start, "no such picture");
    assert.equal(tapField(start, FOLLOW, 0), start);
    assert.equal(tapTool(start, FOLLOW, arrow("R")), start);
    assert.equal(tapPicture(startPlay(CORRIDOR), CORRIDOR, 0).pick, null, "Zapisz has no pictures to pick");
  });

  void test("a wrong picture is marked and the character stays on the start; a new pick takes the mark off", () => {
    const state = checkPlay(tapPicture(startPlay(FOLLOW), FOLLOW, 0), FOLLOW);
    assert.equal(state.solved, false);
    assert.deepEqual(state.check, { mode: "wykonaj", cells: [FOLLOW.start], wrongPick: 0 });
    const moved = tapPicture(state, FOLLOW, GOAL_PICTURE);
    assert.equal(moved.check, null);
    assert.equal(moved.dirty, true);
  });

  void test("the picture at the end of the path solves the card and the character walks the card's path to it", () => {
    const state = checkPlay(tapPicture(startPlay(FOLLOW), FOLLOW, GOAL_PICTURE), FOLLOW);
    assert.equal(state.solved, true);
    assert.deepEqual(state.check, { mode: "wykonaj", cells: walk(FOLLOW), wrongPick: null });
    assert.deepEqual(walk(FOLLOW).at(-1), FOLLOW.targets[GOAL_PICTURE].cell);
    assert.equal(tapPicture(state, FOLLOW, 0), state);
  });
});

void describe("the game in progress", () => {
  void test("starts with the first part the child puts in or the first pick and ends with a solved card", () => {
    const corridor = unselected(CORRIDOR);
    assert.equal(
      playInProgress(startPlay(CORRIDOR), CORRIDOR),
      false,
      "the example and the hidden 1 are not the child's work",
    );
    const placed = tapField(tapTool(corridor, CORRIDOR, arrow("R")), CORRIDOR, 1);
    assert.equal(playInProgress(placed, CORRIDOR), true);
    assert.equal(playInProgress(tapField(placed, CORRIDOR, 1), CORRIDOR), false, "clearing it ends it");

    const long = pressKey(startPlay(LONG), LONG, "2");
    assert.equal(playInProgress(long, LONG), true, "a number alone is the child's work");

    const follow = tapPicture(startPlay(FOLLOW), FOLLOW, 0);
    assert.equal(playInProgress(startPlay(FOLLOW), FOLLOW), false);
    assert.equal(playInProgress(follow, FOLLOW), true);
    assert.equal(playInProgress(checkPlay(tapPicture(follow, FOLLOW, GOAL_PICTURE), FOLLOW), FOLLOW), false);
    assert.equal(playInProgress(checkPlay(written(LONG, ["5R", "4D", "3L", "4D", "6R"]), LONG), LONG), false);
  });
});

void describe("cards from the engine", () => {
  void test("the card's answer, put in field by field, solves the card on every level and in both modes", () => {
    for (const level of CODING_LEVELS) {
      for (const mode of CODING_MODES) {
        for (const seed of [1, 2, 3]) {
          const settings: CodingSettings = { level: level.id, mode: mode.id };
          const { card } = codingEngine.generate(settings, mulberry32(seed), null);
          const name = `${level.id} ${mode.id} seed ${seed}`;
          let state = startPlay(card);
          if (mode.id === "wykonaj") {
            const goal = card.targets.findIndex((target) => target.isGoal);
            state = checkPlay(tapPicture(state, card, goal), card);
            assert.equal(state.solved, true, name);
            assert.deepEqual(state.check?.cells.at(-1), card.goal, name);
            continue;
          }
          const commands = codingCommands(card);
          for (const [index, [count, dir]] of commands.entries()) {
            if (isGivenField(card, index)) continue;
            assert.equal(state.selected, index, `${name}: the selection is on field ${index}`);
            if (level.grouped) state = tapTool(state, card, number(count));
            state = tapTool(state, card, arrow(dir));
          }
          assert.equal(state.selected, null, name);
          assert.equal(codingAnswer(card), state.fields.map((f) => `${f.count}${f.dir}`).join(","), name);
          state = pressKey(state, card, "Enter");
          assert.equal(state.solved, true, name);
          const check = writeCheck(state.check);
          assert.deepEqual(check.cells.at(-1), card.goal, name);
          assert.equal(check.framedField, null, name);
          assert.equal(check.wrongFromStep, null, name);
        }
      }
    }
  });

  void test('every "n →" command fits the number palette 1–9', () => {
    // A run on a grid of n cells has at most n − 1 steps; a larger grid would need numbers the palette does not have.
    for (const level of CODING_LEVELS.filter((candidate) => candidate.grouped)) {
      assert.ok(Math.max(level.cols, level.rows) - 1 <= CODING_MAX_COUNT, level.id);
      for (const seed of [1, 2, 3, 4, 5]) {
        const { card } = codingEngine.generate({ level: level.id, mode: "zapisz" }, mulberry32(seed), null);
        for (const [count] of codingCommands(card)) {
          assert.ok(count >= 1 && count <= CODING_MAX_COUNT, `${level.id} seed ${seed}: ${count}`);
        }
      }
    }
  });
});
