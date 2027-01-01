import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { LANGUAGES } from "../i18n/languages.ts";
import { pageText } from "../i18n/page-text.ts";
import { t } from "../i18n/t.ts";
import { allInstructions } from "./sheet/card-instructions.ts";
import { layoutPlainInstruction } from "./sheet/plain-instruction.ts";
import {
  CARD_KINDS,
  CARD_SKILLS,
  ON_SCREEN_SWITCH,
  ON_SCREEN_TAG,
  cardPageTitle,
  cardSkillLabels,
  cardSkills,
  cardTitle,
  cardsInCatalogOrder,
  cardsOnScreen,
  thumbnailOf,
} from "./cards.ts";

void describe("thumbnailOf", () => {
  for (const { id: language } of LANGUAGES) {
    void test(`${language}: every card has its thumbnail file, with the printed words of that language`, () => {
      for (const { id } of CARD_KINDS) {
        const address = thumbnailOf(language, id);
        assert.equal(address, `/thumbnails/${language}/${id}.svg`);
        const file = new URL(`../../public${address}`, import.meta.url);
        assert.ok(existsSync(file), `${address} is missing: run npm run thumbnails`);
        // A set copied from another language would pass the check above.
        const svg = readFileSync(file, "utf8");
        const has = (line: string): boolean =>
          svg.includes(`>${line.replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</text>`);
        // The maze has two words, and needs both: "Meta" is Polish, Spanish and Portuguese, "Start" is Polish, English and German.
        const drawn =
          id === "labirynt"
            ? has(t(language, "sheet.label.start")) && has(t(language, "sheet.label.finish"))
            : allInstructions(language)
                .filter(({ card }) => card === id)
                .some(({ plain }) => has(layoutPlainInstruction(plain).lines[0]));
        assert.ok(drawn, `${address} has no text in ${language}: run npm run thumbnails`);
      }
    });
  }
});

void describe("cardsInCatalogOrder", () => {
  void test("keeps CARD_KINDS in Polish alphabetical order and returns a sorted copy", () => {
    const titles = CARD_KINDS.map((kind) => t("pl", kind.titleKey));
    const ordered = cardsInCatalogOrder("pl");

    assert.deepEqual(
      titles,
      [...titles].sort((a, b) => a.localeCompare(b, "pl")),
    );
    assert.deepEqual(
      ordered.map((kind) => cardTitle("pl", kind.id)),
      titles,
    );
    assert.notEqual(ordered, CARD_KINDS);
  });

  void test("follows the English alphabet on an English page", () => {
    assert.deepEqual(
      cardsInCatalogOrder("en").map((kind) => cardTitle("en", kind.id)),
      [
        "Clock",
        "Coding",
        "Copy the picture",
        "Counting",
        "Graphic dictation",
        "Little Shop",
        "Maths crossword",
        "Maze",
        "Nonogram",
        "Number maze",
        "Odd one out",
        "Pre-writing patterns",
        "Sequences",
        "Shadows",
        "Smallest to largest",
        "Sudoku",
        "Symmetry",
        "Which has more",
      ],
    );
  });

  void test("follows the German alphabet on a German page", () => {
    assert.deepEqual(
      cardsInCatalogOrder("de").map((kind) => cardTitle("de", kind.id)),
      [
        "Bild abzeichnen",
        "Der Größe nach ordnen",
        "Geld vergleichen",
        "Kaufladen",
        "Labyrinth",
        "Muster fortsetzen",
        "Nonogramm",
        "Rechenrätsel",
        "Schatten",
        "Schwungübungen",
        "Sudoku",
        "Symmetrie",
        "Uhr",
        "Was passt nicht",
        "Wege programmieren",
        "Zählen",
        "Zahlenlabyrinth",
        "Zeichendiktat",
      ],
    );
  });

  void test("every language sorts every card by its own alphabet", () => {
    for (const language of LANGUAGES) {
      const titles = cardsInCatalogOrder(language.id).map((kind) => cardTitle(language.id, kind.id));
      assert.equal(titles.length, CARD_KINDS.length);
      assert.deepEqual(
        titles,
        [...titles].sort((a, b) => a.localeCompare(b, language.tag)),
      );
    }
  });
});

