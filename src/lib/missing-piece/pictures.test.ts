// The data of "Brakujący element": which drawings may appear, which holes a child can name, and the picture square.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { CARD_FAMILIES, familyOfCardDrawing } from "../drawings/catalog.ts";
import {
  familyOfPicture,
  MISSING_PIECE_FAMILIES,
  MISSING_PIECE_PICTURES,
  pictureSquare,
  SKIPPED_PICTURES,
  TELLING_PARTS,
  tellingPartAt,
} from "./pictures.ts";

const unique = (ids: readonly string[]) => new Set(ids).size === ids.length;

void describe("pictures of the missing piece card", () => {
  void test("every accepted family and every skipped picture exists in the catalog, and no list repeats", () => {
    const known = new Set(CARD_FAMILIES.map((family) => family.id));
    assert.deepEqual(
      MISSING_PIECE_FAMILIES.filter((id) => !known.has(id)),
      [],
    );
    for (const id of SKIPPED_PICTURES) {
      const family = familyOfCardDrawing(id);
      assert.ok(family !== undefined && MISSING_PIECE_FAMILIES.includes(family.id), id);
    }
    assert.ok(unique(MISSING_PIECE_FAMILIES));
    assert.ok(unique([...SKIPPED_PICTURES]));
    assert.ok(unique(MISSING_PIECE_PICTURES));
  });

  void test("the pictures are the 306 accepted drawings; three of the 56 families have none left", () => {
    assert.equal(MISSING_PIECE_FAMILIES.length, 56);
    assert.equal(MISSING_PIECE_PICTURES.length, 306);
    const used = new Set(MISSING_PIECE_PICTURES.map(familyOfPicture));
    assert.deepEqual(
      MISSING_PIECE_FAMILIES.filter((id) => !used.has(id)),
      ["szyszka-2", "pagoda-2", "blok-2"],
    );
  });

  void test("a skipped picture, a family of another style and a family nobody reviewed are not on the card", () => {
    assert.equal(familyOfPicture("koty-1"), "koty");
    for (const id of [
      "safari-5",
      "wianki-5",
      "korony-1",
      "psy-1",
      "roboty-1",
      "klucze-1",
      "zwierzeta-swiata-1",
      "no-such-picture",
    ]) {
      assert.equal(familyOfPicture(id), undefined, id);
    }
  });

  void test("every telling part is a 3×3 field of a picture on the card, listed once", () => {
    const places = TELLING_PARTS.map(({ pictureId, cell }) => `${pictureId}@${cell.col},${cell.row}`);
    assert.ok(unique(places));
    assert.equal(TELLING_PARTS.length, 74);
    for (const { pictureId, cell, part, without = [] } of TELLING_PARTS) {
      assert.ok(familyOfPicture(pictureId) !== undefined, pictureId);
      assert.ok(part.length > 0, pictureId);
      for (const { col, row } of [cell, ...without]) {
        assert.ok([0, 1, 2].includes(col) && [0, 1, 2].includes(row), pictureId);
      }
    }
    assert.equal(tellingPartAt("koty-1", { col: 2, row: 0 })?.part, "głowa");
    assert.equal(tellingPartAt("koty-1", { col: 0, row: 0 }), undefined);
  });

  void test("the picture square lies on whole PNG pixels and is wider for the drawings with thin lines", () => {
    for (const id of MISSING_PIECE_PICTURES) {
      const { x, y, side } = pictureSquare(id);
      assert.ok([x * 4, y * 4, side * 4].every(Number.isInteger), id);
      assert.ok(side > 0 && side <= 116, `${id}: ${side}`);
    }
    // Measured in phase 1: the outline of the mouse plus 8 units on each side, of the cat plus 2.
    assert.deepEqual(pictureSquare("mysz-2"), { x: 3, y: -1, side: 102 });
    assert.deepEqual(pictureSquare("koty-1"), { x: 2.75, y: 2.75, side: 94.75 });
    assert.throws(() => pictureSquare("no-such-picture"));
  });
});
