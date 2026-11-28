import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, test } from "node:test";
import {
  SHADOW_FAMILIES,
  SHADOW_PICTURES,
  SHADOW_POSE_FAMILIES,
  SHADOW_POSE_PICTURES,
  familyOfPicture,
  shadowPictureById,
} from "./families.ts";
import { shadowsLevelById } from "./levels.ts";
import { PICTURE_BOX, PICTURE_COLORS } from "./picture-format.ts";
import { MASK_SIZE, MIN_SHADOW_DIFFERENCE, pathPolylines, shadowDifference, shadowMask, shapesMask } from "./raster.ts";

void describe("shadows catalog", () => {
  void test("seventeen families of variants and seven of different things, 6–13 pictures each, at least 150 pictures", () => {
    assert.equal(SHADOW_FAMILIES.filter((family) => family.kind === "warianty").length, 17);
    assert.equal(SHADOW_FAMILIES.filter((family) => family.kind === "rozne").length, 7);
    for (const family of SHADOW_FAMILIES) {
      assert.ok(family.pictures.length >= 6 && family.pictures.length <= 13, family.id);
    }
    assert.ok(SHADOW_PICTURES.length >= 150);
  });

  void test("sheet families of levels 1–3: images, files exist, masks full-size, vector families keep their drawings", () => {
    const sheet = SHADOW_FAMILIES.filter((family) => family.pictures.every((picture) => picture.raster !== undefined));
    assert.equal(sheet.length, 15);
    assert.deepEqual(
      SHADOW_FAMILIES.filter((family) => !sheet.includes(family)).map((family) => family.id),
      ["kubki", "domki", "ryby", "kwiaty", "owoce", "warzywa", "zwierzeta", "ubrania", "zabawki"],
    );
    for (const picture of sheet.flatMap((family) => family.pictures)) {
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

  void test("ids are unique and every picture belongs to one family", () => {
    assert.equal(new Set(SHADOW_PICTURES.map((picture) => picture.id)).size, SHADOW_PICTURES.length);
    assert.equal(new Set(SHADOW_FAMILIES.map((family) => family.id)).size, SHADOW_FAMILIES.length);
    for (const picture of SHADOW_PICTURES) {
      assert.equal(shadowPictureById(picture.id), picture);
      assert.ok(familyOfPicture(picture.id));
    }
  });

  void test("shapes use the palette, absolute path commands and stay in the box", () => {
    for (const picture of SHADOW_PICTURES.filter((candidate) => candidate.raster === undefined)) {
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

  void test("details lie inside the shadow, so they never change it", () => {
    for (const picture of SHADOW_PICTURES) {
      const details = picture.shapes.filter((shape) => shape.detail === true);
      if (details.length === 0) continue;
      const shadow = shadowMask(picture);
      const outside = shapesMask(details).filter((covered, k) => covered && !shadow[k]).length;
      assert.equal(outside, 0, picture.id);
    }
  });

  void test("every two shadows of the catalog differ by at least MIN_SHADOW_DIFFERENCE", () => {
    const masks = SHADOW_PICTURES.map((picture) => shadowMask(picture));
    for (let i = 0; i < masks.length; i++) {
      for (let j = i + 1; j < masks.length; j++) {
        const difference = shadowDifference(masks[i], masks[j]);
        assert.ok(
          difference >= MIN_SHADOW_DIFFERENCE,
          `${SHADOW_PICTURES[i].id} ~ ${SHADOW_PICTURES[j].id}: ${difference.toFixed(3)}`,
        );
      }
    }
  });

  void test("poses: nine families of 6–8 distinct poses, unique ids, a shadow each", () => {
    assert.equal(SHADOW_POSE_FAMILIES.length, 9);
    const ids = [...SHADOW_PICTURES, ...SHADOW_POSE_PICTURES].map((picture) => picture.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const family of SHADOW_POSE_FAMILIES) {
      assert.equal(family.kind, "pozy");
      assert.ok(family.pictures.length >= 6 && family.pictures.length <= 9, family.id);
      for (const picture of family.pictures) {
        assert.equal(shadowPictureById(picture.id), picture);
        assert.equal(familyOfPicture(picture.id), family);
        assert.ok(
          picture.raster !== undefined || picture.shapes.some((shape) => shape.detail !== true),
          `${picture.id} has a shadow`,
        );
      }
    }
  });

  void test("raster poses: the vector families keep eight poses, image files exist, masks are full-size and not empty", () => {
    const vector = SHADOW_POSE_FAMILIES.filter((family) => family.pictures.every((p) => p.raster === undefined));
    assert.equal(vector.length, 5);
    for (const family of vector) assert.equal(family.pictures.length, 8, family.id);
    const raster = SHADOW_POSE_PICTURES.filter((picture) => picture.raster !== undefined);
    assert.ok(raster.length >= 24);
    for (const picture of raster) {
      assert.equal(picture.shapes.length, 0, picture.id);
      const files = [picture.raster?.image ?? "", picture.raster?.shadow ?? ""];
      for (const file of files) {
        assert.ok(existsSync(resolve("public", file.slice(1))), `${picture.id}: ${file}`);
      }
      const mask = shadowMask(picture);
      assert.equal(mask.length, MASK_SIZE * MASK_SIZE, picture.id);
      const share = mask.filter(Boolean).length / mask.length;
      assert.ok(share > 0.1 && share < 0.9, `${picture.id}: ${share.toFixed(2)}`);
    }
  });

  void test("poses: every two of a family differ by the level 4 floor and none is the mirror of another", () => {
    const floor = shadowsLevelById("pozy").minShadowDifference;
    for (const family of SHADOW_POSE_FAMILIES) {
      const masks = family.pictures.map((picture) => shadowMask(picture));
      const size = Math.round(Math.sqrt(masks[0].length));
      const mirror = (mask: boolean[]) =>
        mask.map((_, k) => mask[Math.floor(k / size) * size + (size - 1 - (k % size))]);
      for (let i = 0; i < masks.length; i++) {
        for (let j = i + 1; j < masks.length; j++) {
          const difference = shadowDifference(masks[i], masks[j]);
          assert.ok(
            difference >= floor,
            `${family.pictures[i].id} ~ ${family.pictures[j].id}: ${difference.toFixed(3)}`,
          );
        }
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
