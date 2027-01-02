// Provenance: shop-on-screen (S-84, phase 1, PRD US-62). The big digits on the colored pictures of "Sklepik" on a phone.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { SHOP_LEVELS, shopNominals } from "../shop/levels.ts";
import { BIG_VALUE, bigValueField } from "./big-values.ts";
import { MONEY_CURRENCY_IDS, pieceKind } from "./currencies.ts";

void describe("the fields of the big digits", () => {
  void test("every value Sklepik pays with has a field shaped like its piece", () => {
    for (const currency of MONEY_CURRENCY_IDS) {
      for (const value of new Set(SHOP_LEVELS.flatMap((level) => shopNominals(level, currency)))) {
        assert.equal(bigValueField(value, currency).kind, pieceKind(value, currency), `${value} ${currency}`);
      }
    }
  });

  void test("a value without a field is an error, not a picture without its digit", () => {
    assert.throws(() => bigValueField(100, "pln"));
  });

  void test("the disc of a coin holds its digit and stays inside the rim", () => {
    for (const currency of MONEY_CURRENCY_IDS) {
      for (const value of [1, 2, 5]) {
        if (currency === "usd" && value === 2) continue;
        const field = bigValueField(value, currency);
        if (field.kind !== "coin") continue;
        assert.ok(field.radius <= 0.33, `${value} ${currency}`);
        assert.ok(2 * field.radius * 11 >= 0.72 * BIG_VALUE.coinFontSize, `${value} ${currency}`);
      }
    }
  });
});
