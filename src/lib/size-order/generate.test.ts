import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { isOrdered, pictureKey, sizeOrderCardKey, sizeOrderCardProblems } from "./card.ts";
import { ICONS } from "../odd-one-out/icons.ts";
import { drawingFamilyId } from "./drawings.ts";
import { generateSizeOrderCard } from "./generate.ts";
import { SIZE_ORDER_LEVELS } from "./levels.ts";

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const EVERYDAY = new Set(ICONS.map((icon) => icon.drawing));
const SEEDS = Array.from({ length: 300 }, (_, index) => index + 1);

void describe("generateSizeOrderCard", () => {
  for (const level of SIZE_ORDER_LEVELS) {
    void test(`${level.id}: every card is legal and keeps the table of the level`, () => {
      for (const seed of SEEDS) {
        const card = generateSizeOrderCard(mulberry32(seed), level);
        assert.ok(card, `seed ${seed}`);
        assert.deepEqual(sizeOrderCardProblems(card, level), [], `seed ${seed}`);
        assert.equal(card.rows.length, level.rowCount);
        for (const row of card.rows) {
          assert.deepEqual(
            [...row.heights].sort((a, b) => a - b),
            [...level.heights],
          );
          assert.ok(!isOrdered(row.heights));
        }
      }
    });

    void test(`${level.id}: everyday objects, shapes and drawings are mixed, no picture twice, no family twice, neighbouring rows in other crayons`, () => {
      for (const seed of SEEDS) {
        const card = generateSizeOrderCard(mulberry32(seed), level);
        assert.ok(card);
        const drawings = card.rows.filter((row) => row.picture.kind === "drawing");
        assert.ok(
          card.rows.some((row) => row.picture.kind === "shape"),
          `seed ${seed}: no shape`,
        );
        assert.ok(drawings.length >= 2, `seed ${seed}: an everyday object and a drawing`);
        assert.ok(
          drawings.some((row) => EVERYDAY.has(row.picture.id)),
          `seed ${seed}: no everyday object`,
        );
        const families = card.rows.flatMap((row) =>
          row.picture.kind === "drawing" ? [drawingFamilyId(row.picture.id)] : [],
        );
        assert.equal(new Set(families).size, families.length, `seed ${seed}: a family twice`);
        assert.equal(new Set(card.rows.map((row) => pictureKey(row.picture))).size, level.rowCount);
        for (let i = 1; i < card.rows.length; i++) assert.notEqual(card.rows[i].crayon, card.rows[i - 1].crayon);
      }
    });
  }

  void test("every source and many drawings turn up across cards", () => {
    const level = SIZE_ORDER_LEVELS[1];
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const card = generateSizeOrderCard(mulberry32(seed), level);
      assert.ok(card);
      for (const row of card.rows) if (row.picture.kind === "drawing") seen.add(row.picture.id);
    }
    for (const id of EVERYDAY) assert.ok(seen.has(id), `${id} never shows`);
    assert.ok(seen.size >= 100, `${seen.size} different drawings in ${SEEDS.length} cards`);
  });

  void test("the next card has another key", () => {
    const level = SIZE_ORDER_LEVELS[0];
    const first = generateSizeOrderCard(mulberry32(4), level);
    assert.ok(first);
    const second = generateSizeOrderCard(mulberry32(4), level, sizeOrderCardKey(first));
    assert.ok(second);
    assert.notEqual(sizeOrderCardKey(second), sizeOrderCardKey(first));
  });

  void test("the same seed draws the same card", () => {
    const level = SIZE_ORDER_LEVELS[2];
    assert.deepEqual(generateSizeOrderCard(mulberry32(9), level), generateSizeOrderCard(mulberry32(9), level));
  });
});
