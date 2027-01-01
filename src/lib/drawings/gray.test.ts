// The gray copies are files made by hand-run scripts/drawings-gray.mjs, so a colored drawing can change without them.
// The script records the hash of every colored file it copied; a file with another hash has an outdated gray copy.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { GOODS } from "../shop/goods.ts";
import { shopDrawingById } from "../shop/pictures.ts";
import { CARD_DRAWINGS } from "./catalog.ts";
import { GRAY_SOURCE_HASHES } from "./gray-sources.data.ts";

void describe("the gray copies of the drawings", () => {
  void test("are made from the colored drawings of today", () => {
    const ids = [...CARD_DRAWINGS.map(({ id }) => id), ...GOODS.flatMap((good) => good.pictureIds)];
    const images = [...new Set(ids.map((id) => shopDrawingById(id)?.raster?.image ?? id))].sort();
    const outdated = images.filter((image) => {
      const hash = createHash("sha256")
        .update(readFileSync(`public${image}`))
        .digest("hex")
        .slice(0, 16);
      return GRAY_SOURCE_HASHES[image] !== hash;
    });
    assert.deepEqual(outdated, [], "run node scripts/drawings-gray.mjs");
    assert.deepEqual(Object.keys(GRAY_SOURCE_HASHES), images, "run node scripts/drawings-gray.mjs");
  });
});
