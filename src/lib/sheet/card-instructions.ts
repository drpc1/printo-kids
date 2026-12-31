import type { LanguageId } from "../../i18n/languages.ts";
import { t, type PlainMessageKey } from "../../i18n/t.ts";
import { CLOCK_MODES } from "../clock/levels.ts";
import { CLOCK_SHEET } from "../clock/sheet.ts";
import { CODING_LEVELS, CODING_MODES, codingInstructionKey } from "../coding/levels.ts";
import { CODING_SHEET } from "../coding/sheet.ts";
import { COPY_DRAWING_SHEET } from "../copy-drawing/sheet.ts";
import { COUNT_ANSWER_MODES } from "../count/levels.ts";
import { COUNT_SHEET } from "../count/sheet.ts";
import { DICTATION_SHEET } from "../dictation/sheet.ts";
import { MATH_CROSSWORD_SHEET } from "../math-crossword/sheet.ts";
import { MONEY_SHEET } from "../money/sheet.ts";
import { NONOGRAM_SHEET, NONOGRAM_SIMPLE_SHEET } from "../nonogram/sheet.ts";
import { NUMBER_MAZE_LEVELS } from "../number-maze/levels.ts";
import { NUMBER_MAZE_SHEET } from "../number-maze/sheet.ts";
import { ODD_ONE_OUT_SHEET } from "../odd-one-out/sheet.ts";
import { PATTERN_LINES_LEVELS } from "../pattern-lines/levels.ts";
import { PATTERN_LINES_SHEET } from "../pattern-lines/sheet.ts";
import { SEQUENCE_SHEET } from "../sequence/sheet.ts";
import { SHADOWS_SHEET } from "../shadows/sheet.ts";
import { SHOP_SHEET } from "../shop/sheet.ts";
import { SIZE_ORDER_SHEET } from "../size-order/sheet.ts";
import { SUDOKU_SHEET } from "../sudoku/sheet.ts";
import { SYMMETRY_SHEET } from "../symmetry/sheet.ts";
import type { PlainInstructionInput } from "./plain-instruction.ts";
import { instructionLines } from "./speech.ts";

/**
 * The input of `layoutPlainInstruction` for every card that draws its instruction without a character, in one place.
 * A card component and the test that checks every instruction fits between the margins both read it from here, so a
 * change of text, size or margin on a card cannot leave the test checking something else than the page draws.
 * A card with one instruction takes only the language; a card whose level or mode decides also takes the text's key.
 */
interface Page {
  pageWidth: number;
  inset: number;
}

function page(sheet: Page): Page {
  return { pageWidth: sheet.pageWidth, inset: sheet.inset };
}

export const clockPlainInstruction = (language: LanguageId, key: PlainMessageKey): PlainInstructionInput => ({
  text: t(language, key),
  size: CLOCK_SHEET.plainInstructionSize,
  ...page(CLOCK_SHEET),
});

export const codingPlainInstruction = (language: LanguageId, key: PlainMessageKey): PlainInstructionInput => ({
  text: t(language, key),
  size: CODING_SHEET.plainInstructionSize,
  ...page(CODING_SHEET),
});

export const copyDrawingPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, COPY_DRAWING_SHEET.instructionKey),
  size: COPY_DRAWING_SHEET.plainInstructionSize,
  ...page(COPY_DRAWING_SHEET),
});

export const countPlainInstruction = (language: LanguageId, key: PlainMessageKey): PlainInstructionInput => ({
  text: t(language, key),
  size: COUNT_SHEET.plainInstructionSize,
  ...page(COUNT_SHEET),
});

export const dictationPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, DICTATION_SHEET.instructionKey),
  size: DICTATION_SHEET.instructionSize,
  ...page(DICTATION_SHEET),
});

export const mathCrosswordPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, MATH_CROSSWORD_SHEET.instructionKey),
  size: MATH_CROSSWORD_SHEET.plainInstructionSize,
  ...page(MATH_CROSSWORD_SHEET),
});

export const moneyPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, MONEY_SHEET.instructionKey),
  size: MONEY_SHEET.plainInstructionSize,
  ...page(MONEY_SHEET),
});

export const nonogramPlainInstruction = (language: LanguageId, key: PlainMessageKey): PlainInstructionInput => ({
  text: t(language, key),
  size: NONOGRAM_SHEET.instructionSize,
  ...page(NONOGRAM_SHEET),
});

export const numberMazePlainInstruction = (language: LanguageId, key: PlainMessageKey): PlainInstructionInput => ({
  text: t(language, key),
  size: NUMBER_MAZE_SHEET.plainInstructionSize,
  ...page(NUMBER_MAZE_SHEET),
});

export const oddOneOutPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, ODD_ONE_OUT_SHEET.instructionKey),
  size: ODD_ONE_OUT_SHEET.plainInstructionSize,
  ...page(ODD_ONE_OUT_SHEET),
});

export const patternLinesPlainInstruction = (language: LanguageId, key: PlainMessageKey): PlainInstructionInput => ({
  text: t(language, key),
  size: PATTERN_LINES_SHEET.plainInstructionSize,
  ...page(PATTERN_LINES_SHEET),
});

