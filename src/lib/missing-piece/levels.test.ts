import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { MISSING_PIECE_LEVELS, missingPieceLevelById, type MissingPieceLevelId } from "./levels.ts";

void describe("levels of the missing piece card", () => {
  void test("three puzzles each; first a named part, then any field, then a smaller field (PRD US-61)", () => {
    assert.deepEqual(
      MISSING_PIECE_LEVELS.map(({ id, puzzleCount, grid, holes }) => [id, puzzleCount, grid, holes]),
      [
        ["latwy", 3, 3, "czesci"],
        ["sredni", 3, 3, "dowolne"],
        ["trudny", 3, 4, "dowolne"],
      ],
    );
  });

  void test("an unknown level throws", () => {
    assert.throws(() => missingPieceLevelById("pozy" as MissingPieceLevelId), /Unknown missing piece level pozy/);
  });
});
