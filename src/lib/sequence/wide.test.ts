// Provenance: sequence-numbers-on-screen (GitHub 636). The sideways layout of the Sekwencje game view: the palette
// block's width and the board's share of the window.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  PANEL_PADDING,
  wideBlockWidth,
  wideBoardAspect,
  wideButtonSize,
  wideColumns,
  widePanelBlockWidth,
} from "./wide.ts";

void describe("wideButtonSize", () => {
  void test("13 % of the height, between 56 and 80 px", () => {
    assert.equal(wideButtonSize(360), 56);
    assert.equal(wideButtonSize(600), 78);
    assert.equal(wideButtonSize(768), 80);
    assert.equal(wideButtonSize(2000), 80);
  });
});

void describe("wideColumns", () => {
  void test("as many buttons in a row as the rows need to fit the height", () => {
    // 360 px: 56 px buttons, five rows fit in the 348 px between the shell's padding.
    assert.equal(wideColumns(18, 360), 4);
    assert.equal(wideColumns(25, 360), 5);
    // 320 px: only four rows.
    assert.equal(wideColumns(18, 320), 5);
    // 768 px: 80 px buttons, eight rows.
    assert.equal(wideColumns(18, 768), 3);
  });

  void test("never fewer than three in a row", () => {
    assert.equal(wideColumns(1, 360), 3);
    assert.equal(wideColumns(8, 768), 3);
  });

  void test("the rows always fit the height", () => {
    for (const height of [300, 320, 360, 390, 430, 600, 768, 1080]) {
      const button = wideButtonSize(height);
      for (let items = 1; items <= 24; items += 1) {
        const columns = wideColumns(items, height);
        const rows = Math.ceil(items / columns);
        // A single row always fits; more rows must fit between the padding of the shell.
        assert.ok(rows === 1 || rows * (button + 8) - 8 <= height - 12 || columns >= items, `${items} at ${height}`);
      }
    }
  });
});

void describe("wideBlockWidth", () => {
  void test("buttons and the gaps between them", () => {
    assert.equal(wideBlockWidth(4, 360), 4 * 56 + 3 * 8);
    assert.equal(wideBlockWidth(3, 768), 3 * 80 + 2 * 8);
    assert.equal(wideBlockWidth(1, 360), 56);
  });
});

void describe("widePanelBlockWidth", () => {
  void test("the block plus the panel's padding on both sides", () => {
    assert.equal(widePanelBlockWidth(4, 360), wideBlockWidth(4, 360) + 2 * PANEL_PADDING);
  });
});

void describe("wideBoardAspect", () => {
  void test("the board keeps its own aspect when it fits next to the block", () => {
    assert.equal(wideBoardAspect(1.07, wideBlockWidth(4, 360), 780, 360), 1.07);
  });

  void test("a narrow window gives the board only what the block leaves", () => {
    // 568 × 320: 568 - 12 - 24 - 88 (arrow room on both sides) - 312 = 132 px wide, 308 px tall.
    const aspect = wideBoardAspect(1.07, wideBlockWidth(5, 320), 568, 320);
    assert.ok(Math.abs(aspect - 132 / 308) < 1e-9);
    assert.ok(aspect < 1.07);
  });

  void test("a block wider than the window leaves the board's own aspect", () => {
    assert.equal(wideBoardAspect(1.07, 900, 780, 360), 1.07);
  });

  void test("the board is never wider than its own aspect", () => {
    for (const [width, height] of [
      [568, 320],
      [667, 375],
      [780, 360],
      [844, 390],
      [1024, 768],
    ]) {
      const columns = wideColumns(18, height);
      const aspect = wideBoardAspect(1.07, wideBlockWidth(columns, height), width, height);
      assert.ok(aspect <= 1.07);
    }
  });
});
