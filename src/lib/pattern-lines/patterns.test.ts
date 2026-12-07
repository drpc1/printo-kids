import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { PATTERNS, patternById } from "./patterns.ts";

void describe("PATTERNS", () => {
  void test("there is no bolt and no pyramid, and ids are unique", () => {
    const ids: string[] = PATTERNS.map((pattern) => pattern.id);
    assert.ok(!ids.includes("bolt"));
    assert.ok(!ids.includes("pyramid"));
    assert.equal(new Set(ids).size, ids.length);
  });

  for (const pattern of PATTERNS) {
    void test(`${pattern.id}: a unit of at least two points inside x 0..1, from x 0 to x 1`, () => {
      const unit = pattern.unit();
      assert.ok(unit.length >= 2);
      assert.equal(unit[0].x, 0);
      assert.ok(Math.abs(unit[unit.length - 1].x - 1) < 1e-9, `ends at ${unit[unit.length - 1].x}`);
      for (const point of unit) {
        assert.ok(point.x >= -1e-9 && point.x <= 1 + 1e-9, `x ${point.x}`);
      }
    });

    void test(`${pattern.id}: a fixed count is at least 1`, () => {
      if (pattern.count !== undefined) {
        assert.ok(pattern.count >= 1);
      }
    });
  }

  void test("houses come five to a row", () => {
    assert.equal(patternById("house").count, 5);
  });

  void test("sticks: a slanted stroke up, a nearly vertical stroke down and a hook back to the start height", () => {
    const unit = patternById("sticks").unit();
    assert.equal(unit[0].y, unit[unit.length - 1].y);
    const top = unit.reduce((best, p) => (p.y > best.y ? p : best));
    assert.equal(top.y, 1);
    assert.ok(top.x < 0.5);
    assert.ok(Math.min(...unit.map((p) => p.y)) >= 0);
  });

  void test("fin: a straight slant up, then a smooth arc down, from y 0 to y 0 inside 0..1", () => {
    const unit = patternById("fin").unit();
    assert.equal(unit[0].x, 0);
    assert.equal(unit[0].y, 0);
    assert.ok(Math.abs(unit[unit.length - 1].y) < 1e-9);
    assert.ok(unit.every((p) => p.y >= -1e-9 && p.y <= 1 + 1e-9));
    const top = unit.reduce((best, p) => (p.y > best.y ? p : best));
    assert.ok(Math.abs(top.y - 1) < 1e-9);
    const topIndex = unit.indexOf(top);
    // The way up is one straight segment: the unit goes from the start straight to the peak.
    assert.equal(topIndex, 1);
    // The way down is monotone and has many points (an arc, not a slant).
    assert.ok(unit.length - topIndex > 10);
    for (let i = topIndex + 1; i < unit.length; i += 1) {
      assert.ok(unit[i].y <= unit[i - 1].y + 1e-9, `falls at ${i}`);
    }
  });

  void test("bell: a single smooth peak, rising then falling, from y 0 to y 0 inside 0..1", () => {
    const unit = patternById("bell").unit();
    assert.equal(unit[0].y, 0);
    assert.ok(Math.abs(unit[unit.length - 1].y) < 1e-9);
    assert.ok(unit.every((p) => p.y >= -1e-9 && p.y <= 1 + 1e-9));
    const maxY = Math.max(...unit.map((p) => p.y));
    assert.ok(Math.abs(maxY - 1) < 1e-9);
    const topIndex = unit.findIndex((p) => p.y === maxY);
    assert.ok(Math.abs(unit[topIndex].x - 0.5) < 1e-9);
    for (let i = 1; i <= topIndex; i += 1) {
      assert.ok(unit[i].y >= unit[i - 1].y - 1e-9, `rises at ${i}`);
    }
    for (let i = topIndex + 1; i < unit.length; i += 1) {
      assert.ok(unit[i].y <= unit[i - 1].y + 1e-9, `falls at ${i}`);
    }
    // Narrower than a half sine (which would be 0.71 a quarter of the way in): flat feet, a narrow top.
    const quarter = unit.reduce((best, p) => (Math.abs(p.x - 0.25) < Math.abs(best.x - 0.25) ? p : best));
    assert.ok(quarter.y < 0.6, `y at a quarter ${quarter.y}`);
  });

  void test("an unknown pattern throws", () => {
    assert.throws(() => patternById("bolt"));
  });
});
