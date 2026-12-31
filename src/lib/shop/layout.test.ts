// The A4 layout of "Sklepik": the piles stay in their frames and nothing crosses the 10 mm margin.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { seeded } from "../count/test-random.ts";
import { MONEY_CURRENCY_IDS } from "../money/currencies.ts";
import { layoutPile } from "../money/layout.ts";
import { generateShopCard, legalPiles } from "./generate.ts";
import { layoutShopSheet, pileFits, shopPileArea, type ShopBox } from "./layout.ts";
import { SHOP_LEVELS, shopLevelById } from "./levels.ts";
import { SHOP_SHEET } from "./sheet.ts";

/** The speech band, and a plain one-line instruction, which leaves the rows taller. */
const INSTRUCTIONS = [SHOP_SHEET.bandHeight, 8];

const inside = ({ x, y, width, height }: ShopBox): boolean =>
  x >= 10 - 1e-6 && y >= 10 - 1e-6 && x + width <= 200 + 1e-6 && y + height <= 287 + 1e-6;

void describe("shop layout", () => {
  void test("the tallest and the widest legal pile of every level fit the frame and its width", () => {
    for (const level of SHOP_LEVELS) {
      for (const currency of MONEY_CURRENCY_IDS) {
        const card = generateShopCard(seeded(1), null, level, currency);
        assert.ok(card);
        const [row] = layoutShopSheet(card, SHOP_SHEET.bandHeight).rows;
        const area = shopPileArea(row.frame, level.pieceScale);
        for (const pile of legalPiles(level, currency)) {
          const laid = layoutPile(pile, area.innerWidth, currency);
          assert.ok(laid.height <= area.innerHeight + 1e-6, `${level.id} ${currency} ${pile.join("+")}`);
          assert.ok(laid.pieces.every((piece) => piece.x >= -1e-6 && piece.x + piece.width <= area.innerWidth + 1e-6));
        }
      }
    }
  });

  void test("nothing crosses the margin and the rows do not overlap", () => {
    for (const level of SHOP_LEVELS) {
      for (const currency of MONEY_CURRENCY_IDS) {
        for (let seed = 0; seed < 20; seed++) {
          const card = generateShopCard(seeded(seed), null, level, currency);
          assert.ok(card);
          for (const box of INSTRUCTIONS) {
            const layout = layoutShopSheet(card, box);
            assert.equal(layout.rows.length, level.pairCount);
            layout.rows.forEach((row, index) => {
              const picture = { x: row.picture.x, y: row.picture.y, width: row.picture.size, height: row.picture.size };
              assert.ok([picture, row.tag, row.frame].every(inside), `${level.id} ${currency} ${seed}`);
              assert.ok(row.frame.y >= SHOP_SHEET.inset + box + SHOP_SHEET.bandGap);
              assert.ok(picture.x + picture.width < row.tag.x);
              assert.ok(row.tag.x + row.tag.width < row.dotLeft.cx - layout.dotRadius);
              // Room for the child's line: 24 mm of the mockup was too tight (decision 2026-12-31).
              assert.ok(row.dotRight.cx - row.dotLeft.cx >= 30);
              assert.ok(row.dotRight.cx + layout.dotRadius < row.frame.x);
              for (const next of layout.rows.slice(index + 1, index + 2))
                assert.ok(row.frame.y + row.frame.height < next.frame.y);
            });
          }
        }
      }
    }
  });

  void test("an instruction that leaves no room, or starts above the margin, throws", () => {
    const card = generateShopCard(seeded(2), null, shopLevelById("poziom4"), "pln");
    assert.ok(card);
    assert.throws(() => layoutShopSheet(card, 120), /frame/);
    assert.throws(() => layoutShopSheet(card, -40), /margin/);
  });

  void test("pileFits rejects a pile that is too tall and a value the currency does not have", () => {
    const level = shopLevelById("poziom3");
    assert.ok(pileFits([10, 5], "pln", level));
    assert.ok(!pileFits(Array<number>(30).fill(1), "pln", level));
    assert.ok(!pileFits([2], "usd", level));
  });
});
