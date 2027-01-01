import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES } from "../../i18n/languages.ts";
import { t } from "../../i18n/t.ts";
import { LEVELS } from "./levels.ts";
import { DEFAULT_MAZE_SHAPE_ID, effectiveMazeShape, MAZE_SHAPES, mazeShapesOf } from "./shapes.ts";

void describe("maze shapes", () => {
  void test("the list starts with the squares, the default, and has the six shapes in the order of the PRD", () => {
    assert.equal(DEFAULT_MAZE_SHAPE_ID, "kwadraty");
    assert.deepEqual(
      MAZE_SHAPES.map((shape) => t("pl", shape.labelKey)),
      ["Kwadraty", "Plaster miodu", "Koło", "Serce", "Sześciany", "Duży sześcian"],
    );
  });

  void test("every shape has its own name and description in every language", () => {
    for (const { id } of LANGUAGES) {
      for (const key of ["labelKey", "descriptionKey"] as const) {
        assert.equal(new Set(MAZE_SHAPES.map((shape) => t(id, shape[key]))).size, MAZE_SHAPES.length, `${id} ${key}`);
      }
    }
  });

  void test("Poziom 1 offers the squares and the honeycomb, every other level all six", () => {
    for (const level of LEVELS) {
      const expected = level.id === "lat3" ? ["kwadraty", "plaster"] : MAZE_SHAPES.map((shape) => shape.id);
      assert.deepEqual(
        mazeShapesOf(level.id).map((shape) => shape.id),
        expected,
        level.id,
      );
    }
  });

  void test("a shape the level does not offer is drawn as squares, any other one as itself", () => {
    for (const level of LEVELS) {
      const offered = mazeShapesOf(level.id).map((shape) => shape.id);
      for (const { id } of MAZE_SHAPES) {
        assert.equal(effectiveMazeShape(level.id, id), offered.includes(id) ? id : "kwadraty", `${level.id} ${id}`);
      }
    }
  });
});
