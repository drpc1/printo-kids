// Provenance: gh603-shadows-eraser-line-hit (phase 1). Which line a tap lands on, so the eraser of the on-screen "Cienie"
// game takes a line off wherever it is touched (PRD US-48).
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { nearestLinkedFrom, type LineHitGeometry } from "./line-hit.ts";

/** Dots at x 0 and 100, rows 10 apart from y 5, a tap counts within 8 of a line. */
const GEOMETRY: LineHitGeometry = { fromX: 0, toX: 100, rowCenter: (row) => row * 10 + 5, radius: 8 };

void describe("nearestLinkedFrom", () => {
  void test("a tap on the middle of a line finds its picture", () => {
    // Picture 0 (y 5) to shadow row 2 (y 25): the middle is (50, 15).
    assert.equal(nearestLinkedFrom([2, null, null], { x: 50, y: 15 }, GEOMETRY), 0);
  });

  void test("a tap within the radius finds the line, a tap further off does not", () => {
    // A flat line at y 5 from picture 0 to shadow row 0.
    assert.equal(nearestLinkedFrom([0], { x: 50, y: 5 + 7 }, GEOMETRY), 0);
    assert.equal(nearestLinkedFrom([0], { x: 50, y: 5 + 9 }, GEOMETRY), null);
  });

  void test("a card without lines finds nothing", () => {
    assert.equal(nearestLinkedFrom([null, null, null], { x: 50, y: 15 }, GEOMETRY), null);
    assert.equal(nearestLinkedFrom([], { x: 50, y: 15 }, GEOMETRY), null);
  });

  void test("at a crossing the line the tap is nearer to wins", () => {
    // Picture 0 → shadow row 1 (y 5 → 15) and picture 1 → shadow row 0 (y 15 → 5) cross at (50, 10).
    const links = [1, 0];
    assert.equal(nearestLinkedFrom(links, { x: 40, y: 9 }, GEOMETRY), 0); // above the crossing on the left: picture 0's line
    assert.equal(nearestLinkedFrom(links, { x: 40, y: 11 }, GEOMETRY), 1); // below it on the left: picture 1's line
  });

  void test("the nearer of two lines wins even when it comes later", () => {
    // Picture 0 is flat at y 5, picture 1 is flat at y 15; a tap at y 12 is 3 from picture 1's line and 7 from picture 0's.
    assert.equal(nearestLinkedFrom([0, 1], { x: 50, y: 12 }, GEOMETRY), 1);
  });

  void test("a tie goes to the lower picture", () => {
    // Flat lines at y 5 and y 15; y 10 is 5 from each.
    assert.equal(nearestLinkedFrom([0, 1], { x: 50, y: 10 }, GEOMETRY), 0);
  });

  void test("past an end the distance is measured to that end, not along the extended line", () => {
    // A line from (0, 5) to (100, 25) (picture 0, shadow row 2). A tap at (-20, -4) is about 22 from its end (0, 5).
    assert.equal(nearestLinkedFrom([2], { x: -20, y: -4 }, GEOMETRY), null);
    // Just past the picture end, within the radius of the end dot.
    assert.equal(nearestLinkedFrom([2], { x: -5, y: 5 }, GEOMETRY), 0);
  });

  void test("a tap exactly at the radius still finds the line", () => {
    assert.equal(nearestLinkedFrom([0], { x: 50, y: 5 + 8 }, GEOMETRY), 0);
  });

  void test("a steep line whose picture column is not at x 0 is found along its whole length", () => {
    // Columns at x 20 and 120: picture 0 (20, 5) to shadow row 9 (120, 95); (70, 50) is its middle.
    const shifted: LineHitGeometry = { fromX: 20, toX: 120, rowCenter: (row) => row * 10 + 5, radius: 8 };
    assert.equal(nearestLinkedFrom([9], { x: 70, y: 50 }, shifted), 0);
    assert.equal(nearestLinkedFrom([9], { x: 45, y: 27.5 }, shifted), 0);
    assert.equal(nearestLinkedFrom([9], { x: 70, y: 70 }, shifted), null);
  });

  void test("a line of zero length is found by a tap near its dot", () => {
    const flat: LineHitGeometry = { fromX: 50, toX: 50, rowCenter: (row) => row * 10 + 5, radius: 8 };
    assert.equal(nearestLinkedFrom([0], { x: 50, y: 5 + 3 }, flat), 0);
    assert.equal(nearestLinkedFrom([0], { x: 50, y: 5 + 9 }, flat), null);
  });
});
