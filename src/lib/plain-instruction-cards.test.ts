import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { LANGUAGES, type LanguageId } from "../i18n/languages.ts";
import { CARD_KINDS } from "./cards.ts";
import { allInstructions } from "./sheet/card-instructions.ts";
import { layoutPlainInstruction, PLAIN_INSTRUCTION } from "./sheet/plain-instruction.ts";

// The inputs are the ones the card components lay out with (src/lib/sheet/card-instructions.ts), not a copy of them.
const INSTRUCTIONS = Object.fromEntries(LANGUAGES.map(({ id }) => [id, allInstructions(id)])) as Record<
  LanguageId,
  ReturnType<typeof allInstructions>
>;

/** The maze draws no instruction, so it has no plain line to fit. */
const WITHOUT_INSTRUCTION = ["labirynt"];

/** The mean width of a letter, in font sizes, of the widest line measured in DejaVu Sans that stays in one piece. */
const WIDEST_FONT_RATIO = 0.555;

/** Cards whose two sentences stand under each other in the language, because they do not fit on one line. */
const TWO_LINES: Record<LanguageId, readonly string[]> = {
  pl: ["krzyzowka", "sklepik"],
  en: ["krzyzowka", "nonogram sredni trudny", "odnajmniejszego", "policz wymieszane", "sklepik"],
  de: ["krzyzowka", "nonogram sredni trudny", "odnajmniejszego", "policz wymieszane", "sklepik"],
  es: [
    "kodowanie poziom1 wykonaj",
    "kodowanie poziom2 wykonaj",
    "kodowanie poziom3 wykonaj",
    "kodowanie poziom4 wykonaj",
    "policz kropki",
    "sklepik",
  ],
  pt: ["odnajmniejszego"],
  fr: [
    "kodowanie poziom1 wykonaj",
    "kodowanie poziom2 wykonaj",
    "kodowanie poziom3 wykonaj",
    "kodowanie poziom4 wykonaj",
    "nonogram sredni trudny",
    "odnajmniejszego",
    "pieniadze",
    "sklepik",
  ],
};

/** The same in every language: the sudoku is always set that way, the other two are too long everywhere. */
const isTwoLines = (language: LanguageId, card: string, variant: string | null): boolean =>
  card === "sudoku" ||
  card === "dyktando" ||
  (card === "kodowanie" && variant?.endsWith("zapisz") === true) ||
  TWO_LINES[language].includes([card, variant].filter((part) => part !== null).join(" "));

for (const { id: language } of LANGUAGES) {
  void describe(`${language}: the instruction of every card without a character`, () => {
    void test("every card kind but the maze is covered, so a new card cannot skip this test", () => {
      const expected = CARD_KINDS.map((kind) => kind.id)
        .filter((id) => !WITHOUT_INSTRUCTION.includes(id))
        .sort();
      assert.deepEqual([...new Set(INSTRUCTIONS[language].map(({ card }) => card))].sort(), expected);
    });

    for (const { card, variant, plain } of INSTRUCTIONS[language]) {
      const name = [language, card, variant].filter((part) => part !== null).join(" ");
      void test(`${name}: inside the margins, on ${isTwoLines(language, card, variant) ? "two lines" : "one line"}`, () => {
        // layoutPlainInstruction throws when a line does not fit between the margins even at the smallest font
        const layout = layoutPlainInstruction(plain);
        if (isTwoLines(language, card, variant)) {
          assert.equal(layout.lines.length, 2);
          assert.ok(layout.height > 2 * plain.size);
        } else {
          // One line is as tall as the font, so the layout of the card does not move.
          assert.equal(layout.lines.length, 1);
          assert.equal(layout.height, plain.size);
        }
        for (const [index, line] of layout.lines.entries()) {
          assert.ok(layout.sizes[index] >= PLAIN_INSTRUCTION.minSize, line);
          const widest = line.length * layout.sizes[index] * WIDEST_FONT_RATIO;
          assert.ok(widest <= plain.pageWidth - 2 * plain.inset, `${line}: ${widest.toFixed(1)} mm`);
        }
      });
    }
  });
}
