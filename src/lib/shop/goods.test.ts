// The price list of "Sklepik": every picture exists and stands in its family, and every range is a range.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";
import { familyOfCardDrawing } from "../drawings/catalog.ts";
import { MONEY_CURRENCY_IDS } from "../money/currencies.ts";
import { GOODS, goodOfPicture } from "./goods.ts";
import { SHOP_DRAWING_DATA } from "./pictures.data.ts";
import { shopDrawingById, shopSheetPicture } from "./pictures.ts";

const OWN = new Set<string>(SHOP_DRAWING_DATA.map(({ id }) => id));

void describe("shop goods", () => {
  void test("every picture exists and is shown by one good", () => {
    const ids = GOODS.flatMap((good) => good.pictureIds);
    assert.equal(new Set(ids).size, ids.length);
    for (const good of GOODS) {
      assert.ok(good.pictureIds.length > 0, good.id);
      for (const id of good.pictureIds) {
        assert.ok(shopDrawingById(id), `${good.id}: no drawing ${id}`);
        assert.equal(goodOfPicture(id), good, id);
      }
    }
  });

  void test("every picture has its gray copy for a card without colors (scripts/drawings-gray.mjs)", () => {
    for (const id of GOODS.flatMap((good) => good.pictureIds)) {
      const gray = shopSheetPicture(id, false)?.raster?.image;
      assert.ok(gray?.endsWith("-szary.png"), id);
      assert.ok(existsSync(new URL(`../../../public${gray}`, import.meta.url)), `no file ${gray}`);
    }
  });

  void test("a picture of the drawing catalog stands in the family of its good", () => {
    const shared = GOODS.flatMap((good) => good.pictureIds.filter((id) => !OWN.has(id)).map((id) => ({ good, id })));
    assert.ok(shared.length > 0);
    for (const { good, id } of shared) {
      assert.equal(familyOfCardDrawing(id)?.id, good.familyId, `${good.id}: ${id}`);
    }
  });

  void test("every drawing made for the card is on the price list", () => {
    for (const id of OWN) assert.ok(goodOfPicture(id), id);
  });

  void test("a drawing made for the card does not take the id of a catalog drawing", () => {
    for (const id of OWN) assert.equal(familyOfCardDrawing(id), undefined, id);
  });

  void test("the same id always means the same family of prices: positive, ascending whole units", () => {
    for (const good of GOODS) {
      assert.match(good.id, /^[a-z]+(-[a-z]+)*$/, good.id);
      for (const currency of MONEY_CURRENCY_IDS) {
        const [low, high] = good.prices[currency];
        assert.ok(Number.isInteger(low) && Number.isInteger(high) && low > 0 && low <= high, `${good.id} ${currency}`);
      }
    }
  });
});
