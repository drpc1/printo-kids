import type { LanguageId } from "../i18n/languages.ts";
import {
  CODING_LEVELS,
  CODING_MODE_IDS,
  DEFAULT_CODING_LEVEL_ID,
  DEFAULT_CODING_MODE_ID,
  type CodingLevelId,
  type CodingModeId,
} from "./coding/levels.ts";
import {
  CLOCK_LEVELS,
  CLOCK_MODE_IDS,
  DEFAULT_CLOCK_LEVEL_ID,
  DEFAULT_CLOCK_MODE_ID,
  type ClockLevelId,
  type ClockModeId,
} from "./clock/levels.ts";
import {
  COUNT_ANSWER_MODE_IDS,
  COUNT_LEVEL_IDS,
  DEFAULT_COUNT_ANSWER_MODE,
  DEFAULT_COUNT_LEVEL_ID,
  type CountAnswerMode,
  type CountLevelId,
} from "./count/levels.ts";
import { COPY_DRAWING_LEVELS, DEFAULT_COPY_DRAWING_LEVEL_ID, type CopyDrawingLevelId } from "./copy-drawing/levels.ts";
import { DEFAULT_DICTATION_LEVEL_ID, DICTATION_LEVELS, type DictationLevelId } from "./dictation/levels.ts";
import { DEFAULT_LEVEL_ID, LEVELS, type LevelId } from "./maze/levels.ts";
import { DEFAULT_MAZE_SHAPE_ID, MAZE_SHAPES, type MazeShapeId } from "./maze/shapes.ts";
import {
  DEFAULT_MATH_CROSSWORD_LEVEL_ID,
  MATH_CROSSWORD_LEVELS,
  type MathCrosswordLevelId,
} from "./math-crossword/levels.ts";
import { defaultMoneyCurrency, MONEY_CURRENCY_IDS, type MoneyCurrencyId } from "./money/currencies.ts";
import { DEFAULT_MONEY_LEVEL_ID, MONEY_LEVEL_IDS, type MoneyLevelId } from "./money/levels.ts";
import { DEFAULT_NONOGRAM_SIZE_ID, NONOGRAM_SIZES, type NonogramSizeId } from "./nonogram/sizes.ts";
import { DEFAULT_ODD_ONE_OUT_LEVEL_ID, ODD_ONE_OUT_LEVELS, type OddOneOutLevelId } from "./odd-one-out/levels.ts";
import { DEFAULT_SHADOWS_LEVEL_ID, SHADOWS_LEVELS, type ShadowsLevelId } from "./shadows/levels.ts";
import { DEFAULT_SHOP_LEVEL, SHOP_LEVEL_IDS } from "./shop/levels.ts";
import type { ShopSettings } from "./shop/types.ts";
import { DEFAULT_NUMBER_MAZE_LEVEL_ID, NUMBER_MAZE_LEVEL_IDS, type NumberMazeLevelId } from "./number-maze/levels.ts";
import { DEFAULT_SIZE_ORDER_LEVEL_ID, SIZE_ORDER_LEVELS, type SizeOrderLevelId } from "./size-order/levels.ts";
import {
  DEFAULT_PATTERN_LINES_LEVEL_ID,
  PATTERN_LINES_LEVELS,
  type PatternLinesLevelId,
} from "./pattern-lines/levels.ts";
import { DEFAULT_SEQUENCE_LEVEL_ID, SEQUENCE_LEVELS, type SequenceLevelId } from "./sequence/levels.ts";
import {
  DEFAULT_SUDOKU_SETTINGS,
  SUDOKU_LEVELS,
  SUDOKU_SIZES,
  sudokuHasSymbolChoice,
  type SudokuLevelId,
  type SudokuSettings,
  type SudokuSize,
  type SudokuSymbols,
} from "./sudoku/levels.ts";
import { DEFAULT_SYMMETRY_LEVEL_ID, SYMMETRY_LEVELS, type SymmetryLevelId } from "./symmetry/levels.ts";
import {
  DEFAULT_OBJECT_CATEGORY_ID,
  OBJECT_CATEGORY_CHOICE_IDS,
  type ObjectCategoryChoiceId,
} from "./symmetry/templates.ts";

/** The bar settings the profile and the device remember for each card kind. */
export interface LabiryntSettings {
  level: LevelId;
  /** As the parent chose it, also when the level does not offer it: read it through `effectiveMazeShape`. */
  shape: MazeShapeId;
}

export interface SymmetrySettings {
  level: SymmetryLevelId;
  colors: boolean;
  category: ObjectCategoryChoiceId;
}

export interface SequenceSettings {
  level: SequenceLevelId;
  colors: boolean;
}

export interface MoneySettings {
  level: MoneyLevelId;
  currency: MoneyCurrencyId;
  colors: boolean;
}

