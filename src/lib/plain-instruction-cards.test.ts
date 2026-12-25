import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { LANGUAGES, type LanguageId } from "../i18n/languages.ts";
import { CARD_KINDS } from "./cards.ts";
import { allInstructions } from "./sheet/card-instructions.ts";
import { layoutPlainInstruction } from "./sheet/plain-instruction.ts";

// The inputs are the ones the card components lay out with (src/lib/sheet/card-instructions.ts), not a copy of them.
const INSTRUCTIONS = Object.fromEntries(LANGUAGES.map(({ id }) => [id, allInstructions(id)])) as Record<
  LanguageId,
  ReturnType<typeof allInstructions>
>;

/** The maze draws no instruction, so it has no plain line to fit. */
const WITHOUT_INSTRUCTION = ["labirynt"];

/** Cards whose sentences do not fit on one line and stand under each other; the sudoku is always set that way. */
const isTwoLines = (card: string, variant: string | null): boolean =>
  card === "sudoku" || card === "dyktando" || (card === "kodowanie" && variant?.endsWith("zapisz") === true);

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
      void test(`${name}: inside the margins, on ${isTwoLines(card, variant) ? "two lines" : "one line"}`, () => {
        // layoutPlainInstruction throws when a line is wider than the page between margins
        const layout = layoutPlainInstruction(plain);
        if (isTwoLines(card, variant)) {
          assert.equal(layout.lines.length, 2);
          assert.ok(layout.height > 2 * plain.size);
        } else {
          // One line is as tall as the font, so the layout of the card does not move.
          assert.equal(layout.lines.length, 1);
          assert.equal(layout.height, plain.size);
        }
      });
    }
  });
}
