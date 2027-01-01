// The measures of "Brakujący element" on small made-up pictures: what counts as another piece, as a fitting edge and as
// a mirror image. The real drawings are measured in pieces.test.ts.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  cellsOf,
  differsFromMirror,
  edgeMismatches,
  edgeMisfit,
  grayOf,
  inkShare,
  isInked,
  mirrorDifference,
  PICTURE_PIXELS,
  pieceDifference,
  piecesDiffer,
  scaleSquare,
  type Cell,
  type Mode,
  type PicturePixels,
} from "./measure.ts";

const N = PICTURE_PIXELS;
type Color = readonly [number, number, number];
const WHITE: Color = [255, 255, 255];
const BLACK: Color = [0, 0, 0];

/** A 96×96 picture from a function of the pixel. */
function picture(colorAt: (x: number, y: number) => Color): PicturePixels {
  const color = new Uint8Array(N * N * 3);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) color.set(colorAt(x, y), (y * N + x) * 3);
  return { color, gray: grayOf(color) };
}

const cell = (col: number, row: number): Cell => ({ col, row });
const MODES: readonly Mode[] = ["color", "gray"];

void describe("scaling a PNG square", () => {
  void test("averages the source pixels by the area they cover, on a white page", () => {
    // 3×3 opaque gray pixels down to 2×2: a result pixel is 1.5×1.5, so the weights are 1, 0.5, 0.5 and 0.25 of 2.25.
    const values = [0, 90, 180, 30, 60, 90, 255, 0, 120];
    const rgba = Uint8Array.from(values.flatMap((v) => [v, v, v, 255]));
    const out = scaleSquare(rgba, 3, { left: 0, top: 0, side: 3 }, 2);
    // (0 + 45 + 15 + 15) / 2.25 = 33.3; (45 + 180 + 15 + 45) / 2.25 = 126.7;
    // (15 + 15 + 255 + 0) / 2.25 = 126.7; (15 + 45 + 0 + 120) / 2.25 = 80
    assert.deepEqual(
      [0, 3, 6, 9].map((i) => out[i]),
      [33, 127, 127, 80],
    );
  });

  void test("a transparent pixel and a pixel outside the PNG are white, a half transparent one is mixed with white", () => {
    const rgba = Uint8Array.from([0, 0, 0, 0, 0, 0, 0, 255, 100, 100, 100, 51, 10, 20, 30, 255]);
    const out = scaleSquare(rgba, 2, { left: 0, top: 0, side: 2 }, 2);
    // 51/255 = 0.2, so 100 becomes 0.2·100 + 0.8·255 = 224.
    assert.deepEqual([...out], [255, 255, 255, 0, 0, 0, 224, 224, 224, 10, 20, 30]);
    const shifted = scaleSquare(rgba, 2, { left: 1, top: 1, side: 2 }, 2);
    assert.deepEqual([...shifted], [10, 20, 30, 255, 255, 255, 255, 255, 255, 255, 255, 255]);
  });

  void test("gray is the brightness of the color", () => {
    assert.deepEqual(
      [...grayOf(Uint8Array.from([255, 0, 0, 0, 255, 0, 0, 0, 255]))],
      [76, 76, 76, 150, 150, 150, 29, 29, 29],
    );
  });
});

void describe("measures of a piece", () => {
  void test("ink is the share of the field that is not almost white, with the limit at a quarter", () => {
    const quarter = picture((x, y) => (x < 16 && y < 16 ? BLACK : WHITE));
    assert.equal(inkShare(quarter, 3, cell(0, 0)), 0.25);
    assert.equal(inkShare(quarter, 3, cell(1, 1)), 0);
    assert.ok(isInked(quarter, 3, cell(0, 0)));
    const less = picture((x, y) => (x < 16 && y < 15 ? BLACK : WHITE));
    assert.ok(!isInked(less, 3, cell(0, 0)));
    const faint = picture(() => [240, 240, 240]);
    assert.equal(inkShare(faint, 3, cell(0, 0)), 0);
  });

  void test("a piece does not differ from itself, and black differs from white completely", () => {
    const halves = picture((x) => (x < 32 ? BLACK : WHITE));
    for (const mode of MODES) {
      assert.equal(pieceDifference(halves, 3, cell(0, 0), cell(0, 1), mode), 0);
      assert.equal(pieceDifference(halves, 3, cell(0, 0), cell(1, 0), mode), 1);
    }
    assert.ok(!piecesDiffer(halves, 3, cell(0, 0), cell(0, 1)));
    assert.ok(piecesDiffer(halves, 3, cell(0, 0), cell(1, 0)));
  });

  void test("a piece that differs only in hue passes in color and fails in gray", () => {
    // Both are about 117 in gray.
    const hues = picture((x) => (x < 32 ? [255, 70, 0] : [0, 152, 246]));
    assert.ok(pieceDifference(hues, 3, cell(0, 0), cell(1, 0), "color") > 0.5);
    assert.ok(pieceDifference(hues, 3, cell(0, 0), cell(1, 0), "gray") < 0.02);
    assert.ok(!piecesDiffer(hues, 3, cell(0, 0), cell(1, 0)));
  });

  void test("the mirror image of a piece is refused, though the two differ", () => {
    // A crown or a hat: the left and the right third mirror each other.
    const symmetric = picture((x) => (x < 12 || x >= N - 12 ? BLACK : WHITE));
    assert.ok(piecesDiffer(symmetric, 3, cell(0, 0), cell(2, 0)));
    assert.equal(mirrorDifference(symmetric, 3, cell(0, 0), cell(2, 0), "color"), 0);
    assert.ok(!differsFromMirror(symmetric, 3, cell(0, 0), cell(2, 0)));
    const plain = picture((x) => (x < 12 ? BLACK : WHITE));
    assert.ok(differsFromMirror(plain, 3, cell(0, 0), cell(2, 0)));
  });
});