/**
 * The money card as it is stored. A record from before the currencies has none, and it stays without one until the bar
 * of this card is saved: the page fills it with the currency of its language (`cardSettingsOf`).
 */
export type StoredMoneySettings = Omit<MoneySettings, "currency"> & Partial<Pick<MoneySettings, "currency">>;

/** "Sklepik" (S-82): its currency is its own, not the one of "Kto ma więcej"; stored like that one. */
export type StoredShopSettings = Omit<ShopSettings, "currency"> & Partial<Pick<ShopSettings, "currency">>;

export interface OddOneOutSettings {
  level: OddOneOutLevelId;
  colors: boolean;
}

/** "Od najmniejszego" (S-48): the level lays out a new card, the colors do not. */
export interface SizeOrderSettings {
  level: SizeOrderLevelId;
  colors: boolean;
}

/** "Policz" (S-79): the level lays out a new card; "Odpowiedź" (row levels only) and colors do not. */
export interface CountSettings {
  level: CountLevelId;
  answerMode: CountAnswerMode;
  colors: boolean;
}

/** "Cienie" (S-47): the level is the only setting; it lays out a new card. */
export interface ShadowsSettings {
  level: ShadowsLevelId;
}

/** "Labirynt liczbowy" (S-49): the level is the only setting; it lays out a new card. */
export interface NumberMazeSettings {
  level: NumberMazeLevelId;
}

export interface SudokuCardSettings extends SudokuSettings {
  colors: boolean;
}

export interface NonogramSettings {
  level: NonogramSizeId;
  category: ObjectCategoryChoiceId;
}

export interface DictationSettings {
  level: DictationLevelId;
  category: ObjectCategoryChoiceId;
}

export interface CopyDrawingSettings {
  level: CopyDrawingLevelId;
  category: ObjectCategoryChoiceId;
  colors: boolean;
}

export interface PatternLinesSettings {
  level: PatternLinesLevelId;
  lines: boolean;
}

export interface MathCrosswordSettings {
  level: MathCrosswordLevelId;
}

/** "Zegar" (S-41): every one of the three lays out a new card. */
export interface ClockSettings {
  level: ClockLevelId;
  mode: ClockModeId;
  h24: boolean;
}

/** "Kodowanie" (S-42): both choices lay out a new card. */
export interface CodingSettings {
  level: CodingLevelId;
  mode: CodingModeId;
}

export interface CardSettingsMap {
  labirynt?: LabiryntSettings;
  symetria?: SymmetrySettings;
  sekwencje?: SequenceSettings;
  sudoku?: SudokuCardSettings;
  nonogram?: NonogramSettings;
  dyktando?: DictationSettings;
  pieniadze?: StoredMoneySettings;
  niepasuje?: OddOneOutSettings;
  kopiuj?: CopyDrawingSettings;
  szlaczki?: PatternLinesSettings;
  krzyzowka?: MathCrosswordSettings;
  zegar?: ClockSettings;
  kodowanie?: CodingSettings;
  odnajmniejszego?: SizeOrderSettings;
  liczby?: NumberMazeSettings;
  cienie?: ShadowsSettings;
  policz?: CountSettings;
  sklepik?: StoredShopSettings;
}

export type CardSettingsId = keyof CardSettingsMap;

export const CARD_SETTINGS_IDS: readonly CardSettingsId[] = [
  "labirynt",
  "symetria",
  "sekwencje",
  "sudoku",
  "nonogram",
  "dyktando",
  "pieniadze",
  "niepasuje",
  "kopiuj",
  "szlaczki",
  "krzyzowka",
  "zegar",
  "kodowanie",
  "odnajmniejszego",
  "liczby",
  "cienie",
  "policz",
  "sklepik",
];

type StoredCards = { [K in CardSettingsId]-?: NonNullable<CardSettingsMap[K]> };

/** The settings as a page uses them: like the stored ones, with the currency always there. */
type FullCards = Omit<StoredCards, "pieniadze" | "sklepik"> & { pieniadze: MoneySettings; sklepik: ShopSettings };

/** The settings of one card, every field present. */
export type CardSettingsOf<K extends CardSettingsId> = FullCards[K];

