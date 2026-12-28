import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES } from "../../i18n/languages.ts";
import { defaultMoneyCurrency, MONEY_CURRENCY_IDS, moneyCurrenciesOf } from "./currencies.ts";

void describe("the currency of a page's language", () => {
  void test("Polish pages start with złoty, English ones with pounds, German, Spanish, Portuguese and French ones with euros", () => {
    assert.equal(defaultMoneyCurrency("pl"), "pln");
    assert.equal(defaultMoneyCurrency("en"), "gbp");
    assert.equal(defaultMoneyCurrency("de"), "eur");
    assert.equal(defaultMoneyCurrency("es"), "eur");
    assert.equal(defaultMoneyCurrency("pt"), "eur");
    assert.equal(defaultMoneyCurrency("fr"), "eur");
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
    assert.deepEqual(
      moneyCurrenciesOf("de").map((currency) => currency.id),
      ["eur", "pln", "usd", "gbp"],
    );
  });
});
