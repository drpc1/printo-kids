import type { LevelTextSource } from "../level-text.ts";
import type { DictationLevelId } from "../dictation/levels.ts";
import { NONOGRAM_SIZES, type NonogramSize, type NonogramSizeId } from "../nonogram/sizes.ts";

/** The levels of the "Skopiuj obrazek" card. They share their ids with the nonogram sizes and name no age. */
export type CopyDrawingLevelId = NonogramSizeId;

export interface CopyDrawingLevel extends LevelTextSource {
  id: CopyDrawingLevelId;
  /** The nonogram size of the same id: it gives the grid and the symmetry level whose templates draw the picture. */
  size: NonogramSize;
  /** Nominal side of one grid cell in mm; the layout may shrink it when the two grids would not fit. */
  cellSize: number;
  /**
   * The dictation level whose shapes this level draws. Their drawings fit the grid: lat5 in 8×12, lat6 in 12×15 and
   * lat7 in 18×24.
   */
  dictationLevel: DictationLevelId;
}

export const DEFAULT_COPY_DRAWING_LEVEL_ID: CopyDrawingLevelId = "sredni";

function sizeById(id: CopyDrawingLevelId): NonogramSize {
  const size = NONOGRAM_SIZES.find((candidate) => candidate.id === id);
  if (size === undefined) {
    throw new Error(`Unknown nonogram size ${id}`);
  }
  return size;
}

export const COPY_DRAWING_LEVELS: readonly CopyDrawingLevel[] = [
  {
    id: "latwy",
    name: "level.easy",
    descriptionKey: "levels.kopiuj.latwy",
    size: sizeById("latwy"),
    cellSize: 11,
    dictationLevel: "lat5",
  },
  {
    id: "sredni",
    name: "level.medium",
    descriptionKey: "levels.kopiuj.sredni",
    size: sizeById("sredni"),
    cellSize: 7.5,
    dictationLevel: "lat6",
  },
  {
    id: "trudny",
    name: "level.hard",
    descriptionKey: "levels.kopiuj.trudny",
    size: sizeById("trudny"),
    cellSize: 5,
    dictationLevel: "lat7",
  },
];

export function copyDrawingLevelById(id: CopyDrawingLevelId): CopyDrawingLevel {
  const level = COPY_DRAWING_LEVELS.find((candidate) => candidate.id === id);
  if (level === undefined) {
    throw new Error(`Unknown copy-drawing level ${id}`);
  }
  return level;
}
