import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, test } from "node:test";
import { familyDifficulty } from "./difficulty.ts";
import { SHADOW_FAMILIES, SHADOW_PICTURES, familyOfPicture, shadowPictureById } from "./families.ts";
import { FAMILY_LEVEL_CUTS, levelOfDifficulty, shadowsLevelById } from "./levels.ts";
import { PICTURE_BOX, PICTURE_COLORS } from "./picture-format.ts";
import { POSE_FAMILIES } from "./pictures/pozy.ts";
import { SHEET_POSE_FAMILIES } from "./pictures/pozy-z-arkuszy.ts";
import { MASK_SIZE, pathPolylines, shadowDifference, shadowMask, shapesMask } from "./raster.ts";

/** Families that keep their old level for now; the next change moves them to the level their measure gives. */
const MOVE_LATER: readonly string[] = ["rakiety", "balwanki", "stracharze", "koty"];

/** The vector poses are drawn with arcs and have their own tests; the shape rules below are for the other vector pictures. */
const POSE_IDS = new Set(POSE_FAMILIES.flatMap((family) => family.pictures.map((picture) => picture.id)));
const SHAPE_PICTURES = SHADOW_PICTURES.filter((picture) => picture.raster === undefined && !POSE_IDS.has(picture.id));

void describe("shadows catalog", () => {
  void test("families of every level, 6–13 pictures each, at least 300 pictures", () => {
    const byLevel = (level: string) => SHADOW_FAMILIES.filter((family) => family.level === level).length;
    assert.equal(byLevel("sredni"), 9);
    assert.equal(byLevel("trudny"), 17);
    assert.equal(byLevel("pozy"), 15);
    for (const family of SHADOW_FAMILIES) {
      assert.ok(family.pictures.length >= 6 && family.pictures.length <= 13, family.id);
    }
    assert.ok(SHADOW_PICTURES.length >= 300);
  });

  void test("ids are unique and every picture belongs to one family", () => {
    assert.equal(new Set(SHADOW_PICTURES.map((picture) => picture.id)).size, SHADOW_PICTURES.length);
    assert.equal(new Set(SHADOW_FAMILIES.map((family) => family.id)).size, SHADOW_FAMILIES.length);
    for (const family of SHADOW_FAMILIES) {
      for (const picture of family.pictures) {
        assert.equal(shadowPictureById(picture.id), picture);
        assert.equal(familyOfPicture(picture.id), family);
      }
    }
  });

  void test("shapes use the palette, absolute path commands and stay in the box", () => {
    for (const picture of SHAPE_PICTURES) {
      assert.ok(
        picture.shapes.some((shape) => shape.detail !== true),
        `${picture.id} has a shadow`,
      );
      for (const shape of picture.shapes) {
        assert.ok(PICTURE_COLORS.includes(shape.paint), `${picture.id}: ${shape.paint}`);
        if (shape.kind === "path" || shape.kind === "stroke") {
          assert.match(shape.d, /^[MLHVCQZ0-9.\s-]+$/, picture.id);
          for (const line of pathPolylines(shape.d)) {
            for (const [x, y] of line) {
              assert.ok(x >= 0 && x <= PICTURE_BOX && y >= 0 && y <= PICTURE_BOX, `${picture.id}: ${x},${y}`);
            }
          }
        }
      }
    }
  });

  void test("vector poses have a shadow", () => {
    for (const family of POSE_FAMILIES) {
      for (const picture of family.pictures) {
        assert.ok(
          picture.shapes.some((shape) => shape.detail !== true),
          `${picture.id} has a shadow`,
        );
      }
    }
  });

  void test("details lie inside the shadow, so they never change it", () => {
    for (const picture of SHAPE_PICTURES) {
      const details = picture.shapes.filter((shape) => shape.detail === true);
      if (details.length === 0) continue;
      const shadow = shadowMask(picture);
      const outside = shapesMask(details).filter((covered, k) => covered && !shadow[k]).length;
      assert.equal(outside, 0, picture.id);
    }
  });

  void test("raster pictures: image files exist, masks are full-size and not empty", () => {
    const raster = SHADOW_PICTURES.filter((picture) => picture.raster !== undefined);
    assert.ok(raster.length >= 250);
    for (const picture of raster) {
      assert.equal(picture.shapes.length, 0, picture.id);
      for (const file of [picture.raster?.image ?? "", picture.raster?.shadow ?? ""]) {
        assert.ok(existsSync(resolve("public", file.slice(1))), `${picture.id}: ${file}`);
      }
      const mask = shadowMask(picture);
      assert.equal(mask.length, MASK_SIZE * MASK_SIZE, picture.id);
      const share = mask.filter(Boolean).length / mask.length;
      assert.ok(share > 0.1 && share < 0.9, `${picture.id}: ${share.toFixed(2)}`);
    }
  });

  void test("every family is at the level its measure gives (the cuts of levels.ts)", () => {
    assert.deepEqual(FAMILY_LEVEL_CUTS, { pozy: 0.14, trudny: 0.26 });
    for (const family of SHADOW_FAMILIES) {
      if (MOVE_LATER.includes(family.id)) continue;
      const difficulty = familyDifficulty(family);
      assert.equal(family.level, levelOfDifficulty(difficulty), `${family.id}: ${difficulty.toFixed(3)}`);
    }
  });

  void test("every two shadows of a family differ by the floor of its level", () => {
    for (const family of SHADOW_FAMILIES) {
      const floor = shadowsLevelById(family.level).minShadowDifference;
      const masks = family.pictures.map((picture) => shadowMask(picture));
      for (let i = 0; i < masks.length; i++) {
        for (let j = i + 1; j < masks.length; j++) {
          const difference = shadowDifference(masks[i], masks[j]);
          assert.ok(
            difference >= floor,
            `${family.pictures[i].id} ~ ${family.pictures[j].id}: ${difference.toFixed(3)}`,
          );
        }
      }
    }
  });

  void test("poses: no pose is the mirror of another", () => {
    const floor = shadowsLevelById("pozy").minShadowDifference;
    for (const family of [...POSE_FAMILIES, ...SHEET_POSE_FAMILIES]) {
      const masks = family.pictures.map((picture) => shadowMask(picture));
      const size = Math.round(Math.sqrt(masks[0].length));
      const mirror = (mask: boolean[]) =>
        mask.map((_, k) => mask[Math.floor(k / size) * size + (size - 1 - (k % size))]);
      for (let i = 0; i < masks.length; i++) {
        for (let j = 0; j < masks.length; j++) {
          if (i === j) continue;
          assert.ok(
            shadowDifference(mirror(masks[i]), masks[j]) >= floor,
            `${family.pictures[i].id} mirrored ~ ${family.pictures[j].id}`,
          );
        }
      }
    }
  });
});
