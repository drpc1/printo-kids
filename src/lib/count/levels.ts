import type { PlainMessageKey } from "../../i18n/t.ts";
import type { LevelTextSource } from "../level-text.ts";

/** The levels of the "Policz" card: what the child counts and up to how much. Numbered, without an age. */
export type CountLevelId = "poziom1" | "poziom2" | "poziom3" | "poziom4";

export interface CountSize {
  width: number;
  height: number;
}

export interface CountLevel extends LevelTextSource {
  id: CountLevelId;
  /** True: one field with all kinds mixed. False: one row per kind. */
  mixed: boolean;
  /** Kinds of pictures on the card (rows, or answers under the mixed field). */
  kinds: number;
  /** Smallest and largest number of pictures of one kind. */
  min: number;
  max: number;
  /** Longer side of a picture, mm. */
  pictureMm: number;
  /** Smallest distance between two pictures, mm. */
  gapMm: number;
  /** Where the pictures lie: the field of one row, or the shared field. */
  field: CountSize;
  /** The empty box for the dots; null on the mixed levels, where the child always writes a number. */
  dots: CountSize | null;
}

export const DEFAULT_COUNT_LEVEL_ID: CountLevelId = "poziom1";

export const COUNT_LEVELS: readonly CountLevel[] = [
  {
    id: "poziom1",
    name: 1,
    descriptionKey: "levels.policz.poziom1",
    mixed: false,
    kinds: 4,
    min: 2,
    max: 5,
    pictureMm: 21,
    gapMm: 4,
    field: { width: 98, height: 52.75 },
    dots: { width: 70, height: 40 },
  },
  {
    id: "poziom2",
    name: 2,
    descriptionKey: "levels.policz.poziom2",
    mixed: false,
    kinds: 4,
    min: 6,
    max: 10,
    pictureMm: 14,
    gapMm: 3,
    field: { width: 118, height: 52.75 },
    dots: { width: 62, height: 42 },
  },
  {
    id: "poziom3",
    name: 3,
    descriptionKey: "levels.policz.poziom3",
    mixed: true,
    kinds: 4,
    min: 4,
    max: 10,
    pictureMm: 19,
    gapMm: 3.5,
    field: { width: 180, height: 175 },
    dots: null,
  },
  {
    id: "poziom4",
    name: 4,
    descriptionKey: "levels.policz.poziom4",
    mixed: true,
    kinds: 3,
    min: 11,
    max: 20,
    pictureMm: 14,
    gapMm: 3.5,
    field: { width: 180, height: 175 },
    dots: null,
  },
];

export const COUNT_LEVEL_IDS: readonly CountLevelId[] = COUNT_LEVELS.map((level) => level.id);

export function countLevelById(id: CountLevelId): CountLevel {
  const level = COUNT_LEVELS.find((candidate) => candidate.id === id);
  if (level === undefined) {
    throw new Error(`Unknown count level ${id}`);
  }
  return level;
}

/** How the child shows the result on a level with rows ("Odpowiedź"). */
export type CountAnswerMode = "kropki" | "zakresl" | "wpisz";

export interface CountAnswerModeInfo {
  id: CountAnswerMode;
  labelKey: PlainMessageKey;
  descriptionKey: PlainMessageKey;
  instructionKey: PlainMessageKey;
  /** What the speaker of the game view reads: its own sentence where the game differs from the paper. */
  screenInstructionKey: PlainMessageKey;
}

export const DEFAULT_COUNT_ANSWER_MODE: CountAnswerMode = "kropki";

export const COUNT_ANSWER_MODES: readonly CountAnswerModeInfo[] = [
  {
    id: "kropki",
    labelKey: "answer.policz.kropki.name",
    descriptionKey: "answer.policz.kropki.description",
    instructionKey: "sheet.policz.kropki.instruction",
    screenInstructionKey: "speech.policz.kropki.instruction",
  },
  {
    id: "zakresl",
    labelKey: "answer.policz.zakresl.name",
    descriptionKey: "answer.policz.zakresl.description",
    instructionKey: "sheet.policz.zakresl.instruction",
    screenInstructionKey: "speech.policz.zakresl.instruction",
  },
  {
    id: "wpisz",
    labelKey: "answer.policz.wpisz.name",
    descriptionKey: "answer.policz.wpisz.description",
    instructionKey: "sheet.policz.wpisz.instruction",
    screenInstructionKey: "sheet.policz.wpisz.instruction",
  },
];

export const COUNT_ANSWER_MODE_IDS: readonly CountAnswerMode[] = COUNT_ANSWER_MODES.map((mode) => mode.id);

export function countAnswerModeById(id: CountAnswerMode): CountAnswerModeInfo {
  const mode = COUNT_ANSWER_MODES.find((candidate) => candidate.id === id);
  if (mode === undefined) {
    throw new Error(`Unknown count answer mode ${id}`);
  }
  return mode;
}
