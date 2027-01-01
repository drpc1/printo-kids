// The A4 layout of "Brakujący element": a piece is exactly as big as the hole, nothing overlaps or crosses the margin.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { seeded } from "../count/test-random.ts";
import type { MissingPieceCard } from "./card.ts";
import { generateMissingPieceCard } from "./generate.ts";
import { layoutMissingPieceSheet, type SquareField } from "./layout.ts";
import { MISSING_PIECE_LEVELS, missingPieceLevelById, type MissingPieceLevelId } from "./levels.ts";
import { MISSING_PIECE_SHEET } from "./sheet.ts";

/** The speech band, and a plain one-line instruction, which leaves the rows taller. */
const INSTRUCTIONS = [MISSING_PIECE_SHEET.bandHeight, 8];

function cardOf(level: MissingPieceLevelId, seed = 1): MissingPieceCard {
  const card = generateMissingPieceCard(seeded(seed), missingPieceLevelById(level));
  assert.ok(card);
  return card;
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const apart = (a: SquareField, b: SquareField) =>
  a.x + a.size < b.x || b.x + b.size < a.x || a.y + a.size < b.y || b.y + b.size < a.y;

void describe("missing piece layout", () => {
  void test("the picture is 7 cm and a piece is exactly as big as the hole: 2.3 cm and 1.75 cm", () => {
    for (const [level, size] of [
      ["latwy", 70 / 3],
      ["sredni", 70 / 3],
      ["trudny", 17.5],
    ] as const) {
      for (const { picture, hole, pieces } of layoutMissingPieceSheet(cardOf(level), 26).puzzles) {
        assert.equal(picture.size, 70);
        assert.ok(near(hole.size, size));
        assert.equal(pieces.length, 4);
        assert.ok(pieces.every((piece) => piece.size === hole.size));
      }
    }
  });

  void test("the hole covers the field of the grid that is missing", () => {
    for (const level of MISSING_PIECE_LEVELS) {
      const card = cardOf(level.id, 7);
      layoutMissingPieceSheet(card, 26).puzzles.forEach(({ picture, hole }, index) => {
        const { col, row } = card.puzzles[index].hole;
        assert.ok(near(hole.x, picture.x + (col * 70) / level.grid));
        assert.ok(near(hole.y, picture.y + (row * 70) / level.grid));
      });
    }
  });

  void test("nothing crosses the 10 mm margin, touches the instruction or overlaps", () => {
    for (const level of MISSING_PIECE_LEVELS) {
      for (const box of INSTRUCTIONS) {
        const layout = layoutMissingPieceSheet(cardOf(level.id), box);
        const fields = layout.puzzles.flatMap(({ picture, pieces }) => [picture, ...pieces]);
        assert.equal(fields.length, 15);
        for (const [i, a] of fields.entries()) {
          assert.ok(a.x >= 10 && a.x + a.size <= 200, level.id);
          assert.ok(a.y >= layout.band.y + layout.band.height && a.y + a.size <= 287, level.id);
          for (const b of fields.slice(i + 1)) assert.ok(apart(a, b), level.id);
        }
        // A divider runs between two puzzles and through neither.
        assert.equal(layout.dividers.length, 2);
        for (const y of layout.dividers) assert.ok(fields.every((a) => a.y + a.size < y || a.y > y));
      }
    }
  });

  void test("the pieces stand in reading order with room to circle one", () => {
    for (const level of MISSING_PIECE_LEVELS) {
      for (const { pieces } of layoutMissingPieceSheet(cardOf(level.id), 26).puzzles) {
        const [a, b, c, d] = pieces;
        assert.ok(near(a.y, b.y) && near(c.y, d.y) && near(a.x, c.x) && near(b.x, d.x));
        assert.ok(b.x - a.x - a.size >= 10 && c.y - a.y - a.size >= 10);
      }
    }
  });

  void test("throws when the instruction leaves too little room or a puzzle does not fit", () => {
    const card = cardOf("latwy");
    assert.throws(() => layoutMissingPieceSheet(card, 70), /do not fit/);
    assert.throws(
      () => layoutMissingPieceSheet({ ...card, puzzles: [...card.puzzles, card.puzzles[0]] }, 26),
      /do not fit/,
    );
    // A wrong height of the instruction must not push the first picture over the top margin.
    assert.throws(() => layoutMissingPieceSheet(card, -30), /do not fit/);
    const [first, ...rest] = card.puzzles;
    const outside = { ...first, hole: { col: 3, row: 0 } };
    assert.throws(() => layoutMissingPieceSheet({ ...card, puzzles: [outside, ...rest] }, 26), /outside its picture/);
  });
});