void describe("cardTitle", () => {
  void test("returns the catalog title for every card kind", () => {
    for (const kind of CARD_KINDS) {
      assert.equal(cardTitle("pl", kind.id), t("pl", kind.titleKey));
    }
    assert.equal(cardTitle("pl", "pieniadze"), "Kto ma więcej");
    assert.equal(cardTitle("en", "pieniadze"), "Which has more");
    assert.equal(cardTitle("de", "pieniadze"), "Geld vergleichen");
    assert.equal(cardTitle("es", "pieniadze"), "Dónde hay más dinero");
    assert.equal(cardTitle("pt", "pieniadze"), "Quem tem mais");
    assert.equal(cardTitle("fr", "pieniadze"), "Comparer des sommes d’argent");
  });

  void test("throws for an unknown id", () => {
    assert.throws(() => cardTitle("pl", "nie-ma"), /Unknown card kind/);
  });

  void test("every card uses its own keys", () => {
    for (const kind of CARD_KINDS) {
      assert.equal(kind.titleKey, `card.${kind.id}.title`);
      assert.equal(kind.descriptionKey, `card.${kind.id}.description`);
    }
  });
});

void describe("card descriptions", () => {
  void test("every card kind has a non-empty description for the how-it-works page in every language", () => {
    for (const language of LANGUAGES) {
      for (const kind of CARD_KINDS) {
        assert.ok(pageText(language.id, kind.descriptionKey).trim().length > 0, `${kind.id} has no description`);
      }
    }
  });
});

void describe("card skills", () => {
  const titlesWith = (skillId: string) =>
    CARD_KINDS.filter((kind) => (kind.skills as readonly string[]).includes(skillId)).map((kind) =>
      t("pl", kind.titleKey),
    );

  void test("assigns the skills decided on 2026-11-22", () => {
    assert.deepEqual(titlesWith("liczby"), [
      "Krzyżówka matematyczna",
      "Kto ma więcej",
      "Labirynt liczbowy",
      "Policz",
      "Sklepik",
    ]);
    assert.deepEqual(titlesWith("logika"), [
      "Kodowanie",
      "Który nie pasuje",
      "Labirynt",
      "Nonogram",
      "Sekwencje",
      "Sudoku",
    ]);
    assert.deepEqual(titlesWith("rysowanie"), [
      "Dyktando graficzne",
      "Labirynt",
      "Skopiuj obrazek",
      "Symetria",
      "Szlaczki",
    ]);
    assert.deepEqual(titlesWith("spostrzegawczosc"), [
      "Cienie",
      "Który nie pasuje",
      "Od najmniejszego",
      "Skopiuj obrazek",
      "Symetria",
    ]);
    assert.deepEqual(titlesWith("czas-pieniadze"), ["Kto ma więcej", "Sklepik", "Zegar"]);
  });

  void test("every card has one or two distinct skills in the order of CARD_SKILLS", () => {
    const order: string[] = CARD_SKILLS.map((skill) => skill.id);
    for (const kind of CARD_KINDS) {
      assert.ok(kind.skills.length >= 1 && kind.skills.length <= 2, `${kind.id} has ${kind.skills.length} skills`);
      assert.equal(new Set(kind.skills).size, kind.skills.length, `${kind.id} repeats a skill`);
      const indexes = kind.skills.map((skill) => order.indexOf(skill));
      assert.ok(indexes.every((index) => index >= 0));
      assert.deepEqual(
        indexes,
        [...indexes].sort((a, b) => a - b),
        `${kind.id} skills are out of order`,
      );
    }
  });

  void test("every skill has at least two cards", () => {
    for (const skill of CARD_SKILLS) {
      assert.ok(titlesWith(skill.id).length >= 2, `${skill.id} has fewer than two cards`);
    }
  });

  void test("CARD_SKILLS has unique ids and Polish alphabetical labels", () => {
    const labels = CARD_SKILLS.map((skill) => t("pl", skill.labelKey));
    assert.equal(new Set(CARD_SKILLS.map((skill) => skill.id)).size, CARD_SKILLS.length);
    assert.deepEqual(
      labels,
      [...labels].sort((a, b) => a.localeCompare(b, "pl")),
    );
  });

  void test("the chips follow the alphabet of the page's language", () => {
    assert.deepEqual(cardSkills("pl"), [
      { id: "czas-pieniadze", label: "Czas i pieniądze" },
      { id: "liczby", label: "Liczby" },
      { id: "logika", label: "Logika" },
      { id: "rysowanie", label: "Rysowanie" },
      { id: "spostrzegawczosc", label: "Spostrzegawczość" },
    ]);
    assert.deepEqual(
      cardSkills("en").map((skill) => skill.label),
      ["Drawing", "Logic", "Numbers", "Spotting details", "Time and money"],
    );
    assert.deepEqual(
      cardSkills("de").map((skill) => skill.label),
      ["Genau hinsehen", "Logik", "Zahlen", "Zeichnen", "Zeit und Geld"],
    );
  });

  void test("cardSkillLabels returns labels in the order of the chips", () => {
    assert.deepEqual(cardSkillLabels("pl", { skills: ["spostrzegawczosc", "logika"] }), ["Logika", "Spostrzegawczość"]);
    assert.deepEqual(cardSkillLabels("pl", { skills: ["czas-pieniadze", "liczby"] }), ["Czas i pieniądze", "Liczby"]);
    assert.deepEqual(cardSkillLabels("en", { skills: ["czas-pieniadze", "liczby"] }), ["Numbers", "Time and money"]);
  });
});

