// Provenance: math-crossword-on-screen (S-70, phase 1). The zoom of a game board (US-52): the 40 px threshold, the
// 48 px target, the board fitted with empty bands, the edges, two fingers and the snap back to the whole board.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  clampView,
  fitBoard,
  isZoomed,
  MAX_SCALE,
  panBy,
  WHOLE_BOARD,
  ZOOM_BELOW_PX,
  ZOOM_CELL_PX,
  zoomAround,
  zoomToCell,
  type ZoomFrame,
  type ZoomView,
} from "./board-zoom.ts";

const EPSILON = 1e-9;

/** Level 7 on a phone held upright: a 13 × 17 board in a 348 × 560 container, bands above and below. */
const BOX = { width: 348, height: 560 };
const COLS = 13;
const ROWS = 17;
const FRAME: ZoomFrame = { box: BOX, board: fitBoard(BOX, COLS / ROWS) };
const CELL = FRAME.board.width / COLS;

function center(row: number, col: number): { x: number; y: number } {
  return { x: FRAME.board.x + (col + 0.5) * CELL, y: FRAME.board.y + (row + 0.5) * CELL };
}

/** Where a container point at scale 1 is drawn. */
function drawn(view: ZoomView, point: { x: number; y: number }): { x: number; y: number } {
  return { x: point.x * view.scale + view.x, y: point.y * view.scale + view.y };
}

function near(actual: number, expected: number, message?: string): void {
  assert.ok(Math.abs(actual - expected) < 1e-6, `${message ?? ""} ${actual} ≠ ${expected}`);
}

/** The drawn board never leaves an empty edge when larger than the container, and is centered when smaller. */
function assertOnScreen(view: ZoomView, frame: ZoomFrame = FRAME): void {
  const { board, box } = frame;
  const left = board.x * view.scale + view.x;
  const top = board.y * view.scale + view.y;
  const width = board.width * view.scale;
  const height = board.height * view.scale;
  for (const [start, size, room] of [
    [left, width, box.width],
    [top, height, box.height],
  ]) {
    if (size <= room + EPSILON) {
      near(start, (room - size) / 2, "centered");
    } else {
      assert.ok(start <= EPSILON && start + size >= room - EPSILON, `edge ${start} ${size} ${room}`);
    }
  }
}

void describe("fitBoard", () => {
  void test("fits the board by the narrower side and centers it", () => {
    near(FRAME.board.width, 348);
    near(FRAME.board.height, (348 * ROWS) / COLS);
    near(FRAME.board.x, 0);
    near(FRAME.board.y, (560 - FRAME.board.height) / 2);
    const wide = fitBoard({ width: 700, height: 300 }, 1);
    assert.deepEqual(wide, { x: 200, y: 0, width: 300, height: 300 });
    assert.deepEqual(fitBoard({ width: 700, height: 300 }, 2), { x: 50, y: 0, width: 600, height: 300 });
    assert.deepEqual(fitBoard({ width: 300, height: 400 }, 0.5), { x: 50, y: 0, width: 200, height: 400 });
  });
});

void describe("zoomToCell", () => {
  void test("a cell of at least 40 px on screen leaves the view as it is", () => {
    assert.equal(ZOOM_BELOW_PX, 40);
    const big: ZoomFrame = { box: { width: 700, height: 900 }, board: fitBoard({ width: 700, height: 900 }, 7 / 9) };
    const bigCell = big.board.width / 7;
    assert.ok(bigCell >= 40);
    assert.equal(zoomToCell(WHOLE_BOARD, bigCell, { x: 350, y: 450 }, big), WHOLE_BOARD);
    assert.equal(zoomToCell(WHOLE_BOARD, 40, { x: 100, y: 100 }, FRAME), WHOLE_BOARD);
    const zoomed = zoomToCell(WHOLE_BOARD, CELL, center(8, 6), FRAME);
    assert.equal(zoomToCell(zoomed, CELL, center(2, 2), FRAME), zoomed);
  });

  void test("a smaller cell zooms to 48 px with the field in the middle of the container", () => {
    assert.equal(ZOOM_CELL_PX, 48);
    assert.ok(CELL < 40);
    const view = zoomToCell(WHOLE_BOARD, CELL, center(8, 6), FRAME);
    near(view.scale * CELL, 48);
    const middle = drawn(view, center(8, 6));
    near(middle.x, BOX.width / 2);
    near(middle.y, BOX.height / 2);
    assert.ok(isZoomed(view));
  });

  void test("a field at the corner stays as near the middle as the edges let", () => {
    const view = zoomToCell(WHOLE_BOARD, CELL, center(0, 0), FRAME);
    assertOnScreen(view);
    const corner = drawn(view, { x: FRAME.board.x, y: FRAME.board.y });
    near(corner.x, 0);
    near(corner.y, 0);
    const far = zoomToCell(WHOLE_BOARD, CELL, center(ROWS - 1, COLS - 1), FRAME);
    assertOnScreen(far);
    const end = drawn(far, { x: FRAME.board.x + FRAME.board.width, y: FRAME.board.y + FRAME.board.height });
    near(end.x, BOX.width);
    near(end.y, BOX.height);
  });

  void test(`the zoom stops at ${MAX_SCALE}×`, () => {
    assert.equal(MAX_SCALE, 3);
    const view = zoomToCell(WHOLE_BOARD, 10, center(8, 6), FRAME);
    assert.equal(view.scale, MAX_SCALE);
  });
});

