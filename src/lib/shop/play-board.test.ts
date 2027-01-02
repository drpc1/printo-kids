// Provenance: shop-on-screen (S-84, phase 1). The sizes of the on-screen "Sklepik" board (US-62): every pile fits its
// frame and the parts of a row do not cover each other, upright and wide, without a browser.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { seeded } from "../count/test-random.ts";
import { layoutPile } from "../money/layout.ts";
import { MONEY_SHEET } from "../money/sheet.ts";
import { generateShopCard } from "./generate.ts";
import { shopPileArea } from "./layout.ts";
import { SHOP_LEVELS } from "./levels.ts";
import { shopPlayBoard } from "./play-board.ts";

const CARDS = 250;
const EPSILON = 1e-6;

void describe("the board of the Sklepik game", () => {
  for (const level of SHOP_LEVELS) {
    const board = shopPlayBoard(level, false);
    const area = shopPileArea({ ...board.frame, x: 0, y: 0 }, board.pieceScale);

    for (const currency of ["pln", "eur", "usd", "gbp"] as const) {
      void test(`${level.id} ${currency}: every pile fits its frame`, () => {
        for (let seed = 1; seed <= CARDS; seed++) {
          const card = generateShopCard(seeded(seed), null, level, currency);
          assert.ok(card);
          for (const pile of card.piles) {
            const laid = layoutPile(pile, area.innerWidth, currency);
            assert.ok(laid.height <= area.innerHeight + EPSILON, `${pile.join("+")} is ${laid.height} tall`);
            for (const piece of laid.pieces) {
              assert.ok(piece.x >= -EPSILON && piece.x + piece.width <= area.innerWidth + EPSILON);
            }
          }
        }
      });
    }

    for (const wide of [false, true]) {
      void test(`${level.id} ${wide ? "wide" : "upright"}: the parts of a row do not cover each other`, () => {
        const board = shopPlayBoard(level, wide);
        const half = board.rowHeight / 2;
        const { picture, tag, frame } = board;
        assert.ok(picture.dy - picture.size / 2 >= -half);
        assert.ok(picture.dy + picture.size / 2 <= half);
        if (wide) {
          // Beside the drawing, on the middle of the row.
          assert.ok(picture.x + picture.size <= tag.x);
          assert.equal(tag.dy, 0);
        } else {
          assert.ok(picture.dy + picture.size / 2 <= tag.dy - tag.height / 2 + EPSILON);
        }
        assert.ok(tag.dy + tag.height / 2 <= half);
        assert.ok(tag.x >= -board.margin);
        assert.ok(frame.width <= 160 + EPSILON);
        assert.ok(frame.height <= board.rowHeight - 6 + EPSILON);
        assert.ok(Math.max(picture.x + picture.size, tag.x + tag.width) <= board.fromX - board.dotRadius);
        assert.ok(board.toX + board.dotRadius <= frame.x);
        // The dot stands right beside its frame, not somewhere between the columns.
        assert.ok(frame.x - board.toX <= 2 * board.dotRadius + EPSILON);
        assert.ok(board.fromX + board.dotRadius < board.toX - board.dotRadius);
        assert.equal(board.height, level.pairCount * board.rowHeight);
        assert.equal(frame.x + frame.width, board.width);
      });
    }

    void test(`${level.id}: turning the screen keeps the money and the rows`, () => {
      const wide = shopPlayBoard(level, true);
      assert.equal(wide.pieceScale, board.pieceScale);
      assert.equal(wide.rowHeight, board.rowHeight);
      assert.deepEqual([wide.frame.width, wide.frame.height], [board.frame.width, board.frame.height]);
    });
  }

  void test("Level 1 draws the money bigger than Level 2", () => {
    assert.ok(shopPlayBoard(SHOP_LEVELS[0], false).pieceScale > shopPlayBoard(SHOP_LEVELS[1], false).pieceScale);
    assert.ok(shopPlayBoard(SHOP_LEVELS[0], false).pieceScale * MONEY_SHEET.coinDiameter > 30);
  });
});