void describe("cardPageTitle", () => {
  void test("prefixes the card title with the product name", () => {
    assert.equal(cardPageTitle("pl", "labirynt"), "PrintoKids - Labirynt");
    assert.equal(cardPageTitle("pl", "dyktando"), "PrintoKids - Dyktando graficzne");
    assert.equal(cardPageTitle("en", "labirynt"), "PrintoKids - Maze");
    assert.equal(cardPageTitle("en", "krzyzowka"), "PrintoKids - Maths crossword");
  });
});

void describe("cards on screen", () => {
  void test("exactly the cards with a game view carry the on-screen mark, in catalog order", () => {
    assert.deepEqual(
      cardsOnScreen("pl").map((kind) => cardTitle("pl", kind.id)),
      [
        "Cienie",
        "Kodowanie",
        "Krzyżówka matematyczna",
        "Kto ma więcej",
        "Który nie pasuje",
        "Labirynt liczbowy",
        "Od najmniejszego",
        "Policz",
        "Sekwencje",
        "Sklepik",
        "Sudoku",
        "Zegar",
      ],
    );
    for (const { id: language } of LANGUAGES) {
      assert.deepEqual(
        cardsOnScreen(language).map((kind) => kind.id),
        cardsInCatalogOrder(language)
          .filter((kind) => "onScreen" in kind)
          .map((kind) => kind.id),
      );
    }
  });

  void test("every on-screen card says in its description that it can be solved on the screen", () => {
    for (const kind of cardsOnScreen("pl")) {
      assert.match(pageText("pl", kind.descriptionKey), /Rozwiąż na ekranie/, `${kind.id} does not mention the screen`);
      assert.match(pageText("en", kind.descriptionKey), /Solve on screen/, `${kind.id} does not mention the screen`);
      // In every language the description names the button as the card page does.
      for (const { id: language } of LANGUAGES) {
        const named = pageText(language, kind.descriptionKey).includes(t(language, "play.open"));
        assert.ok(named, `${language} ${kind.id} does not mention the screen`);
      }
    }
  });

  void test("the on-screen mark is not a skill", () => {
    const ids: string[] = CARD_SKILLS.map((skill) => skill.id);
    const labels = [t("pl", ON_SCREEN_TAG), t("pl", ON_SCREEN_SWITCH)];
    for (const label of labels) {
      assert.ok(!ids.includes(label.toLowerCase()));
    }
    for (const kind of CARD_KINDS) {
      for (const label of labels) {
        assert.ok(!(kind.skills as readonly string[]).includes(label.toLowerCase()));
      }
    }
    assert.equal(t("pl", ON_SCREEN_TAG), "Interaktywna");
    assert.equal(t("pl", ON_SCREEN_SWITCH), "Interaktywne karty");
    assert.equal(t("en", ON_SCREEN_TAG), "Interactive");
    assert.equal(t("en", ON_SCREEN_SWITCH), "Interactive cards");
  });
});