void describe("the edge of a piece in a hole", () => {
  void test("a piece that continues the picture fits, a white one in a black picture does not", () => {
    const black = picture(() => BLACK);
    const island = picture((x, y) => (x >= 64 && y >= 64 ? WHITE : BLACK));
    for (const mode of MODES) {
      assert.equal(edgeMisfit(black, 3, cell(1, 1), cell(0, 0), mode, 3), 0);
      assert.equal(edgeMisfit(island, 3, cell(1, 1), cell(2, 2), mode, 3), 1);
    }
    assert.ok(!edgeMismatches(black, 3, cell(1, 1), cell(0, 0)));
    assert.ok(edgeMismatches(island, 3, cell(1, 1), cell(2, 2)));
  });

  void test("only the sides that touch the picture count: two in a corner, three on a side, four in the middle", () => {
    // The piece is black only along its top row, so each side that looks at white adds its share of the mismatch.
    const grid = 3;
    const t = N / grid;
    const topLine = picture((x, y) => (x < t && y === 0 ? BLACK : WHITE));
    const piece = cell(0, 0);
    // The corner hole at the bottom right looks up and left: the whole top side and one pixel of the left side.
    const corner = edgeMisfit(topLine, grid, cell(2, 2), piece, "color", 0);
    assert.ok(Math.abs(corner - (t + 1) / (2 * t)) < 1e-9);
    // On the bottom side it looks up, left and right; in the middle also down.
    const side = edgeMisfit(topLine, grid, cell(1, 2), piece, "color", 0);
    assert.ok(Math.abs(side - (t + 2) / (3 * t)) < 1e-9);
    const middle = edgeMisfit(topLine, grid, cell(1, 1), piece, "color", 0);
    assert.ok(Math.abs(middle - (t + 2) / (4 * t)) < 1e-9);
  });

  void test("a hole on the edge of the picture ignores the side of the page", () => {
    // The top row of the picture is white and nothing is above it: a piece with a black top row still fits there.
    const t = N / 3;
    const capped = picture((x, y) => (x >= 2 * t && y === 2 * t ? BLACK : WHITE));
    // Hole (1, 0) looks left, right and down, so only the two ends of the black row count.
    assert.ok(edgeMisfit(capped, 3, cell(1, 0), cell(2, 2), "color", 0) < 0.03);
  });

  void test("a line moved by 2% of the side is not a mismatch at the 3% tolerance, and it is one at 0", () => {
    // A thick horizontal band crosses the middle field; the field to compare has the same band 2 px lower.
    const t = N / 3;
    const band = (y: number, from: number) => y >= from && y < from + 12;
    const moved = picture((x, y) => {
      if (y >= t && y < 2 * t) return band(y - t, 10) ? BLACK : WHITE;
      return x < t && y < t && band(y, 12) ? BLACK : WHITE;
    });
    assert.equal(edgeMisfit(moved, 3, cell(1, 1), cell(0, 0), "color", 3), 0);
    assert.ok(edgeMisfit(moved, 3, cell(1, 1), cell(0, 0), "color", 0) > 0.03);
    assert.ok(!edgeMismatches(moved, 3, cell(1, 1), cell(0, 0)));
  });

  void test("where the outline runs along the cut, a wrong piece must be worse than the right one", () => {
    // The top of the middle field is black right below a white field: the right piece itself does not "fit" its top.
    const t = N / 3;
    const along = picture((x, y) => {
      if (x >= t && x < 2 * t && y >= t && y < 2 * t) return BLACK;
      // The same black square, so its edge is exactly as bad as that of the right piece.
      if (x < t && y < t) return BLACK;
      return WHITE;
    });
    const right = edgeMisfit(along, 3, cell(1, 1), cell(1, 1), "color", 1);
    const wrong = edgeMisfit(along, 3, cell(1, 1), cell(0, 0), "color", 1);
    assert.equal(right, 1);
    assert.equal(wrong, 1);
    assert.ok(edgeMisfit(along, 3, cell(1, 1), cell(0, 0), "color", 3) >= 0.09);
    assert.ok(!edgeMismatches(along, 3, cell(1, 1), cell(0, 0)));
  });

  void test("an edge that differs only in hue fits in gray, so the piece is not a wrong one", () => {
    const hues = picture((x, y) => (x < 32 && y < 32 ? [0, 152, 246] : [255, 70, 0]));
    assert.ok(edgeMisfit(hues, 3, cell(1, 1), cell(0, 0), "color", 3) > 0.5);
    assert.ok(!edgeMismatches(hues, 3, cell(1, 1), cell(0, 0)));
  });
});

void test("the fields of a grid go row by row", () => {
  assert.deepEqual(cellsOf(3).slice(0, 4), [cell(0, 0), cell(1, 0), cell(2, 0), cell(0, 1)]);
  assert.equal(cellsOf(4).length, 16);
});
