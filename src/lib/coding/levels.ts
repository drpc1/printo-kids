// Levels and modes of the "Kodowanie" card (S-42): one place shared by the generator, the sheet, the thumbnail and the
// tests. The tables follow the plan (context/changes/coding-card/plan.md) and the PRD (US-35, US-36, Business Logic
// "Karta kodowania").

import type { PlainMessageKey } from "../../i18n/t.ts";
import type { LevelTextSource } from "../level-text.ts";

export type CodingLevelId = "poziom1" | "poziom2" | "poziom3" | "poziom4";

export interface CodingLevel extends LevelTextSource {
  id: CodingLevelId;
  /** Grid size in cells. */
  cols: number;
  rows: number;
  /** Side of a grid cell, mm. */
  cell: number;
  /** Share of cells that are obstacles (each cell is drawn with this chance). */
  obstacles: number;
  /** Length of the path in steps, both ends included. */
  pathMin: number;
  pathMax: number;
  /** The path turns at least this many times. */
  turnsMin: number;
  /** Whether consecutive steps in one direction are written as one command ("3 →"). */
  grouped: boolean;
  /** How many of the first answer boxes of a Zapisz card are filled in grey as an example. */
  exampleCells: number;
  /** The most answer boxes (steps, or commands when grouped) a card of this level has; they must fit under the grid. */
  maxAnswers: number;
}

export const DEFAULT_CODING_LEVEL_ID: CodingLevelId = "poziom1";

export const CODING_LEVELS: readonly CodingLevel[] = [
  {
    id: "poziom1",
    name: 1,
    descriptionKey: "levels.kodowanie.poziom1",
    cols: 5,
    rows: 5,
    cell: 34,
    obstacles: 0.24,
    pathMin: 6,
    pathMax: 8,
    turnsMin: 1,
    grouped: false,
    exampleCells: 1,
    maxAnswers: 8,
  },
  {
    id: "poziom2",
    name: 2,
    descriptionKey: "levels.kodowanie.poziom2",
    cols: 6,
    rows: 6,
    cell: 29,
    obstacles: 0.26,
    pathMin: 9,
    pathMax: 12,
    turnsMin: 2,
    grouped: false,
    exampleCells: 1,
    maxAnswers: 12,
  },
  {
    id: "poziom3",
    name: 3,
    descriptionKey: "levels.kodowanie.poziom3",
    cols: 8,
    rows: 8,
    cell: 22,
    obstacles: 0.28,
    pathMin: 13,
    pathMax: 17,
    turnsMin: 3,
    grouped: false,
    exampleCells: 2,
    maxAnswers: 17,
  },
  {
    id: "poziom4",
    name: 4,
    descriptionKey: "levels.kodowanie.poziom4",
    cols: 10,
    rows: 10,
    cell: 18,
    obstacles: 0.3,
    pathMin: 18,
    pathMax: 24,
    turnsMin: 4,
    grouped: true,
    exampleCells: 2,
    // Four rows of "3 →" boxes (27 × 16 mm, six to a row) no longer fit under a 180 mm grid; three rows do.
    maxAnswers: 18,
  },
];

export function codingLevelById(id: CodingLevelId): CodingLevel {
  const level = CODING_LEVELS.find((candidate) => candidate.id === id);
  if (level === undefined) {
    throw new Error(`Unknown coding level ${id}`);
  }
  return level;
}

/** What the child does: write the way down, or follow the given arrows. */
export type CodingModeId = "zapisz" | "wykonaj";

export interface CodingMode {
  id: CodingModeId;
  /** Name in the mode list and after "Tryb:" on the bar. */
  labelKey: PlainMessageKey;
  /** Half a sentence about what the child does. */
  descriptionKey: PlainMessageKey;
  /** The one instruction of the card in this mode. */
  instructionKey: PlainMessageKey;
  /** Zapisz on a level that writes "n →": the instruction names the number of cells. */
  instructionGroupedKey: PlainMessageKey;
  /**
   * What the speaker of the game view reads (GitHub 683) when the game differs from the paper; `null` reads the card's
   * instruction. Wykonaj on screen leads the character instead of circling a picture.
   */
  screenInstructionKey: PlainMessageKey | null;
}

export const DEFAULT_CODING_MODE_ID: CodingModeId = "zapisz";

export const CODING_MODES: readonly CodingMode[] = [
  {
    id: "zapisz",
    labelKey: "mode.kodowanie.zapisz.name",
    descriptionKey: "mode.kodowanie.zapisz.description",
    instructionKey: "sheet.kodowanie.zapisz.instruction",
    instructionGroupedKey: "sheet.kodowanie.zapisz.instructionGrouped",
    screenInstructionKey: null,
  },
  {
    id: "wykonaj",
    labelKey: "mode.kodowanie.wykonaj.name",
    descriptionKey: "mode.kodowanie.wykonaj.description",
    instructionKey: "sheet.kodowanie.wykonaj.instruction",
    instructionGroupedKey: "sheet.kodowanie.wykonaj.instruction",
    screenInstructionKey: "speech.kodowanie.wykonaj.instruction",
  },
];

export const CODING_MODE_IDS: readonly CodingModeId[] = CODING_MODES.map((mode) => mode.id);

export function codingModeById(id: CodingModeId): CodingMode {
  const mode = CODING_MODES.find((candidate) => candidate.id === id);
  if (mode === undefined) {
    throw new Error(`Unknown coding mode ${id}`);
  }
  return mode;
}

/** The sentence at the top of the card for a level and a mode. */
export function codingInstructionKey(level: CodingLevel, mode: CodingMode): PlainMessageKey {
  return level.grouped ? mode.instructionGroupedKey : mode.instructionKey;
}

/** The sentence the speaker of the game view reads (GitHub 683): the mode's screen sentence, else the card's own. */
export function codingScreenInstructionKey(level: CodingLevel, mode: CodingMode): PlainMessageKey {
  return mode.screenInstructionKey ?? codingInstructionKey(level, mode);
}
