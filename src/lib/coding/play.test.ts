// Provenance: coding-on-screen (S-68, phase 1). The rules of the on-screen coding game (US-50): Zapisz with the stamp
// and field-then-symbol input of arrows and (Poziom 4) numbers, the selection moving on to the next field that is not
// full, the keyboard, the check button, the walk of the character with its stop, wrong steps and framed field;
// Wykonaj with the child's route over the grid (S-68, GitHub 657).
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { CodingSettings } from "../card-settings.ts";
import { codingCommands, codingProblems, walk, type Cell, type CodingCard, type Dir } from "./card.ts";
import { codingEngine } from "./engine.ts";
import { CODING_LEVELS, CODING_MODES } from "./levels.ts";
import {
  canCheck,
  checkPlay,
  CODING_MAX_COUNT,
  codingAnswer,
  doneFields,
  isGivenField,
  nextEmptyField,
  playInProgress,
  pressKey,
  sameTool,
  routeTarget,
  startPlay,
  tapField,
  tapRoute,
  tapTool,
  type CodingPlayState,
  type CodingTool,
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

/** Poziom 4 Wykonaj on the grid of `LONG`: the same way, 22 steps in five commands (no pictures needed by the rules). */
const LONG_FOLLOW: CodingCard = { ...LONG, mode: "wykonaj" };

/** A fresh Wykonaj game with the route taken over `cells` (the start included) by taps. */
function routed(card: CodingCard, cells: readonly Cell[]): CodingPlayState {
  return cells.slice(1).reduce((state, cell) => tapRoute(state, card, cell), startPlay(card));
}

/** The first `steps` steps of the card's own path, as a game. */
function walkedBy(card: CodingCard, steps: number): CodingPlayState {
  return routed(card, walk(card).slice(0, steps + 1));
}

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
      assert.deepEqual(s.route, [s.fields.length === 5 ? LONG.start : CORRIDOR.start]);
      assert.equal(s.wrongFrom, null);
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
  void test("an arrow adds the cell next to the end in its direction, an arrow back cuts it off", () => {
    let state = keys(startPlay(FOLLOW), FOLLOW, "ArrowRight", "ArrowRight", "ArrowDown");
    assert.deepEqual(state.route, [
      [0, 1],
      [1, 1],
      [2, 1],
      [2, 2],
    ]);
    assert.equal(state.dirty, true);
    state = pressKey(state, FOLLOW, "ArrowUp");
    assert.deepEqual(state.route.at(-1), [2, 1], "the arrow onto the previous cell cuts the last cell off");
    assert.equal(state.route.length, 3);
  });

  void test("an arrow onto an obstacle, an earlier cell, past the grid or past the last step does nothing", () => {
    const top = keys(startPlay(FOLLOW), FOLLOW, "ArrowUp");
    assert.deepEqual(top.route.at(-1), [0, 0]);
    assert.equal(pressKey(top, FOLLOW, "ArrowRight"), top, "the obstacle at (1, 0)");
    const start = startPlay(FOLLOW);
    assert.equal(pressKey(start, FOLLOW, "ArrowLeft"), start, "off the grid");
    const loop = keys(start, FOLLOW, "ArrowRight", "ArrowDown", "ArrowLeft");
    assert.equal(pressKey(loop, FOLLOW, "ArrowUp"), loop, "(0, 1) is on the route but not the previous cell");
    const full = walkedBy(FOLLOW, FOLLOW.path.length);
    assert.equal(pressKey(full, FOLLOW, "ArrowRight"), full, "past the last step");
    assert.equal(pressKey(full, FOLLOW, "ArrowLeft"), full, "(2, 4) is free but the route has every step");
    assert.equal(pressKey(full, FOLLOW, "ArrowUp").route.length, FOLLOW.path.length, "the previous cell cuts");
  });

  void test("Backspace and Delete cut the last cell off, never the start; other keys do nothing", () => {
    const state = keys(startPlay(FOLLOW), FOLLOW, "ArrowRight", "ArrowRight");
    assert.equal(pressKey(state, FOLLOW, "Backspace").route.length, 2);
    assert.equal(pressKey(state, FOLLOW, "Delete").route.length, 2);
    const start = startPlay(FOLLOW);
    assert.equal(pressKey(start, FOLLOW, "Backspace"), start);
    assert.equal(pressKey(start, FOLLOW, "Delete"), start);
    for (const key of ["x", "Tab", "1", " "]) {
      assert.equal(pressKey(state, FOLLOW, key), state, `key "${key}"`);
    }
  });

  void test("Enter checks the route only when it has every step", () => {
    const partial = keys(startPlay(FOLLOW), FOLLOW, "ArrowRight", "ArrowRight");
    assert.equal(pressKey(partial, FOLLOW, "Enter"), partial);
    const arrows = FOLLOW.path.map((dir) => ({ R: "ArrowRight", L: "ArrowLeft", U: "ArrowUp", D: "ArrowDown" })[dir]);
    assert.equal(keys(startPlay(FOLLOW), FOLLOW, ...arrows, "Enter").solved, true);
  });

  void test("a solved card takes no keys", () => {
    const solved = checkPlay(walkedBy(FOLLOW, FOLLOW.path.length), FOLLOW);
    for (const key of ["ArrowUp", "ArrowLeft", "Backspace", "Delete", "Enter"]) {
      assert.equal(pressKey(solved, FOLLOW, key), solved, `key ${key}`);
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
    assert.equal(state.selected, 4, "the wrong check selects the first wrong field");
    state = tapTool(state, LONG, arrow("R"));
    assert.equal(canCheck(state, LONG), true);
    state = tapTool(tapField(state, LONG, 4), LONG, ERASER);
    assert.equal(canCheck(state, LONG), false, "a field with nothing in it cannot be checked");
  });

  void test("Wykonaj: on once the route has every step, and after a check only when the route changed", () => {
    const start = startPlay(FOLLOW);
    assert.equal(canCheck(start, FOLLOW), false);
    assert.equal(checkPlay(start, FOLLOW), start);
    assert.equal(canCheck(walkedBy(FOLLOW, FOLLOW.path.length - 1), FOLLOW), false, "one step short");
    const full = walkedBy(FOLLOW, FOLLOW.path.length);
    assert.equal(canCheck(full, FOLLOW), true);
    const checked = checkPlay(routed(FOLLOW, [...walk(FOLLOW).slice(0, 4), [3, 2], [3, 3], [3, 4]]), FOLLOW);
    assert.equal(checked.solved, false);
    assert.equal(canCheck(checked, FOLLOW), false, "no second check without a change");
    assert.equal(canCheck(tapRoute(checked, FOLLOW, walk(FOLLOW)[3]), FOLLOW), false, "a route cut short is not ready");
  });
});

