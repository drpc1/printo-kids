// Provenance: shop-on-screen (S-84, phase 1). The rules of the on-screen "Sklepik" game (US-62): the line rules are
// shared with "Cienie" (src/lib/connect-play); here the card's answer, on cards from the generator.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { seeded } from "../count/test-random.ts";
import { answerOf, type ShopCard } from "./card.ts";
import { generateShopCard } from "./generate.ts";
import { SHOP_LEVELS, type ShopLevel } from "./levels.ts";
import { canCheck, checkPlay, pressKey, startPlay, tapDot, type ShopPlayState } from "./play.ts";

const sumOf = (pile: readonly number[]): number => pile.reduce((total, value) => total + value, 0);

/** The row of the pile worth each price, worked out from the card itself, not with `answerOf`. */
function rowsByValue(card: ShopCard): number[] {
  return card.goods.map(({ price }) => card.pileOrder.findIndex((pile) => sumOf(card.piles[pile]) === price));
}

function connect(card: ShopCard, rows: readonly number[]): ShopPlayState {
  return rows.reduce(
    (state, row, good) => tapDot(tapDot(state, { side: "good", row: good }), { side: "pile", row }),
    startPlay(card),
  );
}

function cards(level: ShopLevel, count: number): ShopCard[] {
  return Array.from({ length: count }, (_, seed) => {
    const card = generateShopCard(seeded(seed + 1), null, level, "pln");
    assert.ok(card);
    return card;
  });
}

void describe("the rules of the Sklepik game", () => {
  for (const level of SHOP_LEVELS) {
    void test(`${level.id}: the piles worth the prices solve the card`, () => {
      for (const card of cards(level, 20)) {
        const state = connect(card, rowsByValue(card));
        assert.equal(canCheck(state), true);
        assert.equal(checkPlay(state, card).solved, true);
      }
    });

    void test(`${level.id}: two swapped lines mark exactly those two goods`, () => {
      for (const card of cards(level, 20)) {
        const rows = rowsByValue(card);
        [rows[0], rows[1]] = [rows[1], rows[0]];
        const checked = checkPlay(connect(card, rows), card);
        assert.equal(checked.solved, false);
        assert.deepEqual([...checked.wrong].sort(), [0, 1]);
        assert.equal(canCheck(checked), false);
      }
    });

    void test(`${level.id}: lines straight across never solve the card`, () => {
      for (const card of cards(level, 20)) {
        const across = card.goods.map((_, row) => row);
        assert.equal(checkPlay(connect(card, across), card).solved, false);
      }
    });
  }

  // `pileOrder` (the good of each row) and `answerOf` (the row of each good) are the same list on many cards; on a card
  // with five pairs where they differ, taking one for the other must not pass.
  void test("the answer is the row of each good's pile, not the order of the piles", () => {
    const card = cards(SHOP_LEVELS[3], 20).find((candidate) =>
      answerOf(candidate).some((row, good) => row !== candidate.pileOrder[good]),
    );
    assert.ok(card);
    assert.equal(checkPlay(connect(card, rowsByValue(card)), card).solved, true);
    assert.equal(checkPlay(connect(card, card.pileOrder), card).solved, false);
    // Enter checks with the same answer.
    assert.equal(pressKey(connect(card, rowsByValue(card)), card, "Enter").solved, true);
    assert.equal(pressKey(connect(card, card.pileOrder), card, "Enter").solved, false);
  });
});
