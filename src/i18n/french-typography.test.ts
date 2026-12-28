// Provenance: french-version (phase 3; GitHub 704)
// French puts a no-break space before ? ! : ; » € and after «, and writes ’ and « » instead of ' and ". None of that
// shows in an editor or in the sheet for the reader who checks the texts, so this test watches it.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { MESSAGES } from "./dictionaries.ts";
import { messageForms } from "./message.ts";
import { PAGE_MESSAGES } from "./page-text.ts";

const RULES: readonly (readonly [name: string, broken: RegExp])[] = [
  ["a sign without a no-break space before it", /(?<!\u00a0)[?!;»€$£]/],
  // "7:30" is the digital clock.
  ["a colon without a no-break space before it", /(?<!\u00a0):(?!(?<=\d:)\d)/],
  ["« without a no-break space after it", /«(?!\u00a0)/],
  ["a no-break space next to another space", /\u00a0\s|\s\u00a0/],
  ["a narrow no-break space", /\u202f/],
  ["a straight apostrophe or quotation mark", /['"]/],
];

const problemsOf = (text: string): string[] =>
  RULES.filter(([, broken]) => broken.test(text.replace(/https?:\/\/\S+/g, ""))).map(([name]) => name);

void describe("typography of the French dictionaries", () => {
  void test("every text keeps the rules", () => {
    const found = Object.entries({ ...MESSAGES.fr, ...PAGE_MESSAGES.fr }).flatMap(([key, message]) =>
      messageForms(message).flatMap((text) => problemsOf(text).map((problem) => `${key}: ${problem}: ${text}`)),
    );
    assert.deepEqual(found, []);
  });

  void test("a broken text is reported", () => {
    for (const text of [
      "Quitter ?",
      "Quitter?",
      "Niveau : 3",
      "Niveau: 3",
      "5 €",
      "«Lire\u00a0»",
      "« Lire\u00a0»",
      "«\u00a0Lire »",
      "Quitter\u00a0 ?",
      "Quitter\u202f?",
      "l'arrivée",
      'la fiche "Lire"',
    ]) {
      assert.notDeepEqual(problemsOf(text), [], text);
    }
  });

  void test("an address, an hour and correct texts are not reported", () => {
    for (const text of ["https://forms.gle/a?b=1", "7:30", "«\u00a0Lire\u00a0»\u00a0: 5\u00a0€\u00a0?", "l’arrivée"]) {
      assert.deepEqual(problemsOf(text), [], text);
    }
  });
});
