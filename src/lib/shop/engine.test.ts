// shopSpec and shopEngine: a verified card or an error, never an unchecked card.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { CardExhausted, CardInvariantError, VerifiedCard } from "../card-contract.ts";
import { seeded } from "../count/test-random.ts";
import { MONEY_CURRENCY_IDS } from "../money/currencies.ts";
import type { ShopSettings } from "./card.ts";
import { shopEngine, shopSpec } from "./engine.ts";
import { SHOP_LEVELS } from "./levels.ts";

const SETTINGS: ShopSettings = { level: "poziom2", currency: "pln", colors: false };

void describe("shopEngine", () => {
  void test("a card for every level and currency is verified and frozen", () => {
    for (const currency of MONEY_CURRENCY_IDS) {
      for (const level of SHOP_LEVELS) {
        const settings = { level: level.id, currency, colors: false };
        const verified = shopEngine.generate(settings, seeded(3), null);
        assert.equal(verified.kind, "sklepik");
        assert.deepEqual(shopSpec.problems(verified.card, settings), []);
        assert.equal(verified.key, shopSpec.keyOf(verified.card));
        assert.ok(Object.isFrozen(verified.card));
      }
    }
  });

  void test("running out of attempts is CardExhausted", () => {
    const same = () => 0.5;
    const only = shopEngine.generate(SETTINGS, same, null);
    assert.throws(
      () => shopEngine.generate(SETTINGS, same, only.key),
      (error: unknown) => error instanceof CardExhausted && error.kind === shopSpec.kind,
    );
  });
});

void describe("shopSpec", () => {
  void test("every known bad card is rejected with its expected code", () => {
    assert.deepEqual(
      shopSpec.knownBad.map((bad) => bad.expectedCode),
      ["duplicate-price", "pile-in-own-row", "price-out-of-good", "same-family"],
    );
    for (const bad of shopSpec.knownBad) {
      const codes = shopSpec.problems(bad.card, bad.settings).map((problem) => problem.code);
      assert.deepEqual(codes, [bad.expectedCode], bad.name);
      assert.throws(() => VerifiedCard.require(shopSpec, bad.card, bad.settings), CardInvariantError);
    }
  });

  void test("a card of another currency than the bar is rejected", () => {
    const { card } = shopEngine.generate(SETTINGS, seeded(4), null);
    const codes = shopSpec.problems(card, { ...SETTINGS, currency: "eur" }).map((problem) => problem.code);
    assert.deepEqual(codes, ["settings-mismatch"]);
  });

  void test("the level and the currency are content and the colors are not", () => {
    assert.notEqual(shopSpec.contentKey(SETTINGS), shopSpec.contentKey({ ...SETTINGS, currency: "eur" }));
    assert.notEqual(shopSpec.contentKey(SETTINGS), shopSpec.contentKey({ ...SETTINGS, level: "poziom3" }));
    assert.equal(shopSpec.contentKey(SETTINGS), shopSpec.contentKey({ ...SETTINGS, colors: true }));
  });
});
