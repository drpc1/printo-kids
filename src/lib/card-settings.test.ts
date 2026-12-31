import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  cardSettingsOf,
  CARD_SETTINGS_IDS,
  defaultCardSettings,
  parseCardSettings,
  parseStoredCards,
  withCardSettings,
  type CardSettingsMap,
} from "./card-settings.ts";
import { CARD_KINDS } from "./cards.ts";
import { LANGUAGES } from "../i18n/languages.ts";
import { effectiveMazeShape, MAZE_SHAPES } from "./maze/shapes.ts";

void describe("defaultCardSettings", () => {
  void test("every card has the defaults its page starts from today", () => {
    assert.deepEqual(defaultCardSettings("pl", "labirynt"), { level: "lat5", shape: "kwadraty" });
    assert.deepEqual(defaultCardSettings("pl", "symetria"), { level: "lat5", colors: false, category: "wszystkie" });
    assert.deepEqual(defaultCardSettings("pl", "sekwencje"), { level: "lat5", colors: false });
    assert.deepEqual(defaultCardSettings("pl", "sudoku"), {
      size: 4,
      level: "latwy",
      symbols: "shapes",
      colors: false,
    });
    assert.deepEqual(defaultCardSettings("pl", "nonogram"), { level: "sredni", category: "wszystkie" });
    assert.deepEqual(defaultCardSettings("pl", "dyktando"), { level: "lat6", category: "wszystkie" });
    assert.deepEqual(defaultCardSettings("pl", "pieniadze"), { level: "sredni", currency: "pln", colors: false });
    assert.deepEqual(defaultCardSettings("en", "pieniadze"), { level: "sredni", currency: "gbp", colors: false });
    assert.deepEqual(defaultCardSettings("de", "pieniadze"), { level: "sredni", currency: "eur", colors: false });
    assert.deepEqual(defaultCardSettings("pl", "niepasuje"), { level: "sredni", colors: false });
    assert.deepEqual(defaultCardSettings("pl", "kopiuj"), { level: "sredni", category: "wszystkie", colors: false });
    assert.deepEqual(defaultCardSettings("pl", "szlaczki"), { level: "poziom2", lines: true });
    assert.deepEqual(defaultCardSettings("pl", "krzyzowka"), { level: "poziom2" });
    assert.deepEqual(defaultCardSettings("pl", "zegar"), { level: "poziom1", mode: "odczytaj", h24: false });
    assert.deepEqual(defaultCardSettings("pl", "kodowanie"), { level: "poziom1", mode: "zapisz" });
    assert.deepEqual(defaultCardSettings("pl", "odnajmniejszego"), { level: "latwy", colors: false });
    assert.deepEqual(defaultCardSettings("pl", "liczby"), { level: "poziom1" });
    assert.deepEqual(defaultCardSettings("pl", "cienie"), { level: "latwy" });
  });

  void test("the number-maze card reads a stored level, drops an unknown one, and stays absent when never stored", () => {
    assert.deepEqual(parseCardSettings({ liczby: { level: "poziom6" } }), { liczby: { level: "poziom6" } });
    assert.deepEqual(parseCardSettings({ liczby: { level: "poziom7" } }), { liczby: { level: "poziom1" } });
    assert.deepEqual(parseCardSettings({ liczby: { level: "latwy" } }), { liczby: { level: "poziom1" } });
    assert.deepEqual(parseCardSettings({ liczby: 3 }), {});
    assert.deepEqual(withCardSettings("pl", {}, "liczby", { level: "poziom4" }), { liczby: { level: "poziom4" } });
  });

  void test("the shadows card reads a stored level, drops an unknown one, and stays absent when never stored", () => {
    assert.deepEqual(parseCardSettings({ cienie: { level: "trudny" } }), { cienie: { level: "trudny" } });
    assert.deepEqual(parseCardSettings({ cienie: { level: "poziom1" } }), { cienie: { level: "latwy" } });
    assert.deepEqual(parseCardSettings({ cienie: 3 }), {});
    assert.deepEqual(withCardSettings("pl", {}, "cienie", { level: "sredni" }), { cienie: { level: "sredni" } });
  });

  void test("the size-order card reads a stored level and colors, drops unknown values, and stays absent when never stored", () => {
    assert.deepEqual(parseCardSettings({ odnajmniejszego: { level: "trudny", colors: true } }), {
      odnajmniejszego: { level: "trudny", colors: true },
    });
    assert.deepEqual(parseCardSettings({ odnajmniejszego: { level: "poziom2", colors: "tak" } }), {
      odnajmniejszego: { level: "latwy", colors: false },
    });
    assert.deepEqual(parseCardSettings({ odnajmniejszego: 3 }), {});
    assert.deepEqual(parseCardSettings({}), {});
  });

  void test('the count card drops unknown values and keeps "Odpowiedź" on a mixed level', () => {
    assert.deepEqual(parseCardSettings({ policz: { level: "poziom3", answerMode: "zakresl", colors: true } }), {
      policz: { level: "poziom3", answerMode: "zakresl", colors: true },
    });
    assert.deepEqual(parseCardSettings({ policz: { level: "latwy", answerMode: "odczytaj", colors: "tak" } }), {
      policz: { level: "poziom1", answerMode: "kropki", colors: false },
    });
    assert.deepEqual(parseCardSettings({ policz: 3 }), {});
    assert.deepEqual(withCardSettings("pl", {}, "policz", { level: "poziom4" }), {
      policz: { level: "poziom4", answerMode: "kropki", colors: false },
    });
  });

  void test("the coding card reads a stored level and mode, and drops an unknown mode (also a clock one)", () => {
    assert.deepEqual(parseCardSettings({ kodowanie: { level: "poziom4", mode: "wykonaj" } }), {
      kodowanie: { level: "poziom4", mode: "wykonaj" },
    });
    assert.deepEqual(parseCardSettings({ kodowanie: { level: "poziom9", mode: "odczytaj" } }), {
      kodowanie: { level: "poziom1", mode: "zapisz" },
    });
    assert.deepEqual(parseCardSettings({ kodowanie: { level: "poziom2", mode: 1 } }), {
      kodowanie: { level: "poziom2", mode: "zapisz" },
    });
    assert.deepEqual(parseCardSettings({ kodowanie: 3 }), {});
    assert.deepEqual(withCardSettings("pl", {}, "kodowanie", { mode: "wykonaj" }), {
      kodowanie: { level: "poziom1", mode: "wykonaj" },
    });
  });

  void test("the clock card reads a stored level, mode and 24 h, drops unknown and non-boolean values, and stays absent when never stored", () => {
    assert.deepEqual(parseCardSettings({ zegar: { level: "poziom4", mode: "polacz", h24: true } }), {
      zegar: { level: "poziom4", mode: "polacz", h24: true },
    });
    assert.deepEqual(parseCardSettings({ zegar: { level: "poziom3", mode: "dorysuj", h24: false } }), {
      zegar: { level: "poziom3", mode: "dorysuj", h24: false },
    });
    assert.deepEqual(parseCardSettings({ zegar: { level: "poziom9", mode: "rysuj", h24: "tak" } }), {
      zegar: { level: "poziom1", mode: "odczytaj", h24: false },
    });
    assert.deepEqual(parseCardSettings({ zegar: { level: "poziom2", mode: 1, h24: 1 } }), {
      zegar: { level: "poziom2", mode: "odczytaj", h24: false },
    });
    assert.deepEqual(parseCardSettings({ zegar: 3 }), {});
    assert.deepEqual(withCardSettings("pl", {}, "zegar", { mode: "dorysuj" }), {
      zegar: { level: "poziom1", mode: "dorysuj", h24: false },
    });
  });

  void test("the math-crossword card reads a stored level, drops an unknown one, and stays absent when never stored", () => {
    assert.deepEqual(parseCardSettings({ krzyzowka: { level: "poziom7" } }), { krzyzowka: { level: "poziom7" } });
    assert.deepEqual(parseCardSettings({ krzyzowka: { level: "lat5" } }), { krzyzowka: { level: "poziom2" } });
    assert.deepEqual(parseCardSettings({ krzyzowka: 3 }), {});
    assert.deepEqual(parseCardSettings({ labirynt: { level: "lat5" } }), {
      labirynt: { level: "lat5", shape: "kwadraty" },
    });
    assert.deepEqual(withCardSettings("pl", {}, "krzyzowka", { level: "poziom5" }), {
      krzyzowka: { level: "poziom5" },
    });
  });

  void test("the pattern-lines card reads a stored level and lines, drops unknown and non-boolean values, and stays absent when never stored", () => {
    assert.deepEqual(parseCardSettings({ szlaczki: { level: "poziom4", lines: false } }), {
      szlaczki: { level: "poziom4", lines: false },
    });
    assert.deepEqual(parseCardSettings({ szlaczki: { level: "lat5", lines: "nie" } }), {
      szlaczki: { level: "poziom2", lines: true },
    });
    assert.deepEqual(parseCardSettings({ szlaczki: { level: "poziom1" } }), {
      szlaczki: { level: "poziom1", lines: true },
    });
    assert.deepEqual(parseCardSettings({ labirynt: { level: "lat5" } }), {
      labirynt: { level: "lat5", shape: "kwadraty" },
    });
    assert.deepEqual(parseCardSettings({ szlaczki: 3 }), {});
  });

  void test("a hidden lines value survives a visit to a level without the switch", () => {
    const off = withCardSettings("pl", {}, "szlaczki", { level: "poziom3", lines: false });
    const second = withCardSettings("pl", off, "szlaczki", { level: "poziom2" });
    assert.equal(second.szlaczki?.lines, false);
    assert.deepEqual(withCardSettings("pl", second, "szlaczki", { level: "poziom3" }).szlaczki, {
      level: "poziom3",
      lines: false,
    });
  });

  void test("the copy-drawing card reads a stored level, category and colors, drops unknown ones, and stays absent when never stored", () => {
    assert.deepEqual(parseCardSettings({ kopiuj: { level: "trudny", category: "zwierzeta", colors: true } }), {
      kopiuj: { level: "trudny", category: "zwierzeta", colors: true },
    });
    assert.deepEqual(parseCardSettings({ kopiuj: { level: "lat5", category: "nie-ma-takiej" } }), {
      kopiuj: { level: "sredni", category: "wszystkie", colors: false },
    });
    assert.deepEqual(parseCardSettings({ kopiuj: { level: "latwy" } }), {
      kopiuj: { level: "latwy", category: "wszystkie", colors: false },
    });
    assert.deepEqual(parseCardSettings({ kopiuj: "x" }), {});
    assert.deepEqual(parseCardSettings({}), {});
  });

  void test("the odd-one-out card reads a stored level, drops an unknown one, and stays absent when never stored", () => {
    assert.deepEqual(parseCardSettings({ niepasuje: { level: "trudny", colors: true } }), {
      niepasuje: { level: "trudny", colors: true },
    });
    assert.deepEqual(parseCardSettings({ niepasuje: { level: "lat5" } }), {
      niepasuje: { level: "sredni", colors: false },
    });
    assert.deepEqual(parseCardSettings({ niepasuje: { level: "latwy", colors: "tak" } }), {
      niepasuje: { level: "latwy", colors: false },
    });
    assert.deepEqual(parseCardSettings({ niepasuje: "x" }), {});
  });

  void test("the money card reads a stored level, drops an unknown one, and stays absent when never stored", () => {
    assert.deepEqual(parseCardSettings({ pieniadze: { level: "latwy" } }), {
      pieniadze: { level: "latwy", colors: false },
    });
    assert.deepEqual(parseCardSettings({ pieniadze: { level: "lat5" } }), {
      pieniadze: { level: "sredni", colors: false },
    });
    assert.deepEqual(parseCardSettings({ pieniadze: { level: "latwy", currency: "pln", colors: true } }), {
      pieniadze: { level: "latwy", currency: "pln", colors: true },
    });
    assert.deepEqual(parseCardSettings({ pieniadze: { level: "latwy", colors: "tak" } }), {
      pieniadze: { level: "latwy", colors: false },
    });
    assert.deepEqual(parseCardSettings({ pieniadze: "x" }), {});
  });

  void test("the money card reads a stored currency and leaves a missing or unknown one out", () => {
    assert.deepEqual(parseCardSettings({ pieniadze: { level: "latwy", currency: "usd", colors: true } }), {
      pieniadze: { level: "latwy", currency: "usd", colors: true },
    });
    assert.deepEqual(parseCardSettings({ pieniadze: { level: "latwy", currency: "gbp" } }), {
      pieniadze: { level: "latwy", currency: "gbp", colors: false },
    });
    assert.deepEqual(parseCardSettings({ pieniadze: { level: "latwy", currency: "chf" } }), {
      pieniadze: { level: "latwy", colors: false },
    });
    assert.deepEqual(parseCardSettings({}), {});
  });

  void test("an old profile without a currency gets the one of the page's language, and only on the bar", () => {
    const old = parseCardSettings({ pieniadze: { level: "trudny", colors: true } });
    assert.deepEqual(cardSettingsOf("pl", old, "pieniadze"), { level: "trudny", currency: "pln", colors: true });
    assert.deepEqual(cardSettingsOf("en", old, "pieniadze"), { level: "trudny", currency: "gbp", colors: true });
    assert.deepEqual(cardSettingsOf("de", old, "pieniadze"), { level: "trudny", currency: "eur", colors: true });
    // Reading it, or saving another card on an English page, does not write a currency nobody chose.
    assert.deepEqual(old, { pieniadze: { level: "trudny", colors: true } });
    assert.deepEqual(withCardSettings("en", old, "sekwencje", { colors: true }).pieniadze, old.pieniadze);
  });

  void test("a stored currency wins over the language of the page", () => {
    for (const currency of ["pln", "eur", "usd", "gbp"] as const) {
      const stored = parseCardSettings({ pieniadze: { level: "latwy", currency } });
      for (const { id: language } of LANGUAGES) {
        assert.equal(cardSettingsOf(language, stored, "pieniadze").currency, currency);
        assert.equal(
          withCardSettings(language, stored, "pieniadze", { level: "trudny" }).pieniadze?.currency,
          currency,
        );
      }
    }
  });

  void test("the settings ids are the catalog ids and each has defaults", () => {
    assert.deepEqual([...CARD_SETTINGS_IDS].sort(), CARD_KINDS.map((kind) => kind.id).sort());
    for (const id of CARD_SETTINGS_IDS) {
      assert.notEqual(defaultCardSettings("pl", id), undefined, id);
    }
  });

  void test("the shop card starts on Level 1 without colors, in the currency of the language", () => {
    assert.deepEqual(defaultCardSettings("pl", "sklepik"), { level: "poziom1", currency: "pln", colors: false });
    assert.deepEqual(defaultCardSettings("en", "sklepik"), { level: "poziom1", currency: "gbp", colors: false });
    assert.deepEqual(defaultCardSettings("de", "sklepik"), { level: "poziom1", currency: "eur", colors: false });
  });

  void test("the shop card keeps a chosen currency of its own and drops unknown values", () => {
    const old = parseCardSettings({ sklepik: { level: "poziom3", colors: true } });
    assert.deepEqual(old, { sklepik: { level: "poziom3", colors: true } });
    assert.equal(cardSettingsOf("en", old, "sklepik").currency, "gbp");

    assert.deepEqual(parseCardSettings({ sklepik: { level: "poziom9", currency: "chf", colors: "tak" } }), {
      sklepik: { level: "poziom1", colors: false },
    });

    const chosen = withCardSettings("pl", {}, "sklepik", { currency: "usd" });
    assert.equal(cardSettingsOf("de", chosen, "sklepik").currency, "usd");
    assert.equal(cardSettingsOf("de", chosen, "pieniadze").currency, "eur");
  });

  void test("a default is a copy, so changing it does not change the next default", () => {
    const money = defaultCardSettings("en", "pieniadze");
    money.level = "trudny";
    assert.equal(defaultCardSettings("pl", "pieniadze").currency, "pln");
    assert.equal(defaultCardSettings("pl", "pieniadze").level, "sredni");
    const first = defaultCardSettings("pl", "symetria");
    first.colors = true;
    assert.equal(defaultCardSettings("pl", "symetria").colors, false);
  });
});