void describe("a wrong Zapisz check", () => {
  void test("the character walks the child's fields and stops before an obstacle", () => {
    // R, L lead back to the start; U from (0, 4) would enter an obstacle, so the walk ends there.
    const state = checkPlay(written(CORRIDOR, ["1R", "1L", "1U", "1U", "1U", "1U"]), CORRIDOR);
    assert.equal(state.solved, false);
    assert.equal(state.dirty, false);
    assert.deepEqual(state.check, { mode: "zapisz", cells: [CORRIDOR.start, [1, 4], CORRIDOR.start] });
  });

  void test("the walk stops before the edge of the grid, and a wrong field still walks on its own arrow", () => {
    const off = checkPlay(written(CORRIDOR, ["1R", "1D", "1R", "1U", "1U", "1U"]), CORRIDOR);
    assert.deepEqual(off.check, { mode: "zapisz", cells: [CORRIDOR.start, [1, 4]] });
    const wrongWay = checkPlay(written(CORRIDOR, ["1R", "1R", "1R", "1U", "1U", "1D"]), CORRIDOR);
    assert.deepEqual(wrongWay.check, { mode: "zapisz", cells: [...walk(CORRIDOR).slice(0, 6), [3, 3]] });
  });

  void test("Poziom 4: a field walks as many steps as its number", () => {
    const state = checkPlay(written(LONG, ["5R", "4D", "4L", "4D", "7R"]), LONG);
    const cells = state.check?.mode === "zapisz" ? state.check.cells : [];
    assert.deepEqual(cells.slice(0, 10), walk(LONG).slice(0, 10), "5R then 4D");
    assert.equal(cells.length, 1 + 5 + 4 + 4 + 4 + 7, "every step is made on this card");
  });

  void test("every field unlike the card's command is wrong, not only the first one that hits a wall", () => {
    // R R R U U U is the answer: field 1 (L) is the first wrong one, the walk would hit the wall only at field 2.
    const state = checkPlay(written(CORRIDOR, ["1R", "1L", "1U", "1U", "1U", "1D"]), CORRIDOR);
    assert.deepEqual(state.wrong, [1, 2, 5]);
    assert.equal(state.selected, 1, "the first wrong field is selected");
    assert.equal(state.tool, null);
  });

  void test("a field whose step would leave the grid is wrong like any other, and later right fields are not", () => {
    const state = checkPlay(written(CORRIDOR, ["1R", "1D", "1R", "1U", "1U", "1U"]), CORRIDOR);
    assert.deepEqual(state.wrong, [1]);
    assert.equal(state.selected, 1);
  });

  void test("Poziom 4: a wrong number or a wrong arrow makes the field wrong; the goal by a longer way is wrong", () => {
    const longer = checkPlay(written(LONG, ["5R", "4D", "4L", "4D", "7R"]), LONG);
    assert.equal(longer.solved, false);
    assert.deepEqual(longer.wrong, [2, 4]);
    const shortNumber = checkPlay(written(LONG, ["5R", "4D", "3L", "4D", "5R"]), LONG);
    assert.deepEqual(shortNumber.wrong, [4]);
    assert.equal(shortNumber.selected, 4);
  });

  void test("a change of a field takes the check off and only that field's mark; selecting a field does not", () => {
    const checked = checkPlay(written(CORRIDOR, ["1R", "1L", "1U", "1U", "1U", "1D"]), CORRIDOR);
    const selected = tapField(checked, CORRIDOR, 3);
    assert.equal(selected.check, checked.check);
    assert.equal(selected.dirty, false);
    assert.deepEqual(selected.wrong, [1, 2, 5]);
    const changed = tapTool(tapField(selected, CORRIDOR, 2), CORRIDOR, arrow("R"));
    assert.equal(changed.check, null);
    assert.equal(changed.dirty, true);
    assert.deepEqual(changed.wrong, [1, 5], "the field written over loses its mark, the others keep theirs");
    const unchanged = tapTool(checked, CORRIDOR, arrow("L"));
    assert.equal(unchanged.check, checked.check, "writing the same arrow is not a change");
    assert.deepEqual(unchanged.wrong, checked.wrong);
  });

  void test("the marks go when the card is solved", () => {
    const wrong = checkPlay(written(CORRIDOR, ["1R", "1L", "1R", "1U", "1U", "1U"]), CORRIDOR);
    const fixed = checkPlay(tapTool({ ...wrong, selected: 1 }, CORRIDOR, arrow("R")), CORRIDOR);
    assert.equal(fixed.solved, true);
    assert.deepEqual(fixed.wrong, []);
  });
});

