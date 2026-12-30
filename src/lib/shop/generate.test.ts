// The generator on many seeds: every level in every currency, within the time budget of a card.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { seeded } from "../count/test-random.ts";
import { cpuClock } from "../cpu-clock.ts";
import { MONEY_CURRENCY_IDS } from "../money/currencies.ts";
import { shopCardKey, shopCardProblems, type ShopCard } from "./card.ts";
import { generateShopCard, legalPiles } from "./generate.ts";
import { goodOfPicture } from "./goods.ts";
import { SHOP_LEVELS, shopLevelById } from "./levels.ts";

const SEEDS = 500;
const sumOf = (pile: readonly number[]): number => pile.reduce((total, value) => total + value, 0);

const drawn = new Map<string, ShopCard[]>();
let slowest = 0;
for (const level of SHOP_LEVELS) {
  for (const currency of MONEY_CURRENCY_IDS) {
    drawn.set(
      `${level.id} ${currency}`,
      Array.from({ length: SEEDS }, (_, seed) => {
        const start = cpuClock();
        const card = generateShopCard(seeded(seed), null, level, currency);
        slowest = Math.max(slowest, cpuClock() - start);
        assert.ok(card, `${level.id} ${currency} seed ${seed}: no card`);
        return card;
      }),
    );
  }
}

void describe("generateShopCard", () => {
  void test(`a card takes less than 5 s of CPU time on ${SEEDS} seeds of every level and currency`, () => {
    assert.ok(slowest < 5000, `${slowest} ms`);
  });

  void test("every card keeps the rules, with different prices inside the ranges", () => {
    for (const [name, cards] of drawn) {
      for (const card of cards) {
        const level = shopLevelById(card.levelId);
        assert.deepEqual(shopCardProblems(card, level), [], name);
        const prices = card.goods.map(({ price }) => price);
        assert.equal(new Set(prices).size, level.pairCount, name);
        for (const { pictureId, price } of card.goods) {
          const range = goodOfPicture(pictureId)?.prices[card.currency] ?? [0, 0];
          assert.ok(price >= range[0] && price <= range[1], `${name}: ${pictureId} ${price}`);
        }
      }
    }
  });

  void test("the lowest and highest price of each level appear", () => {
    for (const level of SHOP_LEVELS) {
      for (const currency of MONEY_CURRENCY_IDS) {
        const prices = new Set(
          (drawn.get(`${level.id} ${currency}`) ?? []).flatMap((card) => card.goods.map(({ price }) => price)),
        );
        assert.ok(prices.has(level.minPrice), `${level.id} ${currency}: no ${level.minPrice}`);
        assert.ok(prices.has(level.maxPrice), `${level.id} ${currency}: no ${level.maxPrice}`);
      }
    }
  });

  void test("39 and 49 dollars have no pile and never appear", () => {
    const sums = new Set(legalPiles(shopLevelById("poziom4"), "usd").map(sumOf));
    assert.ok(!sums.has(39) && !sums.has(49));
    for (const card of drawn.get("poziom4 usd") ?? []) {
      assert.ok(card.goods.every(({ price }) => price !== 39 && price !== 49));
    }
  });

  void test("on Level 1 a pile is ones or one piece, and in dollars there is always a 5", () => {
    for (const currency of MONEY_CURRENCY_IDS) {
      for (const card of drawn.get(`poziom1 ${currency}`) ?? []) {
        assert.ok(card.piles.every((pile) => pile.length === 1 || pile.every((value) => value === 1)));
        if (currency === "usd") assert.ok(card.piles.some((pile) => pile.length === 1 && pile[0] === 5));
      }
    }
  });

  void test("the next card differs from the previous one, and no draw at all gives null", () => {
    const level = shopLevelById("poziom2");
    const first = generateShopCard(seeded(7), null, level, "pln");
    assert.ok(first);
    const second = generateShopCard(seeded(7), shopCardKey(first), level, "pln");
    assert.ok(second);
    assert.notEqual(shopCardKey(second), shopCardKey(first));
    // A source that never varies draws one card; asking for another one runs out of attempts.
    const only = generateShopCard(() => 0.5, null, level, "pln");
    assert.equal(
      generateShopCard(() => 0.5, only ? shopCardKey(only) : null, level, "pln"),
      null,
    );
  });
});
