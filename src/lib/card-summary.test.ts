import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES, type LanguageId } from "../i18n/languages.ts";
import { defaultCardSettings, type CardSettingsMap } from "./card-settings.ts";
import { cardSummaries, profileCardGroups, splitCardSummaries } from "./card-summary.ts";
import { CARD_KINDS, cardsInCatalogOrder } from "./cards.ts";
import type { ChildProfile } from "./child-profiles.ts";
import type { LevelId } from "./maze/levels.ts";
import type { MazeShapeId } from "./maze/shapes.ts";
import { defaultMoneyCurrency, MONEY_CURRENCIES, type MoneyCurrencyId } from "./money/currencies.ts";

function profile(level: LevelId | null, cards: CardSettingsMap = {}): ChildProfile {
  const withMaze: CardSettingsMap = level === null ? cards : { labirynt: { level, shape: "kwadraty" }, ...cards };
  return { id: "p1", name: "Ania", character: "none", cards: withMaze };
}

function byId(summaries: ReturnType<typeof cardSummaries>, id: string) {
  const found = summaries.find((summary) => summary.id === id);
  assert.ok(found, `summary for ${id}`);
  return found;
}

void describe("cardSummaries", () => {
  void test("a remembered Boże Narodzenie reads as Wszystkie outside its window and stays with the right date", () => {
    const saved = { symetria: { level: "lat5", colors: false, category: "boze-narodzenie" } } as const;
    const detail = (today?: Date) => byId(cardSummaries("pl", profile("lat5", saved), today), "symetria").detail;
    assert.match(detail(), /Boże Narodzenie/);
    assert.match(detail(new Date(2026, 11, 10)), /Boże Narodzenie/);
    assert.match(detail(new Date(2027, 1, 10)), /Wszystkie/);
    assert.doesNotMatch(detail(new Date(2027, 1, 10)), /Boże Narodzenie/);
  });

  void test("lists every card in catalog order with their pages", () => {
    const summaries = cardSummaries("pl", profile("lat5"));
    assert.deepEqual(
      summaries.map((summary) => [summary.id, summary.href]),
      cardsInCatalogOrder("pl").map((kind) => [kind.id, `/pl${kind.href}`]),
    );
  });

  void test("the links lead to the card in the given language", () => {
    assert.equal(byId(cardSummaries("en", profile("lat5")), "labirynt").href, "/en/maze");
    assert.equal(byId(profileCardGroups("en", profile("lat5")).defaults, "sudoku").href, "/en/sudoku");
  });

  void test("the titles and their order follow the given language", () => {
    const summaries = cardSummaries("en", profile("lat5"));
    assert.deepEqual(
      summaries.map((summary) => summary.id),
      cardsInCatalogOrder("en").map((kind) => kind.id),
    );
    assert.equal(byId(summaries, "labirynt").title, "Maze");
    assert.equal(summaries[0]?.title, "Clock");
  });

  void test("the badges and details follow the given language", () => {
    const saved = {
      symetria: { level: "lat5", colors: true, category: "zwierzeta" },
      sudoku: { size: 9, level: "latwy", symbols: "shapes", colors: true },
      pieniadze: { level: "sredni", currency: "eur", colors: false },
      szlaczki: { level: "poziom3", lines: false },
    } as const;
    const summaries = cardSummaries("en", profile("lat5", saved));
    const shown = (id: string) => [byId(summaries, id).badge, byId(summaries, id).detail];

    assert.deepEqual(shown("labirynt"), ["level 3", "Level 3"]);
    assert.deepEqual(shown("symetria"), ["level 2", "Level 2 · colours · Animals"]);
    assert.deepEqual(shown("sudoku"), ["9×9 · easy", "9×9 · easy · shapes · colours"]);
    assert.deepEqual(shown("pieniadze"), ["medium", "medium · €"]);
    assert.deepEqual(shown("szlaczki"), ["level 3", "Level 3 · no lines"]);
    assert.deepEqual(shown("zegar"), [null, "default"]);

    const digits = cardSummaries("en", profile(null, { sudoku: { ...saved.sudoku, size: 6, symbols: "digits" } }));
    assert.equal(byId(digits, "sudoku").detail, "6×6 · easy · numbers");
  });

  void test("the maze row names the shape the card is drawn in, and not the squares", () => {
    const detail = (level: LevelId, shape: MazeShapeId) =>
      byId(cardSummaries("pl", profile(null, { labirynt: { level, shape } })), "labirynt").detail;
    assert.equal(detail("lat5", "serce"), "Poziom 3 · Serce");
    assert.equal(detail("lat5", "kwadraty"), "Poziom 3");
    assert.equal(detail("lat3", "plaster"), "Poziom 1 · Plaster miodu");
    // Poziom 1 does not offer the heart, so its card is made of squares.
    assert.equal(detail("lat3", "serce"), "Poziom 1");
  });

  void test("the sign of the money card is left out only for the default currency of the page's language", () => {
    const detail = (language: LanguageId, currency?: MoneyCurrencyId) =>
      byId(
        cardSummaries(language, profile("lat5", { pieniadze: { level: "sredni", currency, colors: false } })),
        "pieniadze",
      ).detail;
    assert.equal(detail("pl", "pln"), "średni");
    assert.equal(detail("pl", "gbp"), "średni · £");
    assert.equal(detail("en", "gbp"), "medium");
    assert.equal(detail("en", "pln"), "medium · zł");
    assert.equal(detail("de", "eur"), "mittel");
    assert.equal(detail("de", "pln"), "mittel · zł");
    assert.equal(detail("pl"), "średni");
    assert.equal(detail("en"), "medium");
    assert.equal(detail("de"), "mittel");
    for (const { id: language } of LANGUAGES) {
      for (const { id, barLabel } of MONEY_CURRENCIES) {
        const shown = detail(language, id).endsWith(` · ${barLabel}`);
        assert.equal(shown, id !== defaultMoneyCurrency(language), `${language} ${id}`);
      }
    }
  });

  void test("a profile with only a maze level shows it and the rest as defaults", () => {
    const summaries = cardSummaries("pl", profile("lat6"));
    assert.deepEqual(byId(summaries, "labirynt"), {
      id: "labirynt",
      title: "Labirynt",
      href: "/pl/maze",
      used: true,
      badge: "poz. 4",
      detail: "Poziom 4",
    });
    for (const summary of summaries.filter((candidate) => candidate.id !== "labirynt")) {
      assert.equal(summary.used, false, summary.id);
      assert.equal(summary.badge, null, summary.id);
      assert.equal(summary.detail, "domyślne", summary.id);
    }
  });

  void test("a profile without a maze entry still counts the maze as used, at the default level", () => {
    const maze = byId(cardSummaries("pl", profile(null)), "labirynt");
    assert.equal(maze.used, true);
    assert.equal(maze.badge, "poz. 3");
    assert.equal(maze.detail, "Poziom 3");
  });

  void test("a profile that used cards shows the level on the badge and every setting in the detail", () => {
    const summaries = cardSummaries(
      "pl",
      profile("lat6", {
        symetria: { level: "lat6", colors: true, category: "wszystkie" },
        nonogram: { level: "sredni", category: "zwierzeta" },
        sudoku: { size: 6, level: "sredni", symbols: "shapes", colors: false },
      }),
    );
    const symmetry = byId(summaries, "symetria");
    assert.equal(symmetry.badge, "poz. 3");
    assert.equal(symmetry.detail, "Poziom 3 · kolory · Wszystkie");
    const nonogram = byId(summaries, "nonogram");
    assert.equal(nonogram.badge, "średni");
    assert.equal(nonogram.detail, "średni · Zwierzęta");
    const sudoku = byId(summaries, "sudoku");
    assert.equal(sudoku.badge, "6×6 · średni");
    assert.equal(sudoku.detail, "6×6 · średni · kształty");
    assert.equal(byId(summaries, "sekwencje").used, false);
    assert.equal(byId(summaries, "dyktando").badge, null);
  });

  void test("the Kształty category shows its label in the detail", () => {
    const summaries = cardSummaries("pl", profile("lat6", { nonogram: { level: "trudny", category: "ksztalty" } }));
    assert.equal(byId(summaries, "nonogram").detail, "trudny · Kształty");
  });

  void test("the symmetry colors appear only when they are on", () => {
    const off = byId(
      cardSummaries("pl", profile("lat5", { symetria: { level: "lat5", colors: false, category: "wszystkie" } })),
      "symetria",
    );
    assert.equal(off.detail, "Poziom 2 · Wszystkie");
  });

  void test("the sequence colors appear only when they are on", () => {
    const off = byId(
      cardSummaries("pl", profile("lat5", { sekwencje: { level: "lat5", colors: false } })),
      "sekwencje",
    );
    assert.equal(off.badge, "poz. 2");
    assert.equal(off.detail, "Poziom 2");
    const on = byId(cardSummaries("pl", profile("lat5", { sekwencje: { level: "lat5", colors: true } })), "sekwencje");
    assert.equal(on.badge, "poz. 2");
    assert.equal(on.detail, "Poziom 2 · kolory");
  });

  void test("the money card shows its named level and is unused until the profile chose one", () => {
    const fresh = cardSummaries("pl", profile("lat5"));
    assert.equal(byId(fresh, "pieniadze").used, false);
    assert.equal(byId(fresh, "pieniadze").badge, null);
    assert.equal(byId(fresh, "pieniadze").title, "Kto ma więcej");
    assert.equal(byId(fresh, "pieniadze").href, "/pl/money");

    const chosen = byId(
      cardSummaries("pl", profile("lat5", { pieniadze: { level: "latwy", currency: "pln", colors: false } })),
      "pieniadze",
    );
    assert.equal(chosen.used, true);
    assert.equal(chosen.badge, "łatwy");
    assert.equal(chosen.detail, "łatwy");

    const colored = byId(
      cardSummaries("pl", profile("lat5", { pieniadze: { level: "latwy", currency: "pln", colors: true } })),
      "pieniadze",
    );
    assert.equal(colored.detail, "łatwy · kolory");

    const euro = byId(
      cardSummaries("pl", profile("lat5", { pieniadze: { level: "sredni", currency: "eur", colors: true } })),
      "pieniadze",
    );
    assert.equal(euro.detail, "średni · € · kolory");
    const dollars = byId(
      cardSummaries("pl", profile("lat5", { pieniadze: { level: "sredni", currency: "usd", colors: false } })),
      "pieniadze",
    );
    assert.equal(dollars.detail, "średni · $");
  });

  void test("the odd-one-out card shows its named level and colors, and is unused until the profile chose one", () => {
    const fresh = cardSummaries("pl", profile("lat5"));
    assert.equal(byId(fresh, "niepasuje").used, false);
    assert.equal(byId(fresh, "niepasuje").badge, null);
    assert.equal(byId(fresh, "niepasuje").title, "Który nie pasuje");
    assert.equal(byId(fresh, "niepasuje").href, "/pl/odd-one-out");

    const chosen = byId(
      cardSummaries("pl", profile("lat5", { niepasuje: { level: "trudny", colors: false } })),
      "niepasuje",
    );
    assert.equal(chosen.used, true);
    assert.equal(chosen.badge, "trudny");
    assert.equal(chosen.detail, "trudny");

    const colored = byId(
      cardSummaries("pl", profile("lat5", { niepasuje: { level: "latwy", colors: true } })),
      "niepasuje",
    );
    assert.equal(colored.detail, "łatwy · kolory");
  });

  void test("the copy-drawing card shows its named level and category, and is unused until the profile chose one", () => {
    const fresh = cardSummaries("pl", profile("lat5"));
    assert.equal(byId(fresh, "kopiuj").used, false);
    assert.equal(byId(fresh, "kopiuj").badge, null);
    assert.equal(byId(fresh, "kopiuj").title, "Skopiuj obrazek");
    assert.equal(byId(fresh, "kopiuj").href, "/pl/copy-drawing");

    const chosen = byId(
      cardSummaries("pl", profile("lat5", { kopiuj: { level: "trudny", category: "zwierzeta", colors: false } })),
      "kopiuj",
    );
    assert.equal(chosen.used, true);
    assert.equal(chosen.badge, "trudny");
    assert.equal(chosen.detail, "trudny · Zwierzęta");

    const colored = byId(
      cardSummaries("pl", profile("lat5", { kopiuj: { level: "trudny", category: "zwierzeta", colors: true } })),
      "kopiuj",
    );
    assert.equal(colored.detail, "trudny · kolory · Zwierzęta");
  });

  void test("the pattern-lines card shows its numbered level and says 'bez linii' only where the switch exists", () => {
    const fresh = cardSummaries("pl", profile("lat5"));
    assert.equal(byId(fresh, "szlaczki").used, false);
    assert.equal(byId(fresh, "szlaczki").badge, null);
    assert.equal(byId(fresh, "szlaczki").title, "Szlaczki");
    assert.equal(byId(fresh, "szlaczki").href, "/pl/patterns");

    const lined = byId(
      cardSummaries("pl", profile("lat5", { szlaczki: { level: "poziom3", lines: true } })),
      "szlaczki",
    );
    assert.equal(lined.badge, "poz. 3");
    assert.equal(lined.detail, "Poziom 3");
    const bare = byId(
      cardSummaries("pl", profile("lat5", { szlaczki: { level: "poziom4", lines: false } })),
      "szlaczki",
    );
    assert.equal(bare.detail, "Poziom 4 · bez linii");
    const hidden = byId(
      cardSummaries("pl", profile("lat5", { szlaczki: { level: "poziom2", lines: false } })),
      "szlaczki",
    );
    assert.equal(hidden.badge, "poz. 2");
    assert.equal(hidden.detail, "Poziom 2");
  });

  void test("the math-crossword card shows its numbered level and nothing else", () => {
    const fresh = byId(cardSummaries("pl", profile("lat5")), "krzyzowka");
    assert.equal(fresh.used, false);
    assert.equal(fresh.badge, null);
    assert.equal(fresh.title, "Krzyżówka matematyczna");
    assert.equal(fresh.href, "/pl/math-crossword");

    const used = byId(cardSummaries("pl", profile("lat5", { krzyzowka: { level: "poziom6" } })), "krzyzowka");
    assert.equal(used.badge, "poz. 6");
    assert.equal(used.detail, "Poziom 6");
  });

  void test("the clock card shows its numbered level, always the mode, and 24 h only when it is on", () => {
    const fresh = byId(cardSummaries("pl", profile("lat5")), "zegar");
    assert.equal(fresh.used, false);
    assert.equal(fresh.badge, null);
    assert.equal(fresh.title, "Zegar");
    assert.equal(fresh.href, "/pl/clock");

    const plain = byId(
      cardSummaries("pl", profile("lat5", { zegar: { level: "poziom1", mode: "odczytaj", h24: false } })),
      "zegar",
    );
    assert.equal(plain.badge, "poz. 1");
    assert.equal(plain.detail, "Poziom 1 · Odczytaj");

    const day = byId(
      cardSummaries("pl", profile("lat5", { zegar: { level: "poziom4", mode: "polacz", h24: true } })),
      "zegar",
    );
    assert.equal(day.badge, "poz. 4");
    assert.equal(day.detail, "Poziom 4 · Połącz · 24 h");
  });

  void test("the coding card shows its numbered level and always the mode", () => {
    const fresh = byId(cardSummaries("pl", profile("lat5")), "kodowanie");
    assert.equal(fresh.used, false);
    assert.equal(fresh.badge, null);
    assert.equal(fresh.title, "Kodowanie");
    assert.equal(fresh.href, "/pl/coding");

    const plain = byId(
      cardSummaries("pl", profile("lat5", { kodowanie: { level: "poziom1", mode: "zapisz" } })),
      "kodowanie",
    );
    assert.equal(plain.badge, "poz. 1");
    assert.equal(plain.detail, "Poziom 1 · Zapisz");

    const follow = byId(
      cardSummaries("pl", profile("lat5", { kodowanie: { level: "poziom4", mode: "wykonaj" } })),
      "kodowanie",
    );
    assert.equal(follow.badge, "poz. 4");
    assert.equal(follow.detail, "Poziom 4 · Wykonaj");
  });

  void test("the size-order card shows its named level and colors, and is unused until the profile chose one", () => {
    const fresh = byId(cardSummaries("pl", profile("lat5")), "odnajmniejszego");
    assert.equal(fresh.used, false);
    assert.equal(fresh.badge, null);
    assert.equal(fresh.title, "Od najmniejszego");
    assert.equal(fresh.href, "/pl/size-order");

    const plain = byId(
      cardSummaries("pl", profile("lat5", { odnajmniejszego: { level: "sredni", colors: false } })),
      "odnajmniejszego",
    );
    assert.equal(plain.badge, "średni");
    assert.equal(plain.detail, "średni");
    const colored = byId(
      cardSummaries("pl", profile("lat5", { odnajmniejszego: { level: "trudny", colors: true } })),
      "odnajmniejszego",
    );
    assert.equal(colored.detail, "trudny · kolory");
  });

  void test('the count card shows its level, "Odpowiedź" on the row levels and colors', () => {
    const fresh = byId(cardSummaries("pl", profile("lat5")), "policz");
    assert.equal(fresh.used, false);
    assert.equal(fresh.href, "/pl/count");

    const rows = byId(
      cardSummaries("pl", profile("lat5", { policz: { level: "poziom1", answerMode: "kropki", colors: false } })),
      "policz",
    );
    assert.equal(rows.badge, "poz. 1");
    assert.equal(rows.detail, "Poziom 1 · Narysuj kropki");

    // The mixed levels have no choice of answer, so the remembered one is not listed.
    const mixed = byId(
      cardSummaries("pl", profile("lat5", { policz: { level: "poziom3", answerMode: "zakresl", colors: true } })),
      "policz",
    );
    assert.equal(mixed.detail, "Poziom 3 · kolory");
  });

  void test("the number-maze card shows its numbered level and nothing else, and is unused until the profile chose one", () => {
    const fresh = byId(cardSummaries("pl", profile("lat5")), "liczby");
    assert.equal(fresh.used, false);
    assert.equal(fresh.badge, null);
    assert.equal(fresh.title, "Labirynt liczbowy");
    assert.equal(fresh.href, "/pl/number-maze");

    const used = byId(cardSummaries("pl", profile("lat5", { liczby: { level: "poziom4" } })), "liczby");
    assert.equal(used.badge, "poz. 4");
    assert.equal(used.detail, "Poziom 4");
  });

  void test("the shadows card shows its level and nothing else, and is unused until the profile chose one", () => {
    const fresh = byId(cardSummaries("pl", profile("lat5")), "cienie");
    assert.equal(fresh.used, false);
    assert.equal(fresh.badge, null);
    assert.equal(fresh.title, "Cienie");
    assert.equal(fresh.href, "/pl/shadows");

    const used = byId(cardSummaries("pl", profile("lat5", { cienie: { level: "trudny" } })), "cienie");
    assert.equal(used.badge, "poz. 3");
    assert.equal(used.detail, "Poziom 3");
  });

  void test("the shop card shows its level, a currency other than the default and colors", () => {
    const fresh = byId(cardSummaries("pl", profile("lat5")), "sklepik");
    assert.equal(fresh.used, false);
    assert.equal(fresh.title, "Sklepik");
    assert.equal(fresh.href, "/pl/shop");

    const plain = byId(
      cardSummaries("pl", profile("lat5", { sklepik: { level: "poziom1", currency: "pln", colors: false } })),
      "sklepik",
    );
    assert.equal(plain.badge, "poz. 1");
    assert.equal(plain.detail, "Poziom 1");

    const euro = byId(
      cardSummaries("pl", profile("lat5", { sklepik: { level: "poziom4", currency: "eur", colors: true } })),
      "sklepik",
    );
    assert.equal(euro.detail, "Poziom 4 · € · kolory");
  });

  void test("sudoku 4×4 has no level and no symbol choice", () => {
    const four = byId(
      cardSummaries("pl", profile("lat5", { sudoku: { size: 4, level: "trudny", symbols: "digits", colors: true } })),
      "sudoku",
    );
    assert.equal(four.badge, "4×4");
    assert.equal(four.detail, "4×4");
  });

  void test("sudoku with digits has no colors; with shapes the colors show", () => {
    const digits = byId(
      cardSummaries("pl", profile("lat5", { sudoku: { size: 9, level: "trudny", symbols: "digits", colors: true } })),
      "sudoku",
    );
    assert.equal(digits.badge, "9×9 · trudny");
    assert.equal(digits.detail, "9×9 · trudny · cyfry");
    const shapes = byId(
      cardSummaries("pl", profile("lat5", { sudoku: { size: 9, level: "latwy", symbols: "shapes", colors: true } })),
      "sudoku",
    );
    assert.equal(shapes.detail, "9×9 · łatwy · kształty · kolory");
  });
});

