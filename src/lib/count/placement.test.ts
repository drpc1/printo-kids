import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { cpuClock } from "../cpu-clock.ts";
import { COUNT_LEVELS, countLevelById } from "./levels.ts";
import { keepsGap, placeSpots } from "./placement.ts";
import { seeded } from "./test-random.ts";

/** The hardest case of every level: square pictures and the largest different numbers. */
function mostPictures(level: (typeof COUNT_LEVELS)[number]): number {
  if (!level.mixed) return level.max;
  return Array.from({ length: level.kinds }, (_, index) => level.max - index).reduce((sum, count) => sum + count);
}

void describe("placeSpots", () => {
  void test("square pictures in the largest numbers stay in the field and keep the gap", () => {
    for (const level of COUNT_LEVELS) {
      const size = { width: level.pictureMm, height: level.pictureMm };
      const sizes = Array.from({ length: mostPictures(level) }, () => size);
      for (let seed = 1; seed <= 50; seed += 1) {
        const boxes = placeSpots(seeded(seed), sizes, level.field, level.gapMm).map((spot) => ({ ...spot, ...size }));
        assert.equal(boxes.length, sizes.length);
        for (const [index, box] of boxes.entries()) {
          assert.ok(box.x >= 0 && box.y >= 0, `${level.id} seed ${seed}`);
          assert.ok(box.x + box.width <= level.field.width + 1e-9, `${level.id} seed ${seed}`);
          assert.ok(box.y + box.height <= level.field.height + 1e-9, `${level.id} seed ${seed}`);
          for (const other of boxes.slice(index + 1)) {
            assert.ok(keepsGap(box, other, level.gapMm), `${level.id} seed ${seed}`);
          }
        }
      }
    }
  });

  void test("the pictures leave the grid they start on", () => {
    const level = countLevelById("poziom4");
    const size = { width: level.pictureMm, height: level.pictureMm };
    const spots = placeSpots(seeded(3), Array(57).fill(size), level.field, level.gapMm);
    // A grid has ten different columns; after the moves almost every picture stands at its own x.
    assert.ok(new Set(spots.map((spot) => spot.x.toFixed(1))).size > 40);
  });

  void test("more pictures than cells is a mistake of the level table", () => {
    assert.throws(() => placeSpots(seeded(1), Array(9).fill({ width: 21, height: 21 }), { width: 98, height: 52 }, 4));
  });

  void test("the fullest card is placed far inside the 5 s budget", () => {
    const level = countLevelById("poziom4");
    const sizes = Array(57).fill({ width: level.pictureMm, height: level.pictureMm });
    const start = cpuClock();
    for (let seed = 1; seed <= 20; seed += 1) placeSpots(seeded(seed), sizes, level.field, level.gapMm);
    assert.ok((cpuClock() - start) / 20 < 250);
  });
});