void describe("correcting after a wrong check", () => {
  void test("the first wrong field is selected and each arrow moves to the next wrong one, skipping right fields", () => {
    let state = checkPlay(written(CORRIDOR, ["1R", "1L", "1R", "1D", "1U", "1L"]), CORRIDOR);
    assert.deepEqual(state.wrong, [1, 3, 5]);
    assert.equal(state.selected, 1);
    assert.equal(state.tool, null);
    state = tapTool(state, CORRIDOR, arrow("R"));
    assert.equal(state.selected, 3, "field 2 is right and is skipped");
    state = tapTool(state, CORRIDOR, arrow("U"));
    assert.equal(state.selected, 5, "field 4 is right and is skipped");
    state = tapTool(state, CORRIDOR, arrow("U"));
    assert.equal(state.selected, null, "no wrong field and no empty field left");
    assert.deepEqual(state.wrong, []);
    assert.equal(pressKey(state, CORRIDOR, "Enter").solved, true);
  });

  void test("the selection goes to an empty field when the wrong ones are done", () => {
    const state = { ...written(CORRIDOR, ["1R", "1R", "1R", "1U", "1U", "1L"]), selected: 5 };
    const holes: CodingPlayState = {
      ...state,
      fields: state.fields.map((f, i) => (i === 2 ? { count: 1, dir: null } : f)),
    };
    assert.equal(tapTool(holes, CORRIDOR, arrow("U")).selected, 2);
  });

  void test("with no mark on the board an arrow in a full field still moves on to the next child field", () => {
    const state = { ...written(CORRIDOR, ["1R", "1R", "1R", "1U", "1U", "1U"]), selected: 2 };
    assert.equal(tapTool(state, CORRIDOR, arrow("R")).selected, 3);
  });

  void test("clearing a wrong field and writing it again moves on to the next wrong field, not out of the game", () => {
    let state = checkPlay(written(CORRIDOR, ["1R", "1L", "1R", "1D", "1U", "1L"]), CORRIDOR);
    assert.deepEqual(state.wrong, [1, 3, 5]);
    state = tapTool(state, CORRIDOR, ERASER);
    assert.equal(state.selected, 1, "the eraser keeps the selection");
    state = tapTool(state, CORRIDOR, arrow("R"));
    assert.equal(state.selected, 3, "the cleared field is written again: the selection goes to the next wrong one");
    state = tapTool(state, CORRIDOR, ERASER);
    state = tapTool(state, CORRIDOR, arrow("U"));
    assert.equal(state.selected, 5);
  });

  void test("Poziom 4: a number put into a full field keeps the selection; the arrow moves it on", () => {
    let state = checkPlay(written(LONG, ["5R", "4D", "2L", "4D", "6L"]), LONG);
    assert.deepEqual(state.wrong, [2, 4]);
    assert.equal(state.selected, 2);
    state = tapTool(state, LONG, number(3));
    assert.deepEqual(state.fields[2], { count: 3, dir: "L" });
    assert.equal(state.selected, 2);
    state = tapTool(state, LONG, arrow("L"));
    assert.equal(state.selected, 4, "the next wrong field gets the selection");
    state = tapTool(state, LONG, ERASER);
    assert.equal(state.selected, 4, "the eraser keeps the selection");
  });
});

