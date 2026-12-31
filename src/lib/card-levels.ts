import type { LanguageId } from "../i18n/languages.ts";
import { t } from "../i18n/t.ts";
import type { CardKindId } from "./cards.ts";
import { CLOCK_LEVELS } from "./clock/levels.ts";
import { CODING_LEVELS } from "./coding/levels.ts";
import { COPY_DRAWING_LEVELS } from "./copy-drawing/levels.ts";
import { COUNT_LEVELS } from "./count/levels.ts";
import { DICTATION_LEVELS } from "./dictation/levels.ts";
import { LEVELS as MAZE_LEVELS } from "./maze/levels.ts";
import { levelLabel, levelOption, type LevelOption, type LevelTextSource } from "./level-text.ts";
import { MATH_CROSSWORD_LEVELS } from "./math-crossword/levels.ts";
import { moneyCurrenciesOf } from "./money/currencies.ts";
import { moneyLevelOption, moneyLevels } from "./money/levels.ts";
import { NONOGRAM_SIZES } from "./nonogram/sizes.ts";
import { NUMBER_MAZE_LEVELS } from "./number-maze/levels.ts";
import { ODD_ONE_OUT_LEVELS } from "./odd-one-out/levels.ts";
import { PATTERN_LINES_LEVELS } from "./pattern-lines/levels.ts";
import { SEQUENCE_LEVELS } from "./sequence/levels.ts";
import { SHADOWS_LEVELS } from "./shadows/levels.ts";
import { SHOP_LEVELS } from "./shop/levels.ts";
import { SIZE_ORDER_LEVELS } from "./size-order/levels.ts";
import { SUDOKU_LEVELS, SUDOKU_SIZES, sudokuLevelDescription } from "./sudoku/levels.ts";
import { SYMMETRY_LEVELS } from "./symmetry/levels.ts";

/** One line of a level list: the name, half a sentence on what changes and, for four cards, the typical age. */
export interface CardLevelRow {
  label: string;
  description?: string;
  typicalAge?: string;
}

/** Rows under one heading; `heading` is absent when the card has a single list of levels. */
export interface CardLevelGroup {
  heading?: string;
  rows: readonly CardLevelRow[];
}

type LevelSource = LevelTextSource & { id: string };

function rowOf({ label, description, typicalAge }: LevelOption<string>): CardLevelRow {
  return { label, description, ...(typicalAge === undefined ? {} : { typicalAge }) };
}

function single(levels: readonly LevelSource[]): (language: LanguageId) => readonly CardLevelGroup[] {
  return (language) => [{ rows: levels.map((level) => rowOf(levelOption(language, level))) }];
}

/** Sudoku: one group per board size; 4×4 has one level (one blank in every row), 6×6 and 9×9 three. */
function sudokuGroups(language: LanguageId): readonly CardLevelGroup[] {
  return SUDOKU_SIZES.map((size) => {
    if (size.id === 4) {
      return {
        heading: size.label,
        rows: [
          {
            label: t(language, "levels.sudoku.single"),
            description: t(language, "levels.sudoku.singleDescription"),
          },
        ],
      };
    }
    const boardSize = size.id;
    return {
      heading: size.label,
      rows: SUDOKU_LEVELS.map((level) => ({
        label: levelLabel(language, level.name),
        description: sudokuLevelDescription(language, boardSize, level.id),
      })),
    };
  });
}

/** Money: one group per currency, because the nominals and so the level descriptions differ by currency. */
function moneyGroups(language: LanguageId): readonly CardLevelGroup[] {
  return moneyCurrenciesOf(language).map((currency) => ({
    heading: t(language, currency.headingKey),
    rows: moneyLevels(currency.id).map((level) => rowOf(moneyLevelOption(language, level))),
  }));
}

/** Level lists of every card kind. A `Record` over `CardKindId`, so a new card must add its entry here. */
const LEVEL_GROUPS: Record<CardKindId, (language: LanguageId) => readonly CardLevelGroup[]> = {
  cienie: single(SHADOWS_LEVELS),
  dyktando: single(DICTATION_LEVELS),
  kodowanie: single(CODING_LEVELS),
  krzyzowka: single(MATH_CROSSWORD_LEVELS),
  pieniadze: moneyGroups,
  policz: single(COUNT_LEVELS),
  sklepik: single(SHOP_LEVELS),
  niepasuje: single(ODD_ONE_OUT_LEVELS),
  labirynt: single(MAZE_LEVELS),
  liczby: single(NUMBER_MAZE_LEVELS),
  nonogram: single(NONOGRAM_SIZES),
  odnajmniejszego: single(SIZE_ORDER_LEVELS),
  sekwencje: single(SEQUENCE_LEVELS),
  kopiuj: single(COPY_DRAWING_LEVELS),
  sudoku: sudokuGroups,
  symetria: single(SYMMETRY_LEVELS),
  szlaczki: single(PATTERN_LINES_LEVELS),
  zegar: single(CLOCK_LEVELS),
};

/** The level rows of a card for the "Jak to działa" page, from the same data the level list on the bar uses (except the one-level sudoku 4×4 row, written here). */
export function cardLevelGroups(language: LanguageId, id: CardKindId): readonly CardLevelGroup[] {
  return LEVEL_GROUPS[id](language);
}
