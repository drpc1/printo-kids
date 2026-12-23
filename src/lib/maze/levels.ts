import type { PlainMessageKey } from "../../i18n/t.ts";
import type { LevelTextSource } from "../level-text.ts";

export const DEFAULT_LEVEL_ID = "lat5";

export type LevelId = "lat3" | "lat4" | "lat5" | "lat6" | "lat7" | "nastolatek";

export interface MazePoint {
  row: number;
  col: number;
}

export type MazeAlgorithm = "kruskal" | "backtracker";

export interface Level extends LevelTextSource {
  typicalAgeKey: PlainMessageKey;
  id: LevelId;
  columns: number;
  rows: number;
  entrance: MazePoint;
  /** Columns of the bottom row the exit is drawn from. */
  exitColumns: readonly number[];
  algorithm: MazeAlgorithm;
  showCharacter: boolean;
}

export const LEVELS: readonly Level[] = [
  {
    id: "lat3",
    name: 1,
    descriptionKey: "levels.labirynt.lat3",
    typicalAgeKey: "age.about3",
    columns: 9,
    rows: 11,
    entrance: { row: 0, col: 4 },
    exitColumns: [0, 1, 2, 6, 7, 8],
    algorithm: "kruskal",
    showCharacter: true,
  },
  {
    id: "lat4",
    name: 2,
    descriptionKey: "levels.labirynt.lat4",
    typicalAgeKey: "age.about4",
    columns: 11,
    rows: 13,
    entrance: { row: 0, col: 5 },
    exitColumns: [0, 1, 2, 3, 7, 8, 9, 10],
    algorithm: "backtracker",
    showCharacter: true,
  },
  {
    id: "lat5",
    name: 3,
    descriptionKey: "levels.labirynt.lat5",
    typicalAgeKey: "age.about5",
    columns: 13,
    rows: 16,
    entrance: { row: 0, col: 6 },
    exitColumns: [0, 1, 2, 3, 4, 8, 9, 10, 11, 12],
    algorithm: "backtracker",
    showCharacter: true,
  },
  {
    id: "lat6",
    name: 4,
    descriptionKey: "levels.labirynt.lat6",
    typicalAgeKey: "age.about6",
    columns: 15,
    rows: 18,
    entrance: { row: 0, col: 7 },
    exitColumns: [0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 13, 14],
    algorithm: "backtracker",
    showCharacter: true,
  },
  {
    id: "lat7",
    name: 5,
    descriptionKey: "levels.labirynt.lat7",
    typicalAgeKey: "age.7to8",
    columns: 19,
    rows: 23,
    entrance: { row: 0, col: 9 },
    exitColumns: [0, 1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15, 16, 17, 18],
    algorithm: "backtracker",
    showCharacter: true,
  },
  {
    id: "nastolatek",
    name: 6,
    descriptionKey: "levels.labirynt.nastolatek",
    typicalAgeKey: "age.teens",
    columns: 29,
    rows: 35,
    entrance: { row: 0, col: 0 },
    exitColumns: [28],
    algorithm: "backtracker",
    showCharacter: true,
  },
];

export function isLevelId(value: unknown): value is LevelId {
  return LEVELS.some((level) => level.id === value);
}

export function levelById(id: LevelId): Level {
  const level = LEVELS.find((entry) => entry.id === id);
  if (level === undefined) {
    throw new Error(`Unknown level: ${id}`);
  }
  return level;
}
