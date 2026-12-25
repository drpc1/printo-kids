import type { PlainMessageKey } from "../../i18n/t.ts";
import type { LevelTextSource } from "../level-text.ts";

/** The levels of the "Labirynt liczbowy" card. Numbers, no age (decision 2026-11-20). */
export type NumberMazeLevelId = "poziom1" | "poziom2" | "poziom3" | "poziom4" | "poziom5" | "poziom6";

export interface NumberMazeLevel extends LevelTextSource {
  id: NumberMazeLevelId;
  /** Grid size: columns across, rows down. */
  cols: number;
  rows: number;
  /** The number on the start; every next cell of the path adds `step`. */
  first: number;
  step: number;
  /** How many numbers the path has, start and goal included. */
  count: number;
  /** A trap stands at most this many steps from the numbers of the path cells next to it (tempting traps). */
  near: number;
  /** The instruction at the top of the card. */
  instructionKey: PlainMessageKey;
  /**
   * What the speaker of the game view reads (GitHub 683): the numbers in words, since a voice reads "1, 2, 3…" and
   * "co 2" badly, and the child leads a finger instead of drawing.
   */
  screenInstruction: string;
}

export const DEFAULT_NUMBER_MAZE_LEVEL_ID: NumberMazeLevelId = "poziom1";

const BY_ONE = "sheet.liczby.byOne.instruction";
const BY_ONE_SCREEN = "Prowadź palcem po liczbach: jeden, dwa, trzy i dalej, od startu do mety.";

// Values from the accepted mockup (context/changes/number-maze-card/, PRD Business Logic); the trial print decides.
// Every path length keeps the parity of the shortest path to the goal, so the goal can be reached.
export const NUMBER_MAZE_LEVELS: readonly NumberMazeLevel[] = [
  {
    id: "poziom1",
    name: 1,
    descriptionKey: "levels.liczby.poziom1",
    cols: 5,
    rows: 5,
    first: 1,
    step: 1,
    count: 15,
    near: 3,
    instructionKey: BY_ONE,
    screenInstruction: BY_ONE_SCREEN,
  },
  {
    id: "poziom2",
    name: 2,
    descriptionKey: "levels.liczby.poziom2",
    cols: 5,
    rows: 6,
    first: 1,
    step: 1,
    count: 20,
    near: 3,
    instructionKey: BY_ONE,
    screenInstruction: BY_ONE_SCREEN,
  },
  {
    id: "poziom3",
    name: 3,
    descriptionKey: "levels.liczby.poziom3",
    cols: 6,
    rows: 7,
    first: 1,
    step: 1,
    count: 30,
    near: 2,
    instructionKey: BY_ONE,
    screenInstruction: BY_ONE_SCREEN,
  },
  {
    id: "poziom4",
    name: 4,
    descriptionKey: "levels.liczby.poziom4",
    cols: 8,
    rows: 9,
    first: 1,
    step: 1,
    count: 50,
    near: 2,
    instructionKey: BY_ONE,
    screenInstruction: BY_ONE_SCREEN,
  },
  {
    id: "poziom5",
    name: 5,
    descriptionKey: "levels.liczby.poziom5",
    cols: 6,
    rows: 7,
    first: 2,
    step: 2,
    count: 30,
    near: 2,
    instructionKey: "sheet.liczby.byTwo.instruction",
    screenInstruction: "Licz co dwa: dwa, cztery, sześć i dalej, od startu do mety.",
  },
  {
    id: "poziom6",
    name: 6,
    descriptionKey: "levels.liczby.poziom6",
    cols: 7,
    rows: 8,
    first: 5,
    step: 5,
    count: 40,
    near: 2,
    instructionKey: "sheet.liczby.byFive.instruction",
    screenInstruction: "Licz co pięć: pięć, dziesięć, piętnaście i dalej, od startu do mety.",
  },
];

export const NUMBER_MAZE_LEVEL_IDS: readonly NumberMazeLevelId[] = NUMBER_MAZE_LEVELS.map((level) => level.id);

export function numberMazeLevelById(id: NumberMazeLevelId): NumberMazeLevel {
  const level = NUMBER_MAZE_LEVELS.find((candidate) => candidate.id === id);
  if (level === undefined) {
    throw new Error(`Unknown number-maze level ${id}`);
  }
  return level;
}

/** The number on the goal. */
export function lastNumber(level: NumberMazeLevel): number {
  return level.first + level.step * (level.count - 1);
}
