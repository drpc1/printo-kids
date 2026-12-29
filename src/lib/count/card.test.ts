import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { countCardKey, countCardProblems, pictureSize, type CountCard, type CountGroup } from "./card.ts";
import { generateCountCard } from "./generate.ts";
import { countLevelById, type CountLevelId } from "./levels.ts";
import { seeded } from "./test-random.ts";

function card(levelId: CountLevelId, seed = 5): CountCard {
  const made = generateCountCard(seeded(seed), countLevelById(levelId));
  assert.ok(made);
  return made;
}

function codes(c: CountCard, levelId: CountLevelId = c.levelId): string[] {
  return countCardProblems(c, countLevelById(levelId));
}

/** The card with one group changed. */
function withGroup(c: CountCard, at: number, change: Partial<CountGroup>): CountCard {
  return { ...c, groups: c.groups.map((group, index) => (index === at ? { ...group, ...change } : group)) };
}

/** A legal row card with chosen numbers: the generated card gives the drawings and places. */
function rows(numbers: readonly [number, readonly [number, number, number]][]): CountCard {
  const c = card("poziom1");
  return {
    ...c,
    groups: c.groups.map((group, index) => {
      const [count, choices] = numbers[index];
      return {
        ...group,
        count,
        choices,
        spots: Array.from({ length: count }, (_, k) => ({ x: (k % 3) * 30, y: Math.floor(k / 3) * 26 })),
      };
    }),
  };
}

void describe("countCardProblems", () => {
  void test("a drawn card of every level is legal", () => {
    for (const id of ["poziom1", "poziom2", "poziom3", "poziom4"] as const) assert.deepEqual(codes(card(id)), []);
  });

  void test("another level, or a kind too few", () => {
    assert.ok(codes(card("poziom1"), "poziom2").includes("settings-mismatch"));
    const c = card("poziom1");
    assert.deepEqual(codes({ ...c, groups: c.groups.slice(1) }).includes("wrong-group-count"), true);
  });

  void test("numbers: in the range of the level, never twice, as many pictures as the number says", () => {
    const c = card("poziom1");
    assert.ok(codes(withGroup(c, 0, { count: 6 })).includes("count-out-of-range"));
    assert.ok(codes(withGroup(c, 0, { count: 1 })).includes("count-out-of-range"));
    assert.ok(codes(withGroup(c, 0, { count: 2.5 })).includes("count-out-of-range"));
    assert.ok(codes(withGroup(c, 0, { count: c.groups[1].count })).includes("duplicate-count"));
    assert.ok(codes(withGroup(c, 0, { spots: c.groups[0].spots.slice(1) })).includes("wrong-spot-count"));
  });

  void test("drawings: known, not left out, and never twice", () => {
    const c = card("poziom3");
    assert.ok(codes(withGroup(c, 0, { pictureId: "nie-ma" })).includes("unknown-picture"));
    assert.ok(codes(withGroup(c, 0, { pictureId: "chatka" })).includes("unknown-picture"));
    assert.ok(codes(withGroup(c, 0, { pictureId: c.groups[1].pictureId })).includes("duplicate-picture"));
  });

  void test("every kind is of another category, with rows too", () => {
    for (const id of ["poziom1", "poziom3"] as const) {
      const c = withGroup(withGroup(card(id), 0, { pictureId: "mis-2" }), 1, { pictureId: "mysz-2" });
      assert.ok(codes(c).includes("duplicate-category"), id);
    }
  });

  void test("two drawings of one thing never share a card", () => {
    const pair = (first: string, second: string) =>
      codes(withGroup(withGroup(card("poziom1"), 0, { pictureId: first }), 1, { pictureId: second }));
    assert.ok(pair("morskie-kawaii-3", "morskie-wydluzone-4").includes("same-thing-twice"));
    assert.ok(pair("zwierzatka-6", "ptaki-1").includes("same-thing-twice"));
    assert.ok(!pair("morskie-kawaii-3", "ptaki-1").includes("same-thing-twice"));
  });

  void test("pictures stay in the field and keep the smallest gap", () => {
    const c = card("poziom1");
    const [, ...rest] = c.groups[0].spots;
    assert.ok(codes(withGroup(c, 0, { spots: [{ x: 90, y: 0 }, ...rest] })).includes("outside-field"));
    assert.ok(codes(withGroup(c, 0, { spots: [{ x: -1, y: 0 }, ...rest] })).includes("outside-field"));

    const level = countLevelById("poziom1");
    const size = pictureSize(c.groups[0].pictureId, level.pictureMm);
    assert.ok(size);
    const beside = (gap: number) =>
      withGroup(c, 0, {
        count: 2,
        spots: [
          { x: 0, y: 0 },
          { x: size.width + gap, y: 0 },
        ],
      });
    assert.ok(codes(beside(level.gapMm - 0.1)).includes("too-close"));
    assert.ok(!codes(beside(level.gapMm)).includes("too-close"));
  });

  void test("on a mixed level pictures of different kinds keep the gap too", () => {
    const c = card("poziom3");
    const [, ...rest] = c.groups[1].spots;
    assert.ok(codes(withGroup(c, 1, { spots: [c.groups[0].spots[0], ...rest] })).includes("too-close"));
  });

  void test("the numbers to circle", () => {
    const legal = rows([
      [2, [2, 3, 4]],
      [3, [2, 3, 4]],
      [4, [2, 3, 4]],
      [5, [3, 4, 5]],
    ]);
    assert.deepEqual(codes(legal), []);
    assert.ok(codes(withGroup(legal, 0, { choices: null })).includes("choices-missing"));
    for (const choices of [
      [0, 1, 2],
      [4, 5, 6],
      [1, 2, 4],
      [4, 3, 2],
    ] as const) {
      assert.ok(codes(withGroup(legal, 0, { choices })).includes("choices-invalid"), choices.join());
    }
    assert.ok(codes(withGroup(legal, 0, { choices: [3, 4, 5] })).includes("choices-without-answer"));
    const samePlace = rows([
      [2, [1, 2, 3]],
      [3, [2, 3, 4]],
      [4, [3, 4, 5]],
      [5, [3, 4, 5]],
    ]);
    assert.ok(!codes(samePlace).includes("choices-same-place"));
    assert.ok(codes(withGroup(samePlace, 3, { count: 4, choices: [3, 4, 5] })).includes("choices-same-place"));
    const mixed = card("poziom3");
    assert.ok(codes(withGroup(mixed, 0, { choices: [1, 2, 3] })).includes("choices-unexpected"));
  });
});

void describe("countCardKey", () => {
  void test("changes with a drawing, a number or a place, not with the numbers to circle", () => {
    const c = card("poziom1");
    const [first, ...rest] = c.groups[0].spots;
    const key = countCardKey(c);
    assert.notEqual(countCardKey(withGroup(c, 0, { pictureId: "inna" })), key);
    assert.notEqual(countCardKey(withGroup(c, 0, { count: 9 })), key);
    assert.notEqual(countCardKey(withGroup(c, 0, { spots: [{ x: first.x + 1, y: first.y }, ...rest] })), key);
    assert.equal(countCardKey(withGroup(c, 0, { choices: null })), key);
  });
});