export const sequencePlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, SEQUENCE_SHEET.instructionKey),
  size: SEQUENCE_SHEET.instructionSize,
  ...page(SEQUENCE_SHEET),
});

export const shadowsPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, SHADOWS_SHEET.instructionKey),
  size: SHADOWS_SHEET.plainInstructionSize,
  ...page(SHADOWS_SHEET),
});

export const shopPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, SHOP_SHEET.instructionKey),
  size: SHOP_SHEET.plainInstructionSize,
  ...page(SHOP_SHEET),
});

export const sizeOrderPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, SIZE_ORDER_SHEET.instructionKey),
  size: SIZE_ORDER_SHEET.plainInstructionSize,
  ...page(SIZE_ORDER_SHEET),
});

export const sudokuPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  lines: instructionLines(t(language, SUDOKU_SHEET.instructionKey)),
  lineGap: SUDOKU_SHEET.instructionLineGap,
  size: SUDOKU_SHEET.instructionSize,
  ...page(SUDOKU_SHEET),
});

export const symmetryPlainInstruction = (language: LanguageId): PlainInstructionInput => ({
  text: t(language, SYMMETRY_SHEET.instructionKey),
  size: SYMMETRY_SHEET.instructionSize,
  ...page(SYMMETRY_SHEET),
});

/** One instruction of a card: the whole text the character says and the input of its plain lines without a character. */
export interface CardInstruction {
  /** Card kind id. */
  card: string;
  /** The levels or the mode it belongs to; null when the card has one instruction. */
  variant: string | null;
  text: string;
  plain: PlainInstructionInput;
}

/** Every instruction of every card, for every level and mode it has, in one language. */
export function allInstructions(language: LanguageId): CardInstruction[] {
  const one = (
    card: string,
    variant: string | null,
    key: PlainMessageKey,
    plain: PlainInstructionInput,
  ): CardInstruction => ({ card, variant, text: t(language, key), plain });
  const varied = (
    card: string,
    plainOf: (language: LanguageId, key: PlainMessageKey) => PlainInstructionInput,
    variants: readonly { variant: string; key: PlainMessageKey }[],
  ): CardInstruction[] => variants.map(({ variant, key }) => one(card, variant, key, plainOf(language, key)));

  return [
    one("cienie", null, SHADOWS_SHEET.instructionKey, shadowsPlainInstruction(language)),
    one("dyktando", null, DICTATION_SHEET.instructionKey, dictationPlainInstruction(language)),
    ...varied(
      "kodowanie",
      codingPlainInstruction,
      CODING_LEVELS.flatMap((level) =>
        CODING_MODES.map((mode) => ({ variant: `${level.id} ${mode.id}`, key: codingInstructionKey(level, mode) })),
      ),
    ),
    one("krzyzowka", null, MATH_CROSSWORD_SHEET.instructionKey, mathCrosswordPlainInstruction(language)),
    one("pieniadze", null, MONEY_SHEET.instructionKey, moneyPlainInstruction(language)),
    one("niepasuje", null, ODD_ONE_OUT_SHEET.instructionKey, oddOneOutPlainInstruction(language)),
    ...varied(
      "liczby",
      numberMazePlainInstruction,
      NUMBER_MAZE_LEVELS.map((level) => ({ variant: level.id, key: level.instructionKey })),
    ),
    ...varied("nonogram", nonogramPlainInstruction, [
      { variant: "latwy", key: NONOGRAM_SIMPLE_SHEET.instructionKey },
      { variant: "sredni trudny", key: NONOGRAM_SHEET.instructionKey },
    ]),
    one("odnajmniejszego", null, SIZE_ORDER_SHEET.instructionKey, sizeOrderPlainInstruction(language)),
    ...varied("policz", countPlainInstruction, [
      ...COUNT_ANSWER_MODES.map((mode) => ({ variant: mode.id, key: mode.instructionKey })),
      { variant: "wymieszane", key: COUNT_SHEET.mixedInstructionKey },
    ]),
    one("sekwencje", null, SEQUENCE_SHEET.instructionKey, sequencePlainInstruction(language)),
    one("kopiuj", null, COPY_DRAWING_SHEET.instructionKey, copyDrawingPlainInstruction(language)),
    one("sklepik", null, SHOP_SHEET.instructionKey, shopPlainInstruction(language)),
    one("sudoku", null, SUDOKU_SHEET.instructionKey, sudokuPlainInstruction(language)),
    one("symetria", null, SYMMETRY_SHEET.instructionKey, symmetryPlainInstruction(language)),
    ...varied(
      "szlaczki",
      patternLinesPlainInstruction,
      PATTERN_LINES_LEVELS.map((level) => ({ variant: level.id, key: level.instructionKey })),
    ),
    ...varied(
      "zegar",
      clockPlainInstruction,
      CLOCK_MODES.map((mode) => ({ variant: mode.id, key: mode.instructionKey })),
    ),
  ];
}