void describe("a right Zapisz check", () => {
  void test("solves the card: nothing is wrong, the character walks the card's path, and the card then ignores taps and keys", () => {
    const state = checkPlay(written(LONG, ["5R", "4D", "3L", "4D", "6R"]), LONG);
    assert.equal(state.solved, true);
    assert.deepEqual(state.check, { mode: "zapisz", cells: walk(LONG) });
    assert.deepEqual(state.wrong, []);
    assert.equal(tapField(state, LONG, 3), state);
    assert.equal(tapTool(state, LONG, ERASER), state);
    for (const key of ["Backspace", "ArrowUp", "3", "Enter"]) {
      assert.equal(pressKey(state, LONG, key), state, `key ${key}`);
    }
  });
});

void describe("the route in Wykonaj", () => {
  void test("a free cell next to the end adds it; the end, a diagonal cell and a cell two away do nothing", () => {
    const start = startPlay(FOLLOW);
    const state = tapRoute(start, FOLLOW, [1, 1]);
    assert.deepEqual(state.route, [FOLLOW.start, [1, 1]]);
    assert.equal(state.dirty, true);
    assert.equal(tapRoute(state, FOLLOW, [1, 1]), state, "the end itself");
    assert.equal(tapRoute(state, FOLLOW, [2, 2]), state, "diagonal");
    assert.equal(tapRoute(state, FOLLOW, [3, 1]), state, "two away");
    assert.equal(tapRoute(state, FOLLOW, [1.5, 1]), state, "not a cell");
  });

  void test("an obstacle, a cell off the grid and the way back onto a visited cell are not added", () => {
    const start = tapRoute(startPlay(FOLLOW), FOLLOW, [1, 1]);
    assert.equal(tapRoute(start, FOLLOW, [1, 0]), start, "the obstacle at (1, 0)");
    assert.equal(tapRoute(startPlay(FOLLOW), FOLLOW, [-1, 1]).route.length, 1, "off the grid");
    const loop = routed(FOLLOW, [
      [0, 1],
      [1, 1],
      [1, 2],
      [0, 2],
    ]);
    assert.equal(tapRoute(loop, FOLLOW, [0, 1]).route.length, 1, "a visited cell is a cut, not a new cell");
  });

  void test("a tap on an earlier cell cuts the route back to it; the start cuts it to the start", () => {
    const state = walkedBy(FOLLOW, 4);
    const cut = tapRoute(state, FOLLOW, walk(FOLLOW)[2]);
    assert.deepEqual(cut.route, walk(FOLLOW).slice(0, 3));
    assert.equal(cut.dirty, true);
    assert.equal(tapRoute(cut, FOLLOW, [4, 1]).route.length, 3, "(4, 1) is not next to the end");
    assert.equal(tapRoute(cut, FOLLOW, walk(FOLLOW)[3]).route.length, 4);
    assert.deepEqual(tapRoute(state, FOLLOW, FOLLOW.start).route, [FOLLOW.start]);
  });

  void test("the route has at most as many steps as the card's path", () => {
    const full = walkedBy(FOLLOW, FOLLOW.path.length);
    assert.equal(full.route.length, FOLLOW.path.length + 1);
    // (4, 4) is free and next to the end (3, 4).
    assert.equal(tapRoute(full, FOLLOW, [4, 4]), full);
    assert.equal(tapRoute(full, FOLLOW, [3, 3]).route.length, FOLLOW.path.length, "a visited cell still cuts");
  });

  void test("Zapisz takes no route, fields and the palette do nothing in Wykonaj", () => {
    const zapisz = startPlay(CORRIDOR);
    assert.equal(tapRoute(zapisz, CORRIDOR, [1, 4]), zapisz);
    const start = startPlay(FOLLOW);
    assert.equal(tapField(start, FOLLOW, 0), start);
    assert.equal(tapTool(start, FOLLOW, arrow("R")), start);
  });

  void test("the route is the card's path: the check solves the card and the route stays", () => {
    const state = checkPlay(walkedBy(FOLLOW, FOLLOW.path.length), FOLLOW);
    assert.equal(state.solved, true);
    assert.equal(state.dirty, false);
    assert.equal(state.wrongFrom, null);
    assert.deepEqual(state.check, { mode: "wykonaj" });
    assert.deepEqual(state.route, walk(FOLLOW));
    assert.equal(tapRoute(state, FOLLOW, walk(FOLLOW)[2]), state, "a solved card takes no taps");
  });

  void test("another way to the same picture is wrong and keeps the first cell off the card's path", () => {
    // The card goes R R D D R D; this goes D R R R D D to the same cell (3, 4).
    const other: Cell[] = [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 2],
      [3, 2],
      [3, 3],
      [3, 4],
    ];
    const state = checkPlay(routed(FOLLOW, other), FOLLOW);
    assert.equal(state.solved, false);
    assert.deepEqual(state.route.at(-1), FOLLOW.goal);
    assert.deepEqual(state.wrongFrom, [0, 2]);
    assert.equal(state.dirty, false);
    assert.deepEqual(state.check, { mode: "wykonaj" });
  });

  void test("the framed cell is the first cell off the card's path, even when the route met the path again later", () => {
    const route: Cell[] = [...walk(FOLLOW).slice(0, 5), [1, 3], [1, 4]];
    const state = checkPlay(routed(FOLLOW, route), FOLLOW);
    assert.deepEqual(state.wrongFrom, [1, 3]);
  });

  void test("a cut behind the framed cell keeps the frame, a cut before it takes the frame off", () => {
    const other: Cell[] = [
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [3, 2],
      [3, 3],
      [3, 4],
    ];
    const checked = checkPlay(routed(FOLLOW, other), FOLLOW);
    assert.deepEqual(checked.wrongFrom, [3, 1]);
    assert.deepEqual(tapRoute(checked, FOLLOW, [3, 1]).wrongFrom, [3, 1], "a cut onto the framed cell");
    assert.deepEqual(tapRoute(checked, FOLLOW, [3, 2]).wrongFrom, [3, 1], "a cut behind it");
    const before = tapRoute(checked, FOLLOW, [2, 1]);
    assert.equal(before.wrongFrom, null);
    assert.equal(before.check, null);
    assert.equal(pressKey(tapRoute(checked, FOLLOW, [3, 1]), FOLLOW, "Backspace").wrongFrom, null);
    const fixed = checkPlay(
      walk(FOLLOW)
        .slice(3)
        .reduce((state, cell) => tapRoute(state, FOLLOW, cell), before),
      FOLLOW,
    );
    assert.equal(fixed.solved, true);
    assert.equal(fixed.wrongFrom, null);
  });
});

