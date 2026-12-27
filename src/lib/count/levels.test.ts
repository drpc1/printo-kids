import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { MESSAGES } from "../../i18n/dictionaries.ts";
import { COUNT_ANSWER_MODES, COUNT_LEVELS, countAnswerModeById, countLevelById } from "./levels.ts";

void describe("count levels", () => {
  void test("the table of the PRD", () => {
    assert.deepEqual(
      COUNT_LEVELS.map((level) => [
        level.id,
        level.mixed,
        level.kinds,
        level.min,
        level.max,
        level.iconMm,
        level.gapMm,
      ]),
      [
        ["poziom1", false, 4, 2, 5, 21, 4],
        ["poziom2", false, 4, 6, 10, 14, 3],
        ["poziom3", true, 4, 4, 10, 19, 3.5],
        ["poziom4", true, 3, 11, 20, 14, 3.5],
      ],
    );
  });

  void test("every range holds a different number for every kind", () => {
    for (const level of COUNT_LEVELS) assert.ok(level.max - level.min + 1 >= level.kinds, level.id);
  });

  void test("only the row levels have a box for dots", () => {
    for (const level of COUNT_LEVELS) assert.equal(level.dots === null, level.mixed, level.id);
  });

  void test("the three answer modes, each with its own instruction", () => {
    assert.deepEqual(
      COUNT_ANSWER_MODES.map((mode) => [mode.id, MESSAGES.pl[mode.instructionKey]]),
      [
        ["kropki", "Policz obrazki. Narysuj tyle samo kropek."],
        ["zakresl", "Policz obrazki. Zakreśl, ile ich jest."],
        ["wpisz", "Policz obrazki. Wpisz, ile ich jest."],
      ],
    );
  });

  void test("a level and a mode are found by id", () => {
    assert.equal(countLevelById("poziom3").kinds, 4);
    assert.equal(countAnswerModeById("wpisz").id, "wpisz");
    assert.throws(() => countLevelById("nope" as never));
    assert.throws(() => countAnswerModeById("nope" as never));
  });
});