void describe("parseCardSettings", () => {
  void test("anything that is not a record reads as an empty map", () => {
    for (const raw of [undefined, null, "x", 7, [], true]) {
      assert.deepEqual(parseCardSettings(raw), {});
    }
  });

  void test("a card that is absent stays absent, so the page starts from its defaults", () => {
    assert.deepEqual(parseCardSettings({ sekwencje: { level: "lat7" } }), {
      sekwencje: { level: "lat7", colors: false },
    });
  });

  void test("a bad field falls back to its own default and the rest of the card is kept", () => {
    assert.deepEqual(parseCardSettings({ symetria: { level: "lat9", colors: true, category: "kosmos" } }), {
      symetria: { level: "lat5", colors: true, category: "kosmos" },
    });
    assert.deepEqual(parseCardSettings({ dyktando: { level: "lat7", category: "ksztalty" } }), {
      dyktando: { level: "lat7", category: "ksztalty" },
    });
    assert.deepEqual(parseCardSettings({ symetria: { level: "lat7", colors: "tak", category: 3 } }), {
      symetria: { level: "lat7", colors: false, category: "wszystkie" },
    });
    assert.deepEqual(parseCardSettings({ sekwencje: { level: "lat6", colors: "tak" } }), {
      sekwencje: { level: "lat6", colors: false },
    });
  });

  void test("a card that is not a record is dropped", () => {
    assert.deepEqual(parseCardSettings({ nonogram: "x", dyktando: null, sekwencje: [] }), {});
  });

  void test("a level of another card is not accepted: the nonogram takes latwy, sredni, trudny", () => {
    assert.deepEqual(parseCardSettings({ nonogram: { level: "lat5" } }), {
      nonogram: { level: "sredni", category: "wszystkie" },
    });
    assert.deepEqual(parseCardSettings({ dyktando: { level: "lat4" } }), {
      dyktando: { level: "lat6", category: "wszystkie" },
    });
  });

  void test("unknown cards are ignored and the maze is read like any card", () => {
    assert.deepEqual(parseCardSettings({ labirynt: { level: "lat3" }, inne: { a: 1 } }), {
      labirynt: { level: "lat3", shape: "kwadraty" },
    });
  });

  void test("the maze takes only its own levels", () => {
    assert.deepEqual(parseCardSettings({ labirynt: { level: "trudny" } }), {
      labirynt: { level: "lat5", shape: "kwadraty" },
    });
    assert.deepEqual(parseCardSettings({ labirynt: { level: "nastolatek" } }), {
      labirynt: { level: "nastolatek", shape: "kwadraty" },
    });
    assert.deepEqual(parseCardSettings({ labirynt: "x" }), {});
  });

  void test("the maze keeps a stored shape; a missing or unknown one reads as the squares", () => {
    for (const { id } of MAZE_SHAPES) {
      assert.deepEqual(parseCardSettings({ labirynt: { level: "lat6", shape: id } }), {
        labirynt: { level: "lat6", shape: id },
      });
    }
    for (const shape of [undefined, null, "trojkaty", "Serce", 3, {}]) {
      assert.deepEqual(parseCardSettings({ labirynt: { level: "lat6", shape } }), {
        labirynt: { level: "lat6", shape: "kwadraty" },
      });
    }
  });

  void test("a shape Poziom 1 does not offer stays stored and comes back with the next level", () => {
    const heart: CardSettingsMap = { labirynt: { level: "lat4", shape: "serce" } };
    const first = withCardSettings("pl", heart, "labirynt", { level: "lat3" });
    assert.deepEqual(first, { labirynt: { level: "lat3", shape: "serce" } });
    assert.deepEqual(parseCardSettings(JSON.parse(JSON.stringify(first))), first);
    assert.equal(effectiveMazeShape("lat3", "serce"), "kwadraty");
    assert.deepEqual(withCardSettings("pl", first, "labirynt", { level: "lat5" }), {
      labirynt: { level: "lat5", shape: "serce" },
    });
  });

  void test("a full valid map reads back unchanged", () => {
    const map: CardSettingsMap = {
      labirynt: { level: "lat6", shape: "kwadraty" },
      symetria: { level: "lat7", colors: true, category: "zwierzeta" },
      sekwencje: { level: "lat4", colors: false },
      sudoku: { size: 9, level: "trudny", symbols: "digits", colors: false },
      nonogram: { level: "latwy", category: "jedzenie" },
      dyktando: { level: "lat7", category: "budowle" },
    };
    assert.deepEqual(parseCardSettings(JSON.parse(JSON.stringify(map))), map);
  });
});

