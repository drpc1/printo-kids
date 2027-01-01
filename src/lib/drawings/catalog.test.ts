import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";
import { SHADOW_PICTURES, shadowPictureById } from "../shadows/families.ts";
import { CARD_DRAWINGS, cardDrawingById, familyOfCardDrawing } from "./catalog.ts";
import { pictureCategoryOf } from "./categories.ts";
import { grayImage } from "./gray.ts";
import { ICON_DRAWING_DATA } from "./icon-pictures.data.ts";
import { CARD_DRAWING_DATA } from "./pictures.data.ts";

void describe("the drawings of the three cards", () => {
  void test("are images with a file in color, in black and in gray (scripts/drawings-gray.mjs), each id once", () => {
    assert.equal(new Set(CARD_DRAWINGS.map(({ id }) => id)).size, CARD_DRAWINGS.length);
    for (const { id, raster } of CARD_DRAWINGS) {
      assert.ok(raster, id);
      assert.ok(existsSync(`public${raster.image}`), raster.image);
      assert.ok(existsSync(`public${raster.shadow}`), raster.shadow);
      assert.ok(existsSync(`public${grayImage(raster)}`), grayImage(raster));
    }
  });

  void test("take the place of a flat drawing in its family", () => {
    assert.equal(CARD_DRAWING_DATA.length, 39);
    for (const { id, replaces } of CARD_DRAWING_DATA) {
      assert.equal(shadowPictureById(replaces)?.raster, undefined, replaces);
      assert.ok(familyOfCardDrawing(id), id);
      assert.equal(cardDrawingById(replaces), undefined, replaces);
    }
    assert.equal(familyOfCardDrawing("mis-2")?.id, "zwierzeta");
  });

  void test("have the drawings of the everyday objects, each a family of its own and in no category", () => {
    for (const { id } of ICON_DRAWING_DATA) {
      assert.deepEqual(
        familyOfCardDrawing(id)?.pictures.map((picture) => picture.id),
        [id],
      );
      assert.equal(pictureCategoryOf(id), undefined, id);
    }
  });

  void test("leave the shadows card as it was", () => {
    for (const { id } of [...CARD_DRAWING_DATA, ...ICON_DRAWING_DATA])
      assert.equal(shadowPictureById(id), undefined, id);
    const images = SHADOW_PICTURES.filter(({ raster }) => raster !== undefined);
    assert.equal(CARD_DRAWINGS.length, images.length + CARD_DRAWING_DATA.length + ICON_DRAWING_DATA.length);
    assert.equal(SHADOW_PICTURES.length - CARD_DRAWINGS.length, 103 - 39 - 20);
  });
});
