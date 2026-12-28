import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { pictureShadowDifference, MIN_PICTURE_SHADOW_DIFFERENCE } from "../odd-one-out/pictures.ts";
import { PICTURE_CATEGORIES, picturesOfCategory } from "../shadows/categories.ts";
import { pictureBounds } from "./card.ts";
import {
  COUNT_EXCLUDED_PICTURES,
  COUNT_SAME_THING,
  countPictureCategory,
  countPicturesOfCategory,
  showSameThing,
} from "./pictures.ts";

const pool = PICTURE_CATEGORIES.flatMap(({ id }) => countPicturesOfCategory(id).map((picture) => ({ picture, id })));

void describe("the drawings of the count card", () => {
  void test("are the drawings of the categories without those left out", () => {
    const all = PICTURE_CATEGORIES.flatMap(({ id }) => picturesOfCategory(id).map((picture) => picture.id));
    assert.equal(COUNT_EXCLUDED_PICTURES.length, 25);
    assert.ok(COUNT_EXCLUDED_PICTURES.every((id) => all.includes(id)));
    assert.equal(pool.length, all.length - 25);
    assert.equal(pool.length, 257);
    for (const id of COUNT_EXCLUDED_PICTURES) assert.equal(countPictureCategory(id), undefined, id);
  });

  void test("all have an outline", () => {
    for (const { picture } of pool) assert.ok(pictureBounds(picture), picture);
  });

  void test("of two categories differ as shadows by the bar of the shadows card", () => {
    for (const [index, first] of pool.entries()) {
      for (const second of pool.slice(index + 1)) {
        if (first.id === second.id) continue;
        const difference = pictureShadowDifference(first.picture, second.picture);
        assert.ok(difference >= MIN_PICTURE_SHADOW_DIFFERENCE, `${first.picture} ${second.picture} ${difference}`);
      }
    }
  });

  void test("showing one thing are drawings of the card, known to each other", () => {
    for (const group of COUNT_SAME_THING) {
      for (const id of group) assert.ok(countPictureCategory(id), id);
    }
    assert.ok(showSameThing("morskie-kawaii-3", "morskie-wydluzone-4"));
    assert.ok(showSameThing("ptaki-7", "zwierzatka-6"));
    assert.ok(!showSameThing("morskie-kawaii-3", "zwierzatka-6"));
    assert.ok(!showSameThing("ptaki-1", "ptaki-1"));
  });
});
