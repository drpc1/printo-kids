import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, test } from "node:test";
import { familyDifficulty } from "./difficulty.ts";
import { SHADOW_FAMILIES, SHADOW_PICTURES, familyOfPicture, shadowPictureById } from "./families.ts";
import { FAMILY_LEVEL_CUTS, FAMILY_LOOK_CUTS, familyLevelOf, levelOfDifficulty, shadowsLevelById } from "./levels.ts";
import { familyColorDifference, familyLook, familyShapeDifference, type Rgb } from "./look.ts";
import { PICTURE_BOX, PICTURE_COLORS, type PictureColor } from "./picture-format.ts";
import { RASTER_COLOR_COUNTS } from "./pictures/kolory.data.ts";
import { POSE_FAMILIES } from "./pictures/pozy.ts";
import { SHEET_POSE_FAMILIES } from "./pictures/pozy-z-arkuszy.ts";
import { MASK_SIZE, pathPolylines, shadowDifference, shadowMask, shapesMask } from "./raster.ts";

/** The palette of the pictures, read from the stylesheet so the look measure always follows the drawing. */
function readPalette(): Record<PictureColor, Rgb> {
  const css = readFileSync(resolve("src/styles/global.css"), "utf8");
  const palette: Partial<Record<PictureColor, Rgb>> = {};
  for (const match of css.matchAll(/--picture-([a-z]+):\s*#([0-9a-f]{6})/g)) {
    const hex = match[2];
    palette[match[1] as PictureColor] = [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  for (const color of PICTURE_COLORS) assert.ok(palette[color], `--picture-${color} in global.css`);
  return palette as Record<PictureColor, Rgb>;
}

/** The vector poses are drawn with arcs and have their own tests; the shape rules below are for the other vector pictures. */
const POSE_IDS = new Set(POSE_FAMILIES.flatMap((family) => family.pictures.map((picture) => picture.id)));
const SHAPE_PICTURES = SHADOW_PICTURES.filter((picture) => picture.raster === undefined && !POSE_IDS.has(picture.id));

void describe("shadows catalog", () => {
  void test("families of every level, 6–13 pictures each, at least 300 pictures", () => {
    const byLevel = (level: string) => SHADOW_FAMILIES.filter((family) => family.level === level).length;
    assert.equal(byLevel("sredni"), 25);
    assert.equal(byLevel("trudny"), 27);
    assert.equal(byLevel("pozy"), 25);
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
      for (const file of [picture.raster?.image, picture.raster?.shadow]) {
        assert.ok(file, `${picture.id}: no image or no black copy`);
        assert.ok(existsSync(resolve("public", file.slice(1))), `${picture.id}: ${file}`);
      }
      const mask = shadowMask(picture);
      assert.equal(mask.length, MASK_SIZE * MASK_SIZE, picture.id);
      const share = mask.filter(Boolean).length / mask.length;
      assert.ok(share > 0.1 && share < 0.9, `${picture.id}: ${share.toFixed(2)}`);
    }
  });

  void test("every raster picture has color data", () => {
    for (const picture of SHADOW_PICTURES.filter((candidate) => candidate.raster !== undefined)) {
      const counts = RASTER_COLOR_COUNTS[picture.id];
      assert.ok(Object.hasOwn(RASTER_COLOR_COUNTS, picture.id), picture.id);
      assert.ok(Object.values(counts).reduce((sum, count) => sum + count, 0) > 50, picture.id);
    }
  });

  void test("every family is at the harder level of its shadow measure and its look measure (the cuts of levels.ts)", () => {
    assert.deepEqual(FAMILY_LEVEL_CUTS, { pozy: 0.15, trudny: 0.26 });
    assert.deepEqual(FAMILY_LOOK_CUTS, { pozy: 0.052, trudny: 0.25 });
    const palette = readPalette();
    for (const family of SHADOW_FAMILIES) {
      const difficulty = familyDifficulty(family);
      const look = familyLook(family, palette);
      const expected = familyLevelOf(difficulty, look);
      assert.equal(
        family.level,
        expected,
        `${family.id}: shadow ${difficulty.toFixed(3)}, look ${look.toFixed(4)} (shape ${familyShapeDifference(family).toFixed(3)} × color ${familyColorDifference(family, palette).toFixed(3)})`,
      );
      // The look never makes a family easier than its shadow measure says.
      const order = ["sredni", "trudny", "pozy"];
      assert.ok(order.indexOf(family.level) >= order.indexOf(levelOfDifficulty(difficulty)), family.id);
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