/** A card with money has no currency here: its default depends on the language of the page. */
const DEFAULTS: StoredCards = {
  labirynt: { level: DEFAULT_LEVEL_ID, shape: DEFAULT_MAZE_SHAPE_ID },
  symetria: { level: DEFAULT_SYMMETRY_LEVEL_ID, colors: false, category: DEFAULT_OBJECT_CATEGORY_ID },
  sekwencje: { level: DEFAULT_SEQUENCE_LEVEL_ID, colors: false },
  sudoku: { ...DEFAULT_SUDOKU_SETTINGS, colors: false },
  nonogram: { level: DEFAULT_NONOGRAM_SIZE_ID, category: DEFAULT_OBJECT_CATEGORY_ID },
  dyktando: { level: DEFAULT_DICTATION_LEVEL_ID, category: DEFAULT_OBJECT_CATEGORY_ID },
  pieniadze: { level: DEFAULT_MONEY_LEVEL_ID, colors: false },
  niepasuje: { level: DEFAULT_ODD_ONE_OUT_LEVEL_ID, colors: false },
  kopiuj: { level: DEFAULT_COPY_DRAWING_LEVEL_ID, category: DEFAULT_OBJECT_CATEGORY_ID, colors: false },
  szlaczki: { level: DEFAULT_PATTERN_LINES_LEVEL_ID, lines: true },
  krzyzowka: { level: DEFAULT_MATH_CROSSWORD_LEVEL_ID },
  zegar: { level: DEFAULT_CLOCK_LEVEL_ID, mode: DEFAULT_CLOCK_MODE_ID, h24: false },
  kodowanie: { level: DEFAULT_CODING_LEVEL_ID, mode: DEFAULT_CODING_MODE_ID },
  odnajmniejszego: { level: DEFAULT_SIZE_ORDER_LEVEL_ID, colors: false },
  liczby: { level: DEFAULT_NUMBER_MAZE_LEVEL_ID },
  cienie: { level: DEFAULT_SHADOWS_LEVEL_ID },
  policz: { level: DEFAULT_COUNT_LEVEL_ID, answerMode: DEFAULT_COUNT_ANSWER_MODE, colors: false },
  sklepik: { level: DEFAULT_SHOP_LEVEL, colors: false },
};

/** The cards whose currency follows the language of the page until the parent picks one. */
function hasCurrency(cardId: CardSettingsId): boolean {
  return cardId === "pieniadze" || cardId === "sklepik";
}

export function defaultCardSettings<K extends CardSettingsId>(language: LanguageId, cardId: K): CardSettingsOf<K> {
  return cardSettingsOf(language, {}, cardId);
}

/**
 * The settings of one card: the stored ones when there are some, otherwise the defaults. A stored currency always wins;
 * a missing one is the default of `language`, the language of the page.
 */
export function cardSettingsOf<K extends CardSettingsId>(
  language: LanguageId,
  map: CardSettingsMap,
  cardId: K,
): CardSettingsOf<K> {
  const settings = { ...(map[cardId] ?? DEFAULTS[cardId]) };
  if (hasCurrency(cardId)) {
    const money = settings as StoredMoneySettings;
    money.currency ??= defaultMoneyCurrency(language);
  }
  return settings as unknown as CardSettingsOf<K>;
}

/** A new map with `patch` applied to one card. The result is normalized, so an impossible combination never persists. */
export function withCardSettings<K extends CardSettingsId>(
  language: LanguageId,
  map: CardSettingsMap,
  cardId: K,
  patch: Partial<CardSettingsOf<K>>,
): CardSettingsMap {
  const next = normalizeCard(cardId, { ...cardSettingsOf(language, map, cardId), ...patch });
  return { ...map, [cardId]: next };
}

/**
 * Reads the stored `cards` field of a profile or of the last-used parameters. Anything unreadable becomes the
 * default of that one field; a card that is absent stays absent, so the page starts from its defaults. So does the
 * currency of a card with money: its default depends on the language of the page, which a stored record does not know.
 */
export function parseCardSettings(raw: unknown): CardSettingsMap {
  if (!isRecord(raw)) {
    return {};
  }

  const map: CardSettingsMap = {};
  for (const cardId of CARD_SETTINGS_IDS) {
    const stored = raw[cardId];
    if (isRecord(stored)) {
      Object.assign(map, { [cardId]: parseCard(cardId, stored) });
    }
  }

  return map;
}

/**
 * Reads the `cards` field of a stored record together with the maze level it used to carry in a top-level `level`
 * (profiles and last-used parameters before the maze joined `cards`). The maze level is the stored `cards.labirynt`
 * level when it is valid, otherwise a valid legacy `level`, otherwise the default. A record that has neither a
 * maze card nor a valid legacy level gets no maze entry, so the page starts from its default. A legacy level keeps the
 * shape stored in `cards.labirynt`, if there is one.
 */
export function parseStoredCards(record: unknown): CardSettingsMap {
  if (!isRecord(record)) {
    return {};
  }

  const map = parseCardSettings(record.cards);
  const legacy = record.level;
  if (!isMazeLevel(legacy)) {
    return map;
  }

  const stored = isRecord(record.cards) ? record.cards.labirynt : undefined;
  const storedLevel = isRecord(stored) ? stored.level : undefined;
  if (isMazeLevel(storedLevel)) {
    return map;
  }

  return { ...map, labirynt: { ...(map.labirynt ?? DEFAULTS.labirynt), level: legacy } };
}

