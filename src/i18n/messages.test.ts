import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { MESSAGES } from "./dictionaries.ts";
import { LANGUAGES, type LanguageId } from "./languages.ts";
import { formatMessage, type Dictionary, type Message, type MessageArgs } from "./message.ts";
import { dictionaryProblems } from "./messages-check.ts";
import { DE_PAGE_MODULES } from "./messages/de-pages.ts";
import { DE_MODULES } from "./messages/de.ts";
import { EN_PAGE_MODULES } from "./messages/en-pages.ts";
import { EN_MODULES } from "./messages/en.ts";
import { ES_PAGE_MODULES } from "./messages/es-pages.ts";
import { ES_MODULES } from "./messages/es.ts";
import { FR_PAGE_MODULES } from "./messages/fr-pages.ts";
import { FR_MODULES } from "./messages/fr.ts";
import { PT_PAGE_MODULES } from "./messages/pt-pages.ts";
import { PT_MODULES } from "./messages/pt.ts";
import { PL_PAGE_MODULES } from "./messages/pl-pages.ts";
import { PL_MODULES } from "./messages/pl.ts";
import { PAGE_MESSAGES, pageText } from "./page-text.ts";
import { t } from "./t.ts";

// Plural rules are checked on a sample that exists only here, and once on a real plural key of the app.
const SAMPLE_PL = {
  "sample.fields": { one: "{count} pole", few: "{count} pola", many: "{count} pól", other: "{count} pola" },
  "sample.greeting": "Cześć, {name}!",
} as const satisfies Dictionary;

const SAMPLE_EN = {
  "sample.fields": { one: "{count} field", other: "{count} fields" },
  "sample.greeting": "Hi, {name}!",
} as const satisfies Dictionary;

void describe("dictionary of every language in the registry", () => {
  for (const language of LANGUAGES) {
    void test(`${language.id} has exactly the keys of pl, no empty text, the same parameters and every plural form of ${language.tag}`, () => {
      assert.deepEqual(dictionaryProblems(MESSAGES.pl, MESSAGES[language.id], language.tag), []);
    });

    void test(`the page dictionary of ${language.id} has exactly the keys of pl, with the same checks`, () => {
      assert.deepEqual(dictionaryProblems(PAGE_MESSAGES.pl, PAGE_MESSAGES[language.id], language.tag), []);
    });
  }
});

type Modules = Readonly<Record<string, Dictionary>>;

// The area modules of every language of the registry: a language without them does not compile.
const MODULES: Record<LanguageId, { app: Modules; pages: Modules }> = {
  pl: { app: PL_MODULES, pages: PL_PAGE_MODULES },
  en: { app: EN_MODULES, pages: EN_PAGE_MODULES },
  de: { app: DE_MODULES, pages: DE_PAGE_MODULES },
  es: { app: ES_MODULES, pages: ES_PAGE_MODULES },
  pt: { app: PT_MODULES, pages: PT_PAGE_MODULES },
  fr: { app: FR_MODULES, pages: FR_PAGE_MODULES },
};

void describe("area modules of the dictionaries", () => {
  for (const { id } of LANGUAGES) {
    const { app, pages } = MODULES[id];
    for (const [name, modules, composed] of [
      [id, app, MESSAGES[id]],
      [`${id} pages`, pages, PAGE_MESSAGES[id]],
    ] as const) {
      void test(`every key of ${name} lives in exactly one module, so composing them loses none`, () => {
        const keys = Object.values(modules).flatMap((module) => Object.keys(module));
        assert.equal(new Set(keys).size, keys.length);
        assert.deepEqual([...keys].sort(), Object.keys(composed).sort());
      });
    }

    void test(`${id} has the same modules as Polish`, () => {
      assert.deepEqual(Object.keys(app), Object.keys(PL_MODULES));
      assert.deepEqual(Object.keys(pages), Object.keys(PL_PAGE_MODULES));
    });
  }

  void test("a key is in the dictionary or in the page dictionary, never in both", () => {
    assert.deepEqual(
      Object.keys(PAGE_MESSAGES.pl).filter((key) => Object.hasOwn(MESSAGES.pl, key)),
      [],
    );
  });
});

