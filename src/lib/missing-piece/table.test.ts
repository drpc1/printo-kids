// The bits of one picture in the table of pieces: what goes in comes out, for every question, grid and pair.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  cellsOf,
  differsFromMirror,
  edgeMismatches,
  grayOf,
  isInked,
  PICTURE_PIXELS,
  piecesDiffer,
  sameCell,
  type Grid,
  type PicturePixels,
} from "./measure.ts";
import { answerAbout, encodePicture, type PieceQuestion } from "./table.ts";

/** Blocks of pseudo-random shades with a white corner, so that every question gets both answers. */
function blocks(): PicturePixels {
  const n = PICTURE_PIXELS;
  const color = new Uint8Array(n * n * 3).map((_, i) => {
    const pixel = Math.floor(i / 3);
    const [x, y] = [pixel % n, Math.floor(pixel / n)];
    if (x < n / 3 && y < n / 3) return 255;
    const block = Math.floor(x / 8) + 12 * Math.floor(y / 8);
    return (block * block * 37) % 5 < 3 ? 255 : (block * 53) % 200;
  });
  return { color, gray: grayOf(color) };
}

void describe("the table of pieces", () => {
  const picture = blocks();
  const encoded = encodePicture(picture);

  void test("gives back the answer of every measure", () => {
    const seen = new Map<PieceQuestion, Set<boolean>>();
    const check = (question: PieceQuestion, grid: Grid, answer: boolean, expected: boolean, where: string) => {
      assert.equal(answer, expected, `${question} ${grid} ${where}`);
      seen.set(question, (seen.get(question) ?? new Set()).add(expected));
    };
    for (const grid of [3, 4] as const) {
      for (const a of cellsOf(grid)) {
        check("inked", grid, answerAbout(encoded, "inked", grid, a, a), isInked(picture, grid, a), `${a.col},${a.row}`);
        for (const b of cellsOf(grid)) {
          if (sameCell(a, b)) continue;
          const where = `${a.col},${a.row} ${b.col},${b.row}`;
          const ask = (question: PieceQuestion) => answerAbout(encoded, question, grid, a, b);
          check("differ", grid, ask("differ"), piecesDiffer(picture, grid, a, b), where);
          check("mirror", grid, ask("mirror"), differsFromMirror(picture, grid, a, b), where);
          check("edge", grid, ask("edge"), edgeMismatches(picture, grid, a, b), where);
        }
      }
    }
    for (const [question, answers] of seen) assert.equal(answers.size, 2, `${question} got one answer only`);
  });

  void test("says no about a pair of one piece and about a field outside the grid", () => {
    const [first] = cellsOf(3);
    for (const question of ["differ", "mirror", "edge"] as const) {
      assert.equal(answerAbout(encoded, question, 3, first, first), false);
      for (const outside of [
        { col: 3, row: 0 },
        { col: 0, row: 3 },
        { col: -1, row: 1 },
        { col: 0.5, row: 0 },
      ]) {
        assert.equal(answerAbout(encoded, question, 3, first, outside), false);
        assert.equal(answerAbout(encoded, question, 3, outside, first), false);
      }
    }
    assert.equal(answerAbout(encoded, "inked", 3, { col: 3, row: 0 }, { col: 3, row: 0 }), false);
  });
});