void describe("sudoku settings are normalized to a state the page can show", () => {
  void test("4×4 has only shapes and keeps the stored level, which the bar hides", () => {
    assert.deepEqual(parseCardSettings({ sudoku: { size: 4, level: "trudny", symbols: "digits", colors: true } }), {
      sudoku: { size: 4, level: "trudny", symbols: "shapes", colors: true },
    });
  });

  void test("digits keep the stored colors, so shapes bring them back as they were", () => {
    assert.deepEqual(parseCardSettings({ sudoku: { size: 6, level: "sredni", symbols: "digits", colors: true } }), {
      sudoku: { size: 6, level: "sredni", symbols: "digits", colors: true },
    });
  });

  void test("6×6 and 9×9 keep their level, symbols and colors", () => {
    assert.deepEqual(parseCardSettings({ sudoku: { size: 9, level: "trudny", symbols: "shapes", colors: true } }), {
      sudoku: { size: 9, level: "trudny", symbols: "shapes", colors: true },
    });
  });

  void test("an unknown size falls back to 4×4", () => {
    assert.deepEqual(parseCardSettings({ sudoku: { size: 5, level: "sredni" } }), {
      sudoku: { size: 4, level: "sredni", symbols: "shapes", colors: false },
    });
  });
});

void describe("withCardSettings and cardSettingsOf", () => {
  void test("a patch on a card the map does not have starts from the defaults", () => {
    const next = withCardSettings("pl", {}, "nonogram", { level: "trudny" });
    assert.deepEqual(next, { nonogram: { level: "trudny", category: "wszystkie" } });
  });

  void test("a patch keeps the other fields and the other cards, and does not change the input", () => {
    const map: CardSettingsMap = {
      symetria: { level: "lat6", colors: true, category: "kosmos" },
      sekwencje: { level: "lat4", colors: false },
    };
    const next = withCardSettings("pl", map, "symetria", { level: "lat7" });
    assert.deepEqual(next, {
      symetria: { level: "lat7", colors: true, category: "kosmos" },
      sekwencje: { level: "lat4", colors: false },
    });
    assert.deepEqual(map.symetria, { level: "lat6", colors: true, category: "kosmos" });
  });

  void test("a sudoku patch that makes an impossible state is normalized", () => {
    const map: CardSettingsMap = { sudoku: { size: 9, level: "trudny", symbols: "shapes", colors: true } };
    assert.deepEqual(withCardSettings("pl", map, "sudoku", { size: 4 }).sudoku, {
      size: 4,
      level: "trudny",
      symbols: "shapes",
      colors: true,
    });
    assert.deepEqual(withCardSettings("pl", map, "sudoku", { symbols: "digits" }).sudoku, {
      size: 9,
      level: "trudny",
      symbols: "digits",
      colors: true,
    });
  });

  void test("cardSettingsOf returns the stored settings or the defaults", () => {
    assert.deepEqual(cardSettingsOf("pl", {}, "dyktando"), defaultCardSettings("pl", "dyktando"));
    assert.deepEqual(cardSettingsOf("pl", { dyktando: { level: "lat7", category: "jedzenie" } }, "dyktando"), {
      level: "lat7",
      category: "jedzenie",
    });
  });
});

