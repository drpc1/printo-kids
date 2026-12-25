import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES } from "../../i18n/languages.ts";
import { defaultMoneyCurrency, MONEY_CURRENCY_IDS, moneyCurrenciesOf } from "./currencies.ts";

void describe("the currency of a page's language", () => {
  void test("Polish pages start with złoty and English ones with pounds", () => {
    assert.equal(defaultMoneyCurrency("pl"), "pln");
    assert.equal(defaultMoneyCurrency("en"), "gbp");
  });

  void test("every language lists its default currency first and every currency once", () => {
    for (const { id } of LANGUAGES) {
      const ids = moneyCurrenciesOf(id).map((currency) => currency.id);
      assert.equal(ids[0], defaultMoneyCurrency(id));
      assert.deepEqual([...ids].sort(), [...MONEY_CURRENCY_IDS].sort());
    }
    assert.deepEqual(
      moneyCurrenciesOf("en").map((currency) => currency.id),
      ["gbp", "pln", "eur", "usd"],
    );
  });
});