void describe("the fields done by the route", () => {
  void test("Poziomy 1–3: one field per step of the route", () => {
    for (const steps of [0, 1, 2, 3, 6]) {
      assert.equal(doneFields(walkedBy(FOLLOW, steps), FOLLOW), steps, `${steps} steps`);
    }
  });

  void test('Poziom 4: a field "n →" counts once all its n steps are made', () => {
    // The commands are 5R, 4D, 3L, 4D, 6R: 5, 9, 12, 16, 22 steps close the fields.
    const done = (steps: number): number => doneFields(walkedBy(LONG_FOLLOW, steps), LONG_FOLLOW);
    assert.deepEqual([0, 1, 4, 5, 6, 8, 9, 11, 12, 15, 16, 21, 22].map(done), [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 4, 5]);
  });

  void test("the count follows the length of the route, not its direction; Zapisz has none", () => {
    const wrongWay = routed(FOLLOW, [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    assert.equal(doneFields(wrongWay, FOLLOW), 2);
    assert.equal(doneFields(cutBack(walkedBy(FOLLOW, 4)), FOLLOW), 3);
    assert.equal(doneFields(startPlay(CORRIDOR), CORRIDOR), 0);
  });
});

function cutBack(state: CodingPlayState): CodingPlayState {
  return pressKey(state, FOLLOW, "Backspace");
}

void describe("the tap with slack in Wykonaj", () => {
  // The route ends on (1, 1) (centre 1.5, 1.5), coming from (0, 1); free next: (1, 2), (2, 1). (1, 0) is an obstacle.
  const at11 = (): CodingPlayState =>
    routed(FOLLOW, [
      [0, 1],
      [1, 1],
    ]);

  void test("a point on the route or on a free cell next to the end is that cell", () => {
    assert.deepEqual(routeTarget(at11(), FOLLOW, { col: 2.9, row: 1.1 }), [2, 1]);
    assert.deepEqual(routeTarget(at11(), FOLLOW, { col: 0.5, row: 1.5 }), [0, 1]);
  });

  void test("a point diagonal to the end reaches the nearest free cell next to it", () => {
    assert.deepEqual(routeTarget(at11(), FOLLOW, { col: 2.3, row: 2.1 }), [2, 1]);
    assert.deepEqual(routeTarget(at11(), FOLLOW, { col: 2.1, row: 2.3 }), [1, 2]);
  });

  void test("a point near a cell the route has already visited reaches a free cell, not the visited one", () => {
    assert.deepEqual(routeTarget(at11(), FOLLOW, { col: 0.3, row: 2.1 }), [1, 2]);
  });

  void test("a point 1.4 cells from the end reaches, 1.6 cells does not", () => {
    const at = (distance: number) => ({
      col: 1.5 + distance * Math.cos(Math.PI / 6),
      row: 1.5 + distance * Math.sin(Math.PI / 6),
    });
    assert.deepEqual(routeTarget(at11(), FOLLOW, at(1.4)), [2, 1]);
    assert.deepEqual(
      routeTarget(at11(), FOLLOW, at(1.6)),
      [2, 2],
      "the cell under the point, which tapRoute leaves alone",
    );
  });

  void test("the slack is off once the route has every step, and off the grid there is no cell", () => {
    const full = walkedBy(FOLLOW, FOLLOW.path.length);
    assert.deepEqual(routeTarget(full, FOLLOW, { col: 4.2, row: 4.2 }), [4, 4]);
    assert.deepEqual(routeTarget(full, FOLLOW, { col: 4.4, row: 2.6 }), [4, 2]);
    assert.equal(routeTarget(startPlay(FOLLOW), FOLLOW, { col: -3, row: -3 }), null);
    assert.equal(routeTarget(startPlay(CORRIDOR), CORRIDOR, { col: 1.5, row: 4.5 }), null, "Zapisz has no route");
  });
});

void describe("the game in progress", () => {
  void test("starts with the first part the child puts in or the first cell of the route and ends with a solved card", () => {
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

    const follow = tapRoute(startPlay(FOLLOW), FOLLOW, [1, 1]);
    assert.equal(playInProgress(startPlay(FOLLOW), FOLLOW), false);
    assert.equal(playInProgress(follow, FOLLOW), true);
    assert.equal(playInProgress(tapRoute(follow, FOLLOW, FOLLOW.start), FOLLOW), false, "cut back to the start");
    assert.equal(playInProgress(checkPlay(walkedBy(FOLLOW, FOLLOW.path.length), FOLLOW), FOLLOW), false);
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
            const cells = walk(card);
            state = routed(card, cells);
            assert.equal(state.route.length, card.path.length + 1, name);
            assert.equal(doneFields(state, card), codingCommands(card).length, name);
            assert.equal(canCheck(state, card), true, name);
            state = checkPlay(state, card);
            assert.equal(state.solved, true, name);
            assert.deepEqual(state.route.at(-1), card.goal, name);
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
          assert.deepEqual(state.wrong, [], name);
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