void describe("clampView", () => {
  void test("a scale of about 1 or below is the whole board", () => {
    assert.equal(clampView({ scale: 1.005, x: 30, y: -20 }, FRAME), WHOLE_BOARD);
    assert.equal(clampView({ scale: 0.5, x: 0, y: 0 }, FRAME), WHOLE_BOARD);
    assert.equal(isZoomed(WHOLE_BOARD), false);
  });

  void test("in an axis where the zoomed board is smaller than the container it stays in the middle", () => {
    // ×1.1: the board is 382.8 px wide (more than 348) and 500.6 px high (less than 560).
    const view = clampView({ scale: 1.1, x: 0, y: 0 }, FRAME);
    assertOnScreen(view);
    near(FRAME.board.y * view.scale + view.y, (560 - FRAME.board.height * 1.1) / 2);
  });

  void test("a larger board never shows an empty edge", () => {
    for (const shift of [-5000, -200, 0, 200, 5000]) {
      assertOnScreen(clampView({ scale: 2, x: shift, y: shift }, FRAME));
    }
  });

  void test(`the scale is held within 1…${MAX_SCALE}`, () => {
    assert.equal(clampView({ scale: 9, x: 0, y: 0 }, FRAME).scale, MAX_SCALE);
  });
});

void describe("panBy", () => {
  void test("moves the zoomed board with the finger until an edge", () => {
    const view = zoomToCell(WHOLE_BOARD, CELL, center(8, 6), FRAME);
    const moved = panBy(view, 10, -15, FRAME);
    near(moved.x, view.x + 10);
    near(moved.y, view.y - 15);
    const stopped = panBy(view, 5000, 5000, FRAME);
    assertOnScreen(stopped);
    near(drawn(stopped, { x: FRAME.board.x, y: FRAME.board.y }).x, 0);
  });

  void test("the whole board does not move", () => {
    assert.equal(panBy(WHOLE_BOARD, 40, 40, FRAME), WHOLE_BOARD);
  });
});

void describe("zoomAround", () => {
  void test("keeps the board point under the fingers where it is", () => {
    const point = { x: 200, y: 300 };
    const view = zoomAround(WHOLE_BOARD, 1.6, point, FRAME);
    near(view.scale, 1.6);
    // The board point that was under `point` at scale 1 is still drawn there.
    const under = drawn(view, point);
    near(under.x, point.x);
    near(under.y, point.y);
    const again = zoomAround(view, 1.25, point, FRAME);
    near(again.scale, 2);
    const content = { x: (point.x - view.x) / view.scale, y: (point.y - view.y) / view.scale };
    near(drawn(again, content).x, point.x);
    near(drawn(again, content).y, point.y);
  });

  void test("zooming out past 1 returns to the whole board, past the top stops there", () => {
    const view = zoomAround(WHOLE_BOARD, 2, { x: 100, y: 100 }, FRAME);
    assert.equal(zoomAround(view, 0.3, { x: 100, y: 100 }, FRAME), WHOLE_BOARD);
    assert.equal(zoomAround(view, 10, { x: 100, y: 100 }, FRAME).scale, MAX_SCALE);
  });
});
