// Provenance: sequence-numbers-on-screen (GitHub 636). The sideways Sekwencje palette in rows, the last one short.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { PALETTE_GAP, paletteColumns } from "./palette-columns.ts";

void describe("paletteColumns", () => {
  void test("17 buttons where seven rows fit: three in a row, six rows with the short one last", () => {
    // 7 rows of 98 px buttons: 7 * 98 + 6 * 8 = 734 px.
    const columns = paletteColumns(17, 7 * 98 + 6 * PALETTE_GAP, 98);
    assert.equal(columns, 3);
    assert.equal(Math.ceil(17 / columns), 6);
  });

  void test("a short panel takes more buttons in a row", () => {
    // Four rows of 44 px fit in 200 px.
    assert.equal(paletteColumns(20, 200, 44), 5);
  });

  void test("every row fits the height", () => {
    for (const button of [44, 56, 80, 128]) {
      for (const height of [150, 260, 400, 760, 1100]) {
        for (let items = 1; items <= 24; items += 1) {
          const rows = Math.ceil(items / paletteColumns(items, height, button));
          assert.ok(
            rows === 1 || rows * (button + PALETTE_GAP) - PALETTE_GAP <= height,
            `${items} × ${button} in ${height}`,
          );
        }
      }
    }
  });

  void test("a panel lower than a button still has one row", () => {
    assert.equal(paletteColumns(6, 20, 44), 6);
  });

  void test("nothing to lay out or no size yet gives one column", () => {
    assert.equal(paletteColumns(0, 500, 44), 1);
    assert.equal(paletteColumns(10, 500, 0), 1);
  });
});