/** One entry per card in CARD_KINDS. A new card needs an entry here and a branch in `summaryParts`. */
const SAVED_SETTINGS: Readonly<Record<string, CardSettingsMap>> = {
  labirynt: { labirynt: defaultCardSettings("pl", "labirynt") },
  symetria: { symetria: defaultCardSettings("pl", "symetria") },
  sekwencje: { sekwencje: defaultCardSettings("pl", "sekwencje") },
  sudoku: { sudoku: defaultCardSettings("pl", "sudoku") },
  nonogram: { nonogram: defaultCardSettings("pl", "nonogram") },
  dyktando: { dyktando: defaultCardSettings("pl", "dyktando") },
  pieniadze: { pieniadze: defaultCardSettings("pl", "pieniadze") },
  niepasuje: { niepasuje: defaultCardSettings("pl", "niepasuje") },
  kopiuj: { kopiuj: defaultCardSettings("pl", "kopiuj") },
  szlaczki: { szlaczki: defaultCardSettings("pl", "szlaczki") },
  krzyzowka: { krzyzowka: defaultCardSettings("pl", "krzyzowka") },
  zegar: { zegar: defaultCardSettings("pl", "zegar") },
  kodowanie: { kodowanie: defaultCardSettings("pl", "kodowanie") },
  odnajmniejszego: { odnajmniejszego: defaultCardSettings("pl", "odnajmniejszego") },
  liczby: { liczby: defaultCardSettings("pl", "liczby") },
  cienie: { cienie: defaultCardSettings("pl", "cienie") },
  policz: { policz: defaultCardSettings("pl", "policz") },
  sklepik: { sklepik: defaultCardSettings("pl", "sklepik") },
};

