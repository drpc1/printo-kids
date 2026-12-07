import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { assignSequenceColors, SEQUENCE_CRAYONS, sequenceShapeInk } from "./colors.ts";
import { SEQUENCE_SHAPES } from "./shapes.ts";

const GLOBAL_CSS = readFileSync(new URL("../../styles/global.css", import.meta.url), "utf8");

const KOLO_KWADRAT = ["kolo", "kwadrat"] as const;

void describe("assignSequenceColors", () => {
  void test("kolo and kwadrat get exactly those two keys and two different crayons", () => {
    const colors = assignSequenceColors(mulberry32(1), KOLO_KWADRAT);

    assert.deepEqual(Object.keys(colors).sort(), ["kolo", "kwadrat"]);
    assert.notEqual(colors.kolo, colors.kwadrat);
    assert.ok(colors.kolo !== undefined && SEQUENCE_CRAYONS.includes(colors.kolo));
    assert.ok(colors.kwadrat !== undefined && SEQUENCE_CRAYONS.includes(colors.kwadrat));
  });

  void test("the same random source gives the same assignment", () => {
    assert.deepEqual(
      assignSequenceColors(mulberry32(4), KOLO_KWADRAT),
      assignSequenceColors(mulberry32(4), KOLO_KWADRAT),
    );
  });

  void test("two seeds can give kolo different crayons", () => {
    const first = assignSequenceColors(mulberry32(1), KOLO_KWADRAT).kolo;
    const others = Array.from(
      { length: 30 },
      (_, index) => assignSequenceColors(mulberry32(index + 2), KOLO_KWADRAT).kolo,
    );

    assert.ok(others.some((crayon) => crayon !== first));
  });

  void test("up to nine shapes on one card do not share a crayon", () => {
    const shapes = SEQUENCE_SHAPES.slice(0, SEQUENCE_CRAYONS.length);
    const colors = assignSequenceColors(mulberry32(8), shapes);
    const crayons = shapes.map((shape) => colors[shape]);

    assert.equal(shapes.length, 9);
    assert.deepEqual(Object.keys(colors).sort(), [...shapes].sort());
    assert.equal(new Set(crayons).size, shapes.length);
  });

  void test("with all ten shapes every shape has a crayon and the tenth shares the crayon of the first", () => {
    const colors = assignSequenceColors(mulberry32(8), SEQUENCE_SHAPES);

    assert.equal(SEQUENCE_SHAPES.length, 10);
    for (const shape of SEQUENCE_SHAPES) {
      const crayon = colors[shape];
      assert.ok(crayon !== undefined && SEQUENCE_CRAYONS.includes(crayon), shape);
    }
    assert.equal(colors.kropla, colors.kolo);
    assert.equal(new Set(SEQUENCE_SHAPES.map((shape) => colors[shape])).size, SEQUENCE_CRAYONS.length);
  });

  void test("the same random source gives the same assignment for all ten shapes", () => {
    assert.deepEqual(
      assignSequenceColors(mulberry32(5), SEQUENCE_SHAPES),
      assignSequenceColors(mulberry32(5), SEQUENCE_SHAPES),
    );
  });

  void test("every crayon name is a token in global.css", () => {
    for (const name of SEQUENCE_CRAYONS) {
      const token = `--symmetry-${name}:`;
      assert.ok(GLOBAL_CSS.includes(token), `${token} is missing in global.css`);
    }
  });
});

void describe("sequenceShapeInk", () => {
  void test("without colors a shape is drawn in ink", () => {
    const colors = assignSequenceColors(mulberry32(1), KOLO_KWADRAT);

    assert.equal(sequenceShapeInk("kolo", false, colors), "var(--foreground)");
  });

  void test("with colors a shape that has an entry uses its crayon", () => {
    const colors = assignSequenceColors(mulberry32(1), KOLO_KWADRAT);

    assert.equal(sequenceShapeInk("kolo", true, colors), `var(--symmetry-${colors.kolo})`);
  });
});

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

void describe("sequenceShapeInk for a shape without a crayon", () => {
  void test("falls back to ink when colors are on but the shape has no crayon", () => {
    assert.equal(sequenceShapeInk("kolo", true, {}), "var(--foreground)");
    assert.equal(sequenceShapeInk("kolo", true, { kwadrat: "red" }), "var(--foreground)");
    assert.equal(sequenceShapeInk("kolo", true, { kolo: "red" }), "var(--symmetry-red)");
  });
});