void describe("feedback form", () => {
  void test("every language links to a form of its own address", () => {
    for (const language of LANGUAGES) {
      assert.match(t(language.id, "footer.feedbackUrl"), /^https:\/\/(forms\.gle|docs\.google\.com\/forms)\//);
    }
  });
});

void describe("dictionaryProblems", () => {
  void test("a dictionary missing a key reports that key (the test above can go red)", () => {
    const broken: Record<string, Message> = { ...MESSAGES.en };
    delete broken["footer.feedback"];

    assert.deepEqual(dictionaryProblems(MESSAGES.pl, broken, "en-GB"), [{ key: "footer.feedback", kind: "missing" }]);
  });

  void test("an extra key and an empty text are reported", () => {
    const broken = { ...MESSAGES.en, "nav.allCards": " ", "footer.extra": "Extra" };

    assert.deepEqual(dictionaryProblems(MESSAGES.pl, broken, "en-GB"), [
      { key: "nav.allCards", kind: "empty" },
      { key: "footer.extra", kind: "extra" },
    ]);
  });

  void test("the sample dictionaries are complete for their own plural rules", () => {
    assert.deepEqual(dictionaryProblems(SAMPLE_PL, SAMPLE_PL, "pl"), []);
    assert.deepEqual(dictionaryProblems(SAMPLE_PL, SAMPLE_EN, "en-GB"), []);
  });

  void test("a lost parameter is reported", () => {
    const broken = { ...SAMPLE_EN, "sample.greeting": "Hi!" };

    assert.deepEqual(dictionaryProblems(SAMPLE_PL, broken, "en-GB"), [
      { key: "sample.greeting", kind: "params", detail: "Hi! has {}, expected {name}" },
    ]);
  });

  void test("a plural form the language needs is reported, and so is one it never picks", () => {
    const { few: _few, ...withoutFew } = SAMPLE_PL["sample.fields"];

    assert.deepEqual(dictionaryProblems(SAMPLE_PL, { ...SAMPLE_PL, "sample.fields": withoutFew }, "pl"), [
      { key: "sample.fields", kind: "plural-form-missing", detail: "few" },
    ]);
    assert.deepEqual(
      dictionaryProblems(SAMPLE_PL, { ...SAMPLE_EN, "sample.fields": SAMPLE_PL["sample.fields"] }, "en-GB"),
      [
        { key: "sample.fields", kind: "plural-form-extra", detail: "few" },
        { key: "sample.fields", kind: "plural-form-extra", detail: "many" },
      ],
    );
  });

  void test("plain text where the source has plural forms is reported", () => {
    const broken = { ...SAMPLE_EN, "sample.fields": "{count} fields" };

    assert.deepEqual(dictionaryProblems(SAMPLE_PL, broken, "en-GB"), [
      { key: "sample.fields", kind: "shape", detail: "plain text" },
    ]);
  });
});

void describe("formatMessage", () => {
  void test("picks the Polish plural form by count", () => {
    const fields = SAMPLE_PL["sample.fields"];
    assert.deepEqual(
      [1, 2, 4, 5, 12, 22, 25].map((count) => formatMessage("pl", fields, { count })),
      ["1 pole", "2 pola", "4 pola", "5 pól", "12 pól", "22 pola", "25 pól"],
    );
  });

  void test("picks the English plural form by count", () => {
    const fields = SAMPLE_EN["sample.fields"];
    assert.deepEqual(
      [1, 2, 5].map((count) => formatMessage("en-GB", fields, { count })),
      ["1 field", "2 fields", "5 fields"],
    );
  });

  void test("fills named parameters", () => {
    assert.equal(formatMessage("pl", SAMPLE_PL["sample.greeting"], { name: "Ola" }), "Cześć, Ola!");
  });

  void test("a missing parameter or a plural text without a numeric count throws", () => {
    assert.throws(() => formatMessage("pl", SAMPLE_PL["sample.greeting"]), /\{name\}/);
    assert.throws(() => formatMessage("pl", SAMPLE_PL["sample.fields"], { count: "2" }), /\{count\}/);
  });
});

// Type checks on the sample, run by `npx astro check` (never called): a forgotten parameter must not compile.
function sampleText<K extends keyof typeof SAMPLE_PL>(key: K, ...args: MessageArgs<(typeof SAMPLE_PL)[K]>): string {
  return formatMessage("pl", SAMPLE_PL[key], args[0]);
}

export function parameterTypeChecks(): void {
  sampleText("sample.greeting", { name: "Ola" });
  sampleText("sample.fields", { count: 2 });
  // @ts-expect-error A text with {name} needs its parameter.
  sampleText("sample.greeting");
  // @ts-expect-error The parameter has to be the one the text names.
  sampleText("sample.greeting", { nam: "Ola" });
  // @ts-expect-error A plural text needs a numeric count.
  sampleText("sample.fields", { count: "2" });
  // @ts-expect-error A text without parameters takes none.
  t("pl", "nav.allCards", { name: "Ola" });
}

void describe("t", () => {
  void test("returns the text of the key in the given language", () => {
    assert.equal(t("pl", "nav.allCards"), "Wszystkie karty");
    assert.equal(t("en", "nav.allCards"), "All cards");
    assert.equal(t("de", "nav.allCards"), "Alle Arbeitsblätter");
    assert.equal(t("es", "nav.allCards"), "Todas las fichas");
    assert.equal(t("pt", "nav.allCards"), "Todas as fichas");
    assert.equal(t("fr", "nav.allCards"), "Toutes les fiches");
    assert.equal(t("pl", "play.readInstruction"), "Przeczytaj polecenie");
    assert.equal(t("en", "footer.opensInNewTab"), "(opens in a new tab)");
  });
});

void describe("a plural text of the app", () => {
  void test("picks its form by count in every language", () => {
    assert.equal(t("pl", "levels.sudoku.blanks", { count: 22, total: 36 }), "22 puste pola z 36");
    assert.equal(t("pl", "levels.sudoku.blanks", { count: 12, total: 36 }), "12 pustych pól z 36");
    assert.equal(t("en", "levels.sudoku.blanks", { count: 22, total: 36 }), "22 empty squares out of 36");
    assert.equal(t("en", "levels.sudoku.blanks", { count: 1, total: 36 }), "1 empty square out of 36");
    assert.equal(t("de", "levels.sudoku.blanks", { count: 22, total: 36 }), "22 leere Felder von 36");
    assert.equal(t("de", "levels.sudoku.blanks", { count: 1, total: 36 }), "1 leeres Feld von 36");
    assert.equal(t("es", "levels.sudoku.blanks", { count: 22, total: 36 }), "22 casillas vacías de 36");
    assert.equal(t("es", "levels.sudoku.blanks", { count: 1, total: 36 }), "1 casilla vacía de 36");
    assert.equal(t("pt", "levels.sudoku.blanks", { count: 22, total: 36 }), "22 casas vazias de 36");
    assert.equal(t("pt", "levels.sudoku.blanks", { count: 1, total: 36 }), "1 casa vazia de 36");
    assert.equal(t("pt", "levels.sudoku.blanks", { count: 0, total: 36 }), "0 casas vazias de 36");
    assert.equal(t("fr", "levels.sudoku.blanks", { count: 22, total: 36 }), "22 cases vides sur 36");
    assert.equal(t("fr", "levels.sudoku.blanks", { count: 1, total: 36 }), "1 case vide sur 36");
    // French counts 0 as one.
    assert.equal(t("fr", "levels.sudoku.blanks", { count: 0, total: 36 }), "0 case vide sur 36");
  });
});

void describe("pageText", () => {
  void test("returns the text of a page key in the given language, with its parameters", () => {
    assert.equal(
      pageText("pl", "page.cardDescription", { title: "Dyktando graficzne" }),
      "Wygeneruj kartę „Dyktando graficzne” i wydrukuj ją na kartce A4.",
    );
    assert.equal(
      pageText("en", "page.cardDescription", { title: "Graphic dictation" }),
      "Generate the ‘Graphic dictation’ card and print it on A4 paper.",
    );
    assert.equal(
      pageText("de", "page.cardDescription", { title: "Zeichendiktat" }),
      "Erstelle das Arbeitsblatt „Zeichendiktat“ und drucke es auf A4 aus.",
    );
    assert.equal(
      pageText("es", "page.cardDescription", { title: "Dictado gráfico" }),
      "Genera la ficha «Dictado gráfico» e imprímela en A4.",
    );
    assert.equal(
      pageText("pt", "page.cardDescription", { title: "Ditado gráfico" }),
      "Gere a ficha «Ditado gráfico» e imprima-a em A4.",
    );
    assert.equal(
      pageText("fr", "page.cardDescription", { title: "Dessin fléché" }),
      "Créez une fiche «\u00a0Dessin fléché\u00a0» et imprimez-la au format A4.",
    );
    assert.equal(pageText("en", "howItWorks.openCard", { title: "Maze" }), "Open Maze");
  });
});

void describe("an unknown key at run time", () => {
  void test("t and pageText throw naming the key, not a parameter error", () => {
    const key = "page.nie-ma.description";
    assert.throws(() => t("en", key as "nav.allCards"), /Unknown message key: page\.nie-ma\.description/);
    assert.throws(() => pageText("pl", key as "page.home.subtitle"), /Unknown message key: page\.nie-ma\.description/);
  });

  void test("a key inherited from Object.prototype is unknown too", () => {
    assert.throws(() => t("pl", "toString" as "nav.allCards"), /Unknown message key: toString/);
  });
});
