import { languageTag, type LanguageId } from "../../i18n/languages.ts";
import { t } from "../../i18n/t.ts";
import { levelBarLabel, levelLabel, type LevelName, type LevelOption } from "../level-text.ts";
import { pieceKind, PIECES, type MoneyCurrencyId } from "./currencies.ts";
import { MAX_NOTES, MAX_NOTES_WITHOUT_COINS, MAX_PIECES, MONEY_SHEET } from "./sheet.ts";

/** The levels of the "Kto ma więcej" card. The card does not name its levels after an age. */
export type MoneyLevelId = "latwy" | "sredni" | "trudny";

export const MONEY_LEVEL_IDS: readonly MoneyLevelId[] = ["latwy", "sredni", "trudny"];

export interface MoneyLevel {
  id: MoneyLevelId;
  currency: MoneyCurrencyId;
  /** The word of the level; see level-text.ts. */
  name: LevelName;
  /** The values (whole units of the currency) a pile may hold; what is a coin and what a note is in `currencies.ts`. */
  nominals: readonly number[];
  /** Largest value of one pile. */
  maxSum: number;
  /** Most pieces in one pile (the layout draws exactly this many). */
  maxPieces: number;
  /** Most notes in one pile; more would not fit the pile frame. */
  maxNotes: number;
  rowCount: number;
  /** A row "misleads" when the pile with fewer pieces is worth more. The card has between these two many such rows. */
  misleadingMin: number;
  misleadingMax: number;
}

export const DEFAULT_MONEY_LEVEL_ID: MoneyLevelId = "sredni";

/**
 * The nominals and the largest pile of each level and currency. The easy level has coins only, except in dollars, which have
 * notes only (1 and 5 $ on the easy level). The hard level reaches 100 (notes of 50 and 100), in pounds 50, their largest note.
 */
const SPECS: Record<MoneyCurrencyId, Record<MoneyLevelId, { nominals: readonly number[]; maxSum: number }>> = {
  pln: {
    latwy: { nominals: [1, 2, 5], maxSum: 10 },
    sredni: { nominals: [1, 2, 5], maxSum: 20 },
    trudny: { nominals: [1, 2, 5, 10, 20, 50, 100], maxSum: 200 },
  },
  eur: {
    latwy: { nominals: [1, 2], maxSum: 10 },
    sredni: { nominals: [1, 2, 5], maxSum: 20 },
    trudny: { nominals: [1, 2, 5, 10, 20, 50, 100], maxSum: 200 },
  },
  usd: {
    latwy: { nominals: [1, 5], maxSum: 10 },
    sredni: { nominals: [1, 5, 10], maxSum: 20 },
    trudny: { nominals: [1, 5, 10, 20, 50, 100], maxSum: 200 },
  },
  gbp: {
    latwy: { nominals: [1, 2], maxSum: 10 },
    sredni: { nominals: [1, 2, 5], maxSum: 20 },
    trudny: { nominals: [1, 2, 5, 10, 20, 50], maxSum: 200 },
  },
};

const NAMES: Record<MoneyLevelId, LevelName> = { latwy: "level.easy", sredni: "level.medium", trudny: "level.hard" };

const MISLEADING: Record<MoneyLevelId, { min: number; max: number }> = {
  latwy: { min: 0, max: 0 },
  sredni: { min: 2, max: 2 },
  trudny: { min: 3, max: 5 },
};

/** Values with the sign of their currency, as the language writes them: "1, 2 i 5 zł", "€1 and €2". */
function writeValues(language: LanguageId, currency: MoneyCurrencyId, values: readonly number[]): string {
  const joined = new Intl.ListFormat(languageTag(language), { type: "conjunction" }).format(
    values.map((value) => t(language, `money.value.${currency}`, { value })),
  );
  return t(language, `money.list.${currency}`, { values: joined });
}

/** Half a sentence about what changes, composed from the nominals of the level. */
export function moneyLevelDescription(language: LanguageId, level: MoneyLevel): string {
  const { id, currency, nominals } = level;
  if (id === "trudny") {
    const amount = writeValues(language, currency, nominals.slice(-1));
    return PIECES[currency].some((piece) => piece.kind === "coin")
      ? t(language, "money.level.trudnyCoinsAndNotes", { amount })
      : t(language, "money.level.trudnyNotes", { amount });
  }
  const parts = (["coin", "note"] as const).flatMap((kind) => {
    const values = nominals.filter((value) => pieceKind(value, currency) === kind);
    if (values.length === 0) {
      return [];
    }
    const form = values.length === 1 ? "one" : "many";
    return [t(language, `money.${kind}.${form}`, { values: writeValues(language, currency, values) })];
  });
  return t(language, `money.level.${id}`, { pieces: parts.join(", ") });
}

/** The level as the level list and "Jak to działa" show it. */
export function moneyLevelOption(language: LanguageId, level: MoneyLevel): LevelOption<MoneyLevelId> {
  return {
    id: level.id,
    label: levelLabel(language, level.name),
    barLabel: levelBarLabel(language, level.name),
    description: moneyLevelDescription(language, level),
  };
}

function buildLevel(id: MoneyLevelId, currency: MoneyCurrencyId): MoneyLevel {
  const { nominals, maxSum } = SPECS[currency][id];
  return {
    id,
    currency,
    name: NAMES[id],
    nominals,
    maxSum,
    maxPieces: MAX_PIECES[id],
    maxNotes: PIECES[currency].some((piece) => piece.kind === "coin") ? MAX_NOTES : MAX_NOTES_WITHOUT_COINS,
    rowCount: MONEY_SHEET.rowCount,
    misleadingMin: MISLEADING[id].min,
    misleadingMax: MISLEADING[id].max,
  };
}

/** The three levels of one currency, from the easiest. */
export function moneyLevels(currency: MoneyCurrencyId): readonly MoneyLevel[] {
  return MONEY_LEVEL_IDS.map((id) => buildLevel(id, currency));
}

export function moneyLevelById(id: MoneyLevelId, currency: MoneyCurrencyId): MoneyLevel {
  if (!MONEY_LEVEL_IDS.includes(id)) {
    throw new Error(`Unknown money level ${id}`);
  }
  return buildLevel(id, currency);
}
