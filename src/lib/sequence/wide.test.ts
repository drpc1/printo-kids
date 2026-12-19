// Provenance: sequence-numbers-on-screen (GitHub 636). The sideways layout of the Sekwencje game view: the palette
// block's width, the board's share of the window and the palette button as large as a field of the board.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  MIN_BUTTON,
  PANEL_PADDING,
  portraitButtonSize,
  wideBlockWidth,
  wideBoardAspect,
  wideButtonSize,
  wideColumns,
  widePanelBlockWidth,
  wideLayout,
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
    // 360 px: 56 px buttons, five rows fit in the 324 px between the shell's and the panel's padding.
    assert.equal(wideColumns(18, 360, 56), 4);
    assert.equal(wideColumns(25, 360, 56), 5);
    // 44 px buttons: six rows fit.
    assert.equal(wideColumns(18, 360, 44), 3);
    // 768 px: 80 px buttons, eight rows.
    assert.equal(wideColumns(18, 768, 80), 3);
  });

  void test("never fewer than three in a row", () => {
    assert.equal(wideColumns(1, 360, 56), 3);
    assert.equal(wideColumns(8, 768, 80), 3);
  });

  void test("the rows always fit the height", () => {
    for (const height of [300, 320, 360, 390, 430, 600, 768, 1080]) {
      for (const button of [MIN_BUTTON, 50, 56, 80]) {
        for (let items = 1; items <= 24; items += 1) {
          const columns = wideColumns(items, height, button);
          const rows = Math.ceil(items / columns);
          assert.ok(
            rows === 1 ||
              rows * (button + 8) - 8 <= height - 12 - 2 * PANEL_PADDING - Math.max(0, 56 - button) ||
              columns >= items,
            `${items} of ${button} at ${height}`,
          );
        }
      }
    }
  });
});

void describe("wideBlockWidth", () => {
  void test("buttons and the gaps between them", () => {
    assert.equal(wideBlockWidth(4, 56), 4 * 56 + 3 * 8);
    assert.equal(wideBlockWidth(3, 80), 3 * 80 + 2 * 8);
    assert.equal(wideBlockWidth(1, 44), 44);
  });
});

void describe("widePanelBlockWidth", () => {
  void test("the block plus the panel's padding on both sides", () => {
    assert.equal(widePanelBlockWidth(4, 56), wideBlockWidth(4, 56) + 2 * PANEL_PADDING);
  });
});

void describe("wideBoardAspect", () => {
  void test("the board keeps its own aspect when it fits next to the block", () => {
    assert.equal(wideBoardAspect(1.07, wideBlockWidth(4, 56), 780, 360), 1.07);
  });

  void test("a narrow window gives the board only what the block leaves", () => {
    // 568 × 320: 568 - 12 - 24 - 88 (arrow room on both sides) - 312 = 132 px wide, 308 px tall.
    const aspect = wideBoardAspect(1.07, wideBlockWidth(5, 56), 568, 320);
    assert.ok(Math.abs(aspect - 132 / 308) < 1e-9);
    assert.ok(aspect < 1.07);
  });

  void test("a block wider than the window leaves the board's own aspect", () => {
    assert.equal(wideBoardAspect(1.07, 900, 780, 360), 1.07);
  });
});

// Poziom 4: eight fields in a row; a field is 100 of a board 8 * 100 + 7 * gap + 16 wide (about 0.1 of it).
const FIELD_SHARE = 0.108;
const NATURAL = 1.07;

void describe("wideLayout", () => {
  void test("the button is not larger than a field of the board and not smaller than 44 px", () => {
    for (const [width, height] of [
      [667, 375],
      [780, 360],
      [844, 390],
      [915, 412],
      [932, 430],
      [1024, 768],
    ]) {
      const layout = wideLayout(20, NATURAL, FIELD_SHARE, width, height);
      const field = FIELD_SHARE * layout.aspect * (height - 12);
      assert.ok(layout.button >= MIN_BUTTON, `${width}x${height}`);
      assert.ok(layout.button <= Math.max(MIN_BUTTON, field), `${width}x${height}: ${layout.button} > ${field}`);
      assert.ok(layout.button <= wideButtonSize(height));
    }
  });

  void test("a phone on its side gets buttons close to the fields instead of 56 px", () => {
    const layout = wideLayout(20, NATURAL, FIELD_SHARE, 844, 390);
    assert.ok(layout.button < 56);
    assert.ok(layout.button >= MIN_BUTTON);
  });

  void test("the panel matches the buttons and the columns it chose", () => {
    const layout = wideLayout(20, NATURAL, FIELD_SHARE, 844, 390);
    assert.equal(layout.panelWidth, widePanelBlockWidth(layout.columns, layout.button));
    assert.equal(layout.columns, wideColumns(20, 390, layout.button));
  });
});

void describe("portraitButtonSize", () => {
  void test("a phone's field is below the minimum, so the buttons stay at 44 px", () => {
    assert.equal(portraitButtonSize(20, NATURAL, FIELD_SHARE, 390, 780), MIN_BUTTON);
  });

  void test("a tablet's buttons follow its larger fields but never exceed them or 88 px", () => {
    const button = portraitButtonSize(20, NATURAL, FIELD_SHARE, 768, 1024);
    assert.ok(button > MIN_BUTTON && button <= 88);
    // The board is at most as wide as the screen, so a field is at most this wide.
    assert.ok(button <= FIELD_SHARE * (768 - 12));
    assert.ok(portraitButtonSize(20, NATURAL, FIELD_SHARE, 2000, 3000) <= 88);
  });

  void test("a short screen leaves the board less height, so the buttons shrink", () => {
    assert.ok(
      portraitButtonSize(20, NATURAL, FIELD_SHARE, 768, 700) <= portraitButtonSize(20, NATURAL, FIELD_SHARE, 768, 1024),
    );
  });
});