void describe("the symbols of a sudoku card", () => {
  void test("only shapes and digits are accepted; any other value falls back to shapes", () => {
    const read = (symbols: unknown): unknown =>
      (
        parseCardSettings({ sudoku: { size: 6, level: "sredni", symbols, colors: false } }).sudoku as {
          symbols: unknown;
        }
      ).symbols;

    assert.equal(read("digits"), "digits");
    assert.equal(read("shapes"), "shapes");
    assert.equal(read("hexagons"), "shapes");
    assert.equal(read(""), "shapes");
    assert.equal(read(6), "shapes");
    assert.equal(read(null), "shapes");
  });
});

void describe("parseStoredCards", () => {
  void test("a record without cards and without a level reads as an empty map", () => {
    assert.deepEqual(parseStoredCards({}), {});
    for (const raw of [undefined, null, "x", 7, []]) {
      assert.deepEqual(parseStoredCards(raw), {});
    }
  });

  void test("the legacy level becomes the maze card and the other cards stay", () => {
    assert.deepEqual(parseStoredCards({ level: "lat6" }), { labirynt: { level: "lat6", shape: "kwadraty" } });
    assert.deepEqual(parseStoredCards({ level: "lat6", cards: { sekwencje: { level: "lat7" } } }), {
      sekwencje: { level: "lat7", colors: false },
      labirynt: { level: "lat6", shape: "kwadraty" },
    });
  });

  void test("a missing, unknown or non-string legacy level creates no maze card", () => {
    assert.deepEqual(parseStoredCards({ level: "lat9" }), {});
    assert.deepEqual(parseStoredCards({ level: 6 }), {});
    assert.deepEqual(parseStoredCards({ level: "trudny" }), {});
  });

  void test("a valid cards.labirynt wins over the legacy level", () => {
    assert.deepEqual(parseStoredCards({ level: "lat6", cards: { labirynt: { level: "lat3" } } }), {
      labirynt: { level: "lat3", shape: "kwadraty" },
    });
  });

  void test("a cards.labirynt with a bad level takes a valid legacy level, then the default", () => {
    assert.deepEqual(parseStoredCards({ level: "lat6", cards: { labirynt: { level: "lat9" } } }), {
      labirynt: { level: "lat6", shape: "kwadraty" },
    });
    assert.deepEqual(parseStoredCards({ level: "lat9", cards: { labirynt: { level: "lat9" } } }), {
      labirynt: { level: "lat5", shape: "kwadraty" },
    });
  });

  void test("a legacy level does not erase the shape stored next to a bad level", () => {
    assert.deepEqual(parseStoredCards({ level: "lat6", cards: { labirynt: { level: "lat9", shape: "kolo" } } }), {
      labirynt: { level: "lat6", shape: "kolo" },
    });
    assert.deepEqual(parseStoredCards({ level: "lat6", cards: { labirynt: { shape: "gwiazda" } } }), {
      labirynt: { level: "lat6", shape: "kwadraty" },
    });
  });

  void test("garbage in cards is ignored and the legacy level still counts", () => {
    assert.deepEqual(parseStoredCards({ level: "lat4", cards: 7 }), { labirynt: { level: "lat4", shape: "kwadraty" } });
  });
});
