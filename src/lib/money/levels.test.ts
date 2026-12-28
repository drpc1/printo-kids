import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { MONEY_CURRENCY_IDS, PIECES, pieceKind } from "./currencies.ts";
import {
  DEFAULT_MONEY_LEVEL_ID,
  MONEY_LEVEL_IDS,
  moneyLevelById,
  moneyLevelDescription,
  moneyLevels,
} from "./levels.ts";
import { MAX_NOTES, MAX_NOTES_WITHOUT_COINS } from "./sheet.ts";
import { levelBarLabel, levelLabel } from "../level-text.ts";

void describe("moneyLevels", () => {
  void test("three levels in order, named without an age, in every currency", () => {
    for (const currency of MONEY_CURRENCY_IDS) {
      const levels = moneyLevels(currency);
      assert.deepEqual(
        levels.map((level) => [
          level.id,
          levelLabel("pl", level.name),
          levelBarLabel("pl", level.name),
          level.currency,
        ]),
        [
          ["latwy", "łatwy", "łatwy", currency],
          ["sredni", "średni", "średni", currency],
          ["trudny", "trudny", "trudny", currency],
        ],
      );
      for (const level of levels) {
        const description = moneyLevelDescription("pl", level);
        assert.ok(description.length > 0);
        assert.ok(!description.includes(" lat"), description);
      }
    }
  });

  void test("the table of the plan: nominals and largest pile per level and currency", () => {
    const rows = (currency: (typeof MONEY_CURRENCY_IDS)[number]) =>
      moneyLevels(currency).map((level) => [level.id, level.nominals, level.maxSum, level.maxPieces]);
    const hard = [1, 2, 5, 10, 20, 50, 100];

    assert.deepEqual(rows("pln"), [
      ["latwy", [1, 2, 5], 10, 5],
      ["sredni", [1, 2, 5], 20, 8],
      ["trudny", hard, 200, 10],
    ]);
    assert.deepEqual(rows("eur"), [
      ["latwy", [1, 2], 10, 5],
      ["sredni", [1, 2, 5], 20, 8],
      ["trudny", hard, 200, 10],
    ]);
    assert.deepEqual(rows("usd"), [
      ["latwy", [1, 5], 10, 5],
      ["sredni", [1, 5, 10], 20, 8],
      ["trudny", [1, 5, 10, 20, 50, 100], 200, 10],
    ]);
    assert.deepEqual(rows("gbp"), [
      ["latwy", [1, 2], 10, 5],
      ["sredni", [1, 2, 5], 20, 8],
      ["trudny", [1, 2, 5, 10, 20, 50], 200, 10],
    ]);
  });

  void test("every nominal of every level is a value of its currency", () => {
    for (const currency of MONEY_CURRENCY_IDS) {
      const values = PIECES[currency].map((piece) => piece.value);
      for (const level of moneyLevels(currency)) {
        assert.ok(
          level.nominals.every((value) => values.includes(value)),
          `${currency} ${level.id}`,
        );
      }
    }
  });

  void test("every level has five rows and its note limit; łatwy never misleads, średni has 2, trudny at least 3", () => {
    for (const currency of MONEY_CURRENCY_IDS) {
      const limit = currency === "usd" ? MAX_NOTES_WITHOUT_COINS : MAX_NOTES;
      assert.deepEqual(
        moneyLevels(currency).map((level) => [
          level.id,
          level.rowCount,
          level.misleadingMin,
          level.misleadingMax,
          level.maxNotes,
        ]),
        [
          ["latwy", 5, 0, 0, limit],
          ["sredni", 5, 2, 2, limit],
          ["trudny", 5, 3, 5, limit],
        ],
      );
    }
  });

  void test("the first level has coins only, except in dollars, which have notes only", () => {
    for (const currency of ["pln", "eur", "gbp"] as const) {
      assert.ok(moneyLevelById("latwy", currency).nominals.every((value) => pieceKind(value, currency) === "coin"));
    }
    assert.deepEqual(moneyLevelById("latwy", "usd").nominals, [1, 5]);
    assert.ok(moneyLevelById("latwy", "usd").nominals.every((value) => pieceKind(value, "usd") === "note"));
  });

  void test("the descriptions name the currency sign", () => {
    assert.equal(
      moneyLevelDescription("pl", moneyLevelById("latwy", "pln")),
      "monety 1, 2 i 5 zł, małe kupki, liczba sztuk nie myli",
    );
    assert.equal(
      moneyLevelDescription("pl", moneyLevelById("sredni", "eur")),
      "monety 1 i 2 €, banknot 5 €, liczba sztuk czasem myli",
    );
    assert.equal(
      moneyLevelDescription("pl", moneyLevelById("latwy", "usd")),
      "banknoty 1 i 5 $, małe kupki, liczba sztuk nie myli",
    );
    assert.equal(
      moneyLevelDescription("pl", moneyLevelById("trudny", "usd")),
      "banknoty do 100 $, liczba sztuk często myli",
    );
    assert.equal(
      moneyLevelDescription("pl", moneyLevelById("trudny", "pln")),
      "monety i banknoty do 100 zł, liczba sztuk często myli",
    );
    assert.equal(
      moneyLevelDescription("pl", moneyLevelById("sredni", "gbp")),
      "monety 1 i 2 £, banknot 5 £, liczba sztuk czasem myli",
    );
  });

  void test("the English descriptions write the sign where English puts it", () => {
    const english = (id: "latwy" | "sredni" | "trudny", currency: "pln" | "eur" | "usd" | "gbp"): string =>
      moneyLevelDescription("en", moneyLevelById(id, currency));
    assert.equal(english("latwy", "pln"), "1, 2 and 5 zł coins, small piles, more pieces never means less money");
    assert.equal(english("sredni", "eur"), "€1 and €2 coins, €5 note, more pieces sometimes means less money");
    assert.equal(english("latwy", "usd"), "$1 and $5 notes, small piles, more pieces never means less money");
    assert.equal(english("trudny", "usd"), "notes up to $100, more pieces often means less money");
    assert.equal(english("trudny", "eur"), "coins and notes up to €100, more pieces often means less money");
    assert.equal(english("trudny", "pln"), "coins and notes up to 100 zł, more pieces often means less money");
    assert.equal(english("sredni", "gbp"), "£1 and £2 coins, £5 note, more pieces sometimes means less money");
    assert.equal(english("trudny", "gbp"), "coins and notes up to £50, more pieces often means less money");
  });

  void test("the German descriptions write the sign after the value, as Polish does", () => {
    const german = (id: "latwy" | "sredni" | "trudny", currency: "pln" | "eur" | "usd" | "gbp"): string =>
      moneyLevelDescription("de", moneyLevelById(id, currency));
    assert.equal(german("latwy", "eur"), "Münzen zu 1 und 2 €, kleine Stapel, die Anzahl täuscht nicht");
    assert.equal(german("sredni", "eur"), "Münzen zu 1 und 2 €, Schein zu 5 €, die Anzahl täuscht manchmal");
    assert.equal(german("trudny", "eur"), "Münzen und Scheine bis 100 €, die Anzahl täuscht oft");
    assert.equal(german("latwy", "usd"), "Scheine zu 1 und 5 $, kleine Stapel, die Anzahl täuscht nicht");
    assert.equal(german("trudny", "usd"), "Scheine bis 100 $, die Anzahl täuscht oft");
  });

  void test("the Spanish descriptions write the sign after the list of values, as Polish does", () => {
    const spanish = (id: "latwy" | "sredni" | "trudny", currency: "pln" | "eur" | "usd" | "gbp"): string =>
      moneyLevelDescription("es", moneyLevelById(id, currency));
    assert.equal(spanish("latwy", "eur"), "monedas de 1 y 2 €, montones pequeños, la cantidad de piezas no engaña");
    assert.equal(spanish("latwy", "pln"), "monedas de 1, 2 y 5 zł, montones pequeños, la cantidad de piezas no engaña");
    assert.equal(spanish("sredni", "eur"), "monedas de 1 y 2 €, billete de 5 €, la cantidad de piezas a veces engaña");
    assert.equal(spanish("trudny", "eur"), "monedas y billetes de hasta 100 €, la cantidad de piezas engaña a menudo");
  });

  void test("the Portuguese descriptions write the sign after the list of values, as Polish does", () => {
    const portuguese = (id: "latwy" | "sredni" | "trudny", currency: "pln" | "eur" | "usd" | "gbp"): string =>
      moneyLevelDescription("pt", moneyLevelById(id, currency));
    assert.equal(portuguese("latwy", "eur"), "moedas de 1 e 2 €, montes pequenos, a quantidade de peças não engana");
    assert.equal(
      portuguese("latwy", "pln"),
      "moedas de 1, 2 e 5 zł, montes pequenos, a quantidade de peças não engana",
    );
    assert.equal(portuguese("sredni", "eur"), "moedas de 1 e 2 €, nota de 5 €, a quantidade de peças às vezes engana");
    assert.equal(portuguese("trudny", "eur"), "moedas e notas até 100 €, a quantidade de peças engana muitas vezes");
  });

  void test("the French descriptions write the sign after the list of values, behind a no-break space", () => {
    const french = (id: "latwy" | "sredni" | "trudny", currency: "pln" | "eur" | "usd" | "gbp"): string =>
      moneyLevelDescription("fr", moneyLevelById(id, currency));
    assert.equal(french("latwy", "eur"), "pièces\u00a0: 1 et 2\u00a0€, petits tas, le nombre de pièces ne trompe pas");
    assert.equal(
      french("sredni", "eur"),
      "pièces\u00a0: 1 et 2\u00a0€, billet\u00a0: 5\u00a0€, le nombre de pièces trompe parfois",
    );
    assert.equal(french("trudny", "eur"), "pièces et billets jusqu’à 100\u00a0€, leur nombre trompe souvent");
  });

  void test("the default is średni and lookups work", () => {
    assert.equal(DEFAULT_MONEY_LEVEL_ID, "sredni");
    assert.deepEqual(MONEY_LEVEL_IDS, ["latwy", "sredni", "trudny"]);
    assert.equal(levelLabel("pl", moneyLevelById("trudny", "pln").name), "trudny");
    assert.throws(() => moneyLevelById("lat5" as never, "pln"));
  });
});
