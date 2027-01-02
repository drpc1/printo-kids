import type { Grid } from "./measure.ts";

/** The levels of "Brakujący element": a part the child can name, then any field, then any smaller field (PRD US-61). */
export type MissingPieceLevelId = "latwy" | "sredni" | "trudny";

/** The settings of the card: nothing but the level. */
export interface MissingPieceSettings {
  level: MissingPieceLevelId;
}

/** Which holes a level draws: only those of the list of parts, or any field that keeps the rules. */
export type MissingPieceHoles = "czesci" | "dowolne";

export interface MissingPieceLevel {
  id: MissingPieceLevelId;
  puzzleCount: number;
  grid: Grid;
  holes: MissingPieceHoles;
}

export const MISSING_PIECE_LEVELS: readonly MissingPieceLevel[] = [
  { id: "latwy", puzzleCount: 3, grid: 3, holes: "czesci" },
  { id: "sredni", puzzleCount: 3, grid: 3, holes: "dowolne" },
  { id: "trudny", puzzleCount: 3, grid: 4, holes: "dowolne" },
];

export function missingPieceLevelById(id: MissingPieceLevelId): MissingPieceLevel {
  const level = MISSING_PIECE_LEVELS.find((candidate) => candidate.id === id);
  if (level === undefined) {
    throw new Error(`Unknown missing piece level ${id}`);
  }
  return level;
}