function isMazeLevel(value: unknown): value is LevelId {
  return typeof value === "string" && LEVELS.some((level) => level.id === value);
}

function parseCard<K extends CardSettingsId>(cardId: K, stored: Record<string, unknown>): StoredCards[K] {
  const parsed: Record<string, unknown> = {};
  for (const [field, fallback] of Object.entries(DEFAULTS[cardId])) {
    parsed[field] = fieldValue(cardId, field, stored[field], fallback);
  }
  if (hasCurrency(cardId) && MONEY_CURRENCY_IDS.includes(stored.currency as MoneyCurrencyId)) {
    parsed.currency = stored.currency;
  }

  return normalizeCard(cardId, parsed as unknown as CardSettingsOf<K>);
}

function fieldValue(cardId: CardSettingsId, field: string, value: unknown, fallback: unknown): unknown {
  if (field === "colors" || field === "lines" || field === "h24") {
    return typeof value === "boolean" ? value : fallback;
  }
  if (field === "category") {
    return OBJECT_CATEGORY_CHOICE_IDS.some((id) => id === value) ? value : fallback;
  }
  if (field === "answerMode") {
    return COUNT_ANSWER_MODE_IDS.some((id) => id === value) ? value : fallback;
  }
  if (field === "shape") {
    return MAZE_SHAPES.some((shape) => shape.id === value) ? value : fallback;
  }
  if (field === "size") {
    return SUDOKU_SIZES.some((size) => size.id === value) ? value : fallback;
  }
  if (field === "symbols") {
    return value === "shapes" || value === "digits" ? value : fallback;
  }
  if (field === "mode") {
    // Each card has its own modes: a stored mode of another card is not one of these.
    const modeIds: readonly unknown[] = cardId === "kodowanie" ? CODING_MODE_IDS : CLOCK_MODE_IDS;
    return modeIds.includes(value) ? value : fallback;
  }

  return levelIds(cardId).includes(value as string) ? value : fallback;
}

/** The ids a card's `level` field may hold. */
function levelIds(cardId: CardSettingsId): readonly string[] {
  switch (cardId) {
    case "labirynt":
      return LEVELS.map((level) => level.id);
    case "symetria":
      return SYMMETRY_LEVELS.map((level) => level.id);
    case "sekwencje":
      return SEQUENCE_LEVELS.map((level) => level.id);
    case "sudoku":
      return SUDOKU_LEVELS.map((level) => level.id);
    case "nonogram":
      return NONOGRAM_SIZES.map((size) => size.id);
    case "dyktando":
      return DICTATION_LEVELS.map((level) => level.id);
    case "pieniadze":
      return MONEY_LEVEL_IDS;
    case "niepasuje":
      return ODD_ONE_OUT_LEVELS.map((level) => level.id);
    case "kopiuj":
      return COPY_DRAWING_LEVELS.map((level) => level.id);
    case "szlaczki":
      return PATTERN_LINES_LEVELS.map((level) => level.id);
    case "krzyzowka":
      return MATH_CROSSWORD_LEVELS.map((level) => level.id);
    case "zegar":
      return CLOCK_LEVELS.map((level) => level.id);
    case "kodowanie":
      return CODING_LEVELS.map((level) => level.id);
    case "odnajmniejszego":
      return SIZE_ORDER_LEVELS.map((level) => level.id);
    case "liczby":
      return NUMBER_MAZE_LEVEL_IDS;
    case "cienie":
      return SHADOWS_LEVELS.map((level) => level.id);
    case "policz":
      return COUNT_LEVEL_IDS;
    case "sklepik":
      return SHOP_LEVEL_IDS;
  }
}

function normalizeCard<K extends CardSettingsId>(cardId: K, settings: CardSettingsOf<K>): CardSettingsOf<K> {
  if (cardId !== "sudoku") {
    return settings;
  }

  return normalizeSudoku(settings as unknown as SudokuCardSettings) as unknown as CardSettingsOf<K>;
}

/**
 * 4×4 offers only shapes. The bar hides the level at 4×4 and the colors switch for digits, but both values stay, so
 * going back to 6×6 or to shapes brings them back as they were.
 */
function normalizeSudoku(settings: SudokuCardSettings): SudokuCardSettings {
  const size: SudokuSize = settings.size;
  const level: SudokuLevelId = settings.level;
  const symbols: SudokuSymbols = sudokuHasSymbolChoice(size) ? settings.symbols : "shapes";
  const colors = settings.colors;
  return { size, level, symbols, colors };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
