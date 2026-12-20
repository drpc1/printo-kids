// Provenance: gh657-kodowanie-wykonaj-droga (phase 1). The geometry shared by the games that lead a path over a grid:
// the tap with slack and the cells a leading finger crosses.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { cellsAlong, gridTapTarget, TAP_SLACK } from "./grid-path.ts";

// A 5×5 grid, cell = row * 5 + col.
const COLS = 5;
const ROWS = 5;

void describe("the tap with slack", () => {
  // The path 1 → 6 ends on cell 6 (centre 1.5, 1.5); the free cells next to it, in the order up, down, left, right.
  const path = [1, 6];
  const free = [5, 7, 11];
  const target = (col: number, row: number, onPath = path, nextFree = free) =>
    gridTapTarget({ col, row }, COLS, ROWS, onPath, nextFree);

  void test("the slack is 1.5 cells", () => {
    assert.equal(TAP_SLACK, 1.5);
  });

  void test("a point on the path or on a free cell is that cell", () => {
    assert.equal(target(2.9, 1.1), 7);
    assert.equal(target(1.5, 0.5), 1);
  });

  void test("a point near the end reaches the nearest free cell, up to the slack", () => {
    assert.equal(target(2.3, 2.1), 7);
    assert.equal(target(2.1, 2.3), 11);
    const at = (distance: number) =>
      target(1.5 + distance * Math.cos(Math.PI / 6), 1.5 + distance * Math.sin(Math.PI / 6));
    assert.equal(at(1.4), 7);
    assert.equal(at(1.6), 12, "past the slack it is the cell under the point");
  });

  void test("a tie goes to the first free cell", () => {
    assert.equal(target(2, 2, path, [11, 7]), 11, "the order of `free` decides, not the geometry");
    assert.equal(target(2, 2, path, [7, 11]), 7);
  });

  void test("with no free cell there is no slack; off the board there is no cell", () => {
    assert.equal(target(2.3, 2.1, path, []), 12);
    assert.equal(target(-2, -2), null);
    assert.equal(
      gridTapTarget({ col: -0.2, row: 0.9 }, COLS, ROWS, [0], [1, 5]),
      5,
      "the slack works from just off the edge",
    );
  });
});

void describe("the cells a leading finger crosses", () => {
  const along = (from: [number, number], to: [number, number]) =>
    cellsAlong({ col: from[0], row: from[1] }, { col: to[0], row: to[1] }, COLS, ROWS);

  void test("a finger that stays in its cell crosses only that cell", () => {
    assert.deepEqual(along([0.3, 0.6], [0.8, 0.2]), [0]);
  });

  void test("a jump along a row or column crosses every cell between, either way", () => {
    assert.deepEqual(along([0.5, 0.5], [3.5, 0.5]), [0, 1, 2, 3]);
    assert.deepEqual(along([1.5, 3.9], [1.5, 0.1]), [16, 11, 6, 1]);
  });

  void test("a cut corner crosses the cells the line meets; exactly through the corner the column changes first", () => {
    assert.deepEqual(along([0.2, 0.5], [1.5, 1.2]), [0, 1, 6]);
    assert.deepEqual(along([0.5, 0.2], [1.2, 1.5]), [0, 5, 6]);
    assert.deepEqual(along([0.5, 0.5], [1.5, 1.5]), [0, 1, 6]);
  });

  void test("cells off the board are left out", () => {
    assert.deepEqual(along([3.5, 0.5], [6.5, 0.5]), [3, 4]);
    assert.deepEqual(along([2.5, 3.5], [2.5, 6.5]), [17, 22]);
  });
});
