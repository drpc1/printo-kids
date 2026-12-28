import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { countCardKey, countCardProblems, pictureSize } from "./card.ts";
import { generateCountCard } from "./generate.ts";
import { COUNT_LEVELS, countLevelById } from "./levels.ts";
import { countPictureCategory, showSameThing } from "./pictures.ts";
import { seeded } from "./test-random.ts";

const SEEDS = 200;

void describe("generateCountCard", () => {
  void test("cards of every level keep the rules, checked without countCardProblems", () => {
    for (const level of COUNT_LEVELS) {
      for (let seed = 1; seed <= SEEDS; seed += 1) {
        const card = generateCountCard(seeded(seed), level);
        assert.ok(card);
        const at = `${level.id} seed ${seed}`;
        const counts = card.groups.map((group) => group.count);
        assert.equal(card.groups.length, level.kinds, at);
        assert.ok(
          counts.every((count) => count >= level.min && count <= level.max),
          at,
        );
        assert.equal(new Set(counts).size, counts.length, at);
        const ids = card.groups.map((group) => group.pictureId);
        const categories = ids.map(countPictureCategory);
        assert.ok(!categories.includes(undefined), at);
        assert.equal(new Set(categories).size, level.kinds, at);
        assert.ok(!ids.some((id) => ids.some((other) => showSameThing(id, other))), at);

        const boxes = card.groups.flatMap((group, row) => {
          const size = pictureSize(group.pictureId, level.pictureMm);
          assert.ok(size);
          assert.equal(group.spots.length, group.count, at);
          return group.spots.map((spot) => ({ ...spot, ...size, field: level.mixed ? 0 : row }));
        });
        for (const [index, a] of boxes.entries()) {
          assert.ok(a.x >= 0 && a.y >= 0, at);
          assert.ok(a.x + a.width <= level.field.width + 1e-9 && a.y + a.height <= level.field.height + 1e-9, at);
          for (const b of boxes.slice(index + 1)) {
            if (a.field !== b.field) continue;
            const apartX = Math.max(b.x - a.x - a.width, a.x - b.x - b.width);
            const apartY = Math.max(b.y - a.y - a.height, a.y - b.y - b.height);
            assert.ok(Math.max(apartX, apartY) >= level.gapMm - 1e-9, at);
          }
        }

        for (const group of card.groups) {
          if (level.mixed) {
            assert.equal(group.choices, null, at);
            continue;
          }
          assert.ok(group.choices);
          const [first, second, third] = group.choices;
          assert.deepEqual([second, third], [first + 1, first + 2], at);
          assert.ok(first >= 1 && third <= level.max && group.choices.includes(group.count), at);
        }
        if (!level.mixed) {
          const places = card.groups.map((group) => group.choices?.indexOf(group.count));
          assert.ok(new Set(places).size > 1, at);
        }
        assert.deepEqual(countCardProblems(card, level), [], at);
      }
    }
  });

  void test("the right number stands at every place", () => {
    const places = new Set<number>();
    for (let seed = 1; seed <= SEEDS; seed += 1) {
      for (const group of generateCountCard(seeded(seed), countLevelById("poziom2"))?.groups ?? []) {
        places.add(group.choices?.indexOf(group.count) ?? -1);
      }
    }
    assert.deepEqual([...places].sort(), [0, 1, 2]);
  });

  void test("the same random numbers give the same card; the previous card is not given again", () => {
    const level = countLevelById("poziom2");
    const card = generateCountCard(seeded(7), level);
    assert.ok(card);
    assert.deepEqual(generateCountCard(seeded(7), level), card);

    const random = seeded(7);
    const next = generateCountCard(random, level, countCardKey(card));
    assert.ok(next);
    assert.notEqual(countCardKey(next), countCardKey(card));
  });

  void test("gives up when every draw repeats the previous card", () => {
    const level = countLevelById("poziom1");
    // A source that starts over for every draw, so each attempt gives the same card.
    const draws: number[] = [];
    let at = 0;
    const source = seeded(1);
    const record = () => {
      const value = source();
      draws.push(value);
      return value;
    };
    const first = generateCountCard(record, level);
    assert.ok(first);
    const replay = () => draws[at++ % draws.length];
    assert.equal(generateCountCard(replay, level, countCardKey(first)), null);
  });
});