void describe("the card registry and summaryParts", () => {
  void test("every card in CARD_KINDS is used once its settings are saved", () => {
    for (const kind of CARD_KINDS) {
      const saved = SAVED_SETTINGS[kind.id];
      assert.ok(saved, `add fixture settings for "${kind.id}" to SAVED_SETTINGS`);
      const summary = byId(cardSummaries("pl", profile(null, saved)), kind.id);
      assert.equal(summary.used, true, `summaryParts has no branch for "${kind.id}"`);
    }
  });
});

void describe("splitCardSummaries", () => {
  void test("a profile with nothing saved uses only the maze and keeps the rest as defaults in catalog order", () => {
    const all = cardSummaries("pl", profile(null));
    const { used, defaults } = splitCardSummaries(all);
    assert.deepEqual(
      used.map((summary) => summary.id),
      ["labirynt"],
    );
    assert.deepEqual(
      defaults.map((summary) => summary.id),
      all.filter((summary) => summary.id !== "labirynt").map((summary) => summary.id),
    );
  });

  void test("a card the profile saved moves to used and every card lands in exactly one group", () => {
    const all = cardSummaries("pl", profile("lat5", { nonogram: { level: "trudny", category: "ksztalty" } }));
    const { used, defaults } = splitCardSummaries(all);
    assert.ok(used.some((summary) => summary.id === "nonogram"));
    assert.ok(!defaults.some((summary) => summary.id === "nonogram"));
    assert.equal(used.length + defaults.length, all.length);
  });

  void test("a profile that used every card has no defaults", () => {
    const every = Object.assign({}, ...Object.values(SAVED_SETTINGS)) as Parameters<typeof profile>[1];
    assert.deepEqual(splitCardSummaries(cardSummaries("pl", profile(null, every))).defaults, []);
  });
});

void describe("profileCardGroups", () => {
  void test("a new profile has no used card, the maze included, until it stores a level", () => {
    const fresh = profileCardGroups("pl", profile(null));
    assert.deepEqual(fresh.used, []);
    assert.equal(fresh.defaults.length, cardSummaries("pl", profile(null)).length);
    assert.ok(fresh.defaults.some((summary) => summary.id === "labirynt"));
  });

  void test("the maze moves to used once its level is stored", () => {
    const chosen = profileCardGroups("pl", profile(null, { labirynt: { level: "lat6", shape: "kwadraty" } }));
    assert.deepEqual(
      chosen.used.map((summary) => summary.id),
      ["labirynt"],
    );
  });
});
