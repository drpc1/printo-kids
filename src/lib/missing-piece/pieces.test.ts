// The table of pieces against the PNG files, and what the card reads from it. Decoding the drawings takes seconds, so
// this file stands alone and has no time budget.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { decodeDrawing, inkOutsideSquare, picturePixels } from "../../../scripts/missing-piece-pixels.mjs";
import { cellsOf } from "./measure.ts";
import { PIECE_TABLE } from "./pieces.data.ts";
import { differs, differsMirrored, edgeMismatches, isFull, isStruckOut, isWrongFor } from "./pieces.ts";
import { MISSING_PIECE_PICTURES } from "./pictures.ts";
import { encodePicture } from "./table.ts";

const HOW_TO_FIX = "The table is out of date: run `npm run missing-piece:table` and look at the changed pictures";

void describe("the table of pieces", () => {
  void test("has exactly the pictures of the card", () => {
    assert.deepEqual(Object.keys(PIECE_TABLE).sort(), [...MISSING_PIECE_PICTURES].sort(), HOW_TO_FIX);
  });

  void test("equals the measures counted again from the PNG files, and no drawing reaches past its square", async () => {
    const stale: string[] = [];
    const cut: string[] = [];
    for (const id of MISSING_PIECE_PICTURES) {
      const rgba = await decodeDrawing(id);
      if (encodePicture(picturePixels(id, rgba)) !== PIECE_TABLE[id]) stale.push(id);
      if (inkOutsideSquare(id, rgba) > 0) cut.push(id);
    }
    assert.deepEqual(stale, [], HOW_TO_FIX);
    assert.deepEqual(cut, [], "give these drawings a wider margin in pictures.ts");
  });
});

void describe("what the card asks about a piece", () => {
  const cell = (col: number, row: number) => ({ col, row });

  void test("the head of the cat is full and the piece from its feet is a wrong one", () => {
    assert.ok(isFull("koty-1", 3, cell(2, 0)));
    const wrong = cellsOf(3).filter((piece) => isWrongFor("koty-1", 3, cell(2, 0), piece));
    assert.ok(wrong.length >= 3);
    for (const piece of wrong) {
      assert.ok(isFull("koty-1", 3, piece));
      assert.ok(differs("koty-1", 3, cell(2, 0), piece));
      assert.ok(differsMirrored("koty-1", 3, cell(2, 0), piece));
      assert.ok(edgeMismatches("koty-1", 3, cell(2, 0), piece));
    }
  });

  void test("the right piece is never a wrong one", () => {
    for (const grid of [3, 4] as const)
      for (const hole of cellsOf(grid)) assert.equal(isWrongFor("koty-1", grid, hole, hole), false);
  });

  void test("the other wheel of the tractor is struck out on the 3×3 grid, though the measures let it pass", () => {
    const [bigWheel, smallWheel] = [cell(0, 2), cell(2, 2)];
    assert.ok(edgeMismatches("traktor-2", 3, bigWheel, smallWheel));
    assert.ok(isStruckOut("traktor-2", 3, bigWheel, smallWheel));
    assert.equal(isWrongFor("traktor-2", 3, bigWheel, smallWheel), false);
    assert.equal(isStruckOut("traktor-2", 4, bigWheel, smallWheel), false);
    assert.equal(isStruckOut("traktor-2", 3, smallWheel, bigWheel), false);
  });

  void test("an unknown or skipped picture gets no for every question", () => {
    for (const id of ["no-such-picture", "safari-5", "constructor"]) {
      assert.equal(isFull(id, 3, cell(1, 1)), false);
      assert.equal(differs(id, 3, cell(1, 1), cell(0, 0)), false);
      assert.equal(differsMirrored(id, 3, cell(1, 1), cell(0, 0)), false);
      assert.equal(edgeMismatches(id, 3, cell(1, 1), cell(0, 0)), false);
      assert.equal(isWrongFor(id, 3, cell(1, 1), cell(0, 0)), false);
    }
  });
});
