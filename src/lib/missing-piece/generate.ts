import {
  missingPieceCardKey,
  missingPieceCardProblems,
  type MissingPieceCard,
  type MissingPiecePuzzle,
} from "./card.ts";
import type { MissingPieceLevel } from "./levels.ts";
import { cellsOf, type Cell } from "./measure.ts";
import { differs, isFull, isWrongFor } from "./pieces.ts";
import { familyOfPicture, MISSING_PIECE_FAMILIES, MISSING_PIECE_PICTURES, tellingPartAt } from "./pictures.ts";

/** Draws again at most this many times before giving up. */
export const MAX_ATTEMPTS = 50;

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

const PICTURES_OF_FAMILY = new Map(
  MISSING_PIECE_FAMILIES.map((family) => [
    family,
    MISSING_PIECE_PICTURES.filter((pictureId) => familyOfPicture(pictureId) === family),
  ]),
);

export interface PuzzleHole {
  hole: Cell;
  /** Every three wrong pieces that may stand together next to the right one. */
  wrong: [Cell, Cell, Cell][];
}

/** The holes of a picture that make a puzzle of the level. */
export function puzzleHoles(pictureId: string, level: MissingPieceLevel): PuzzleHole[] {
  const { grid } = level;
  const apart = (a: Cell, b: Cell): boolean => differs(pictureId, grid, a, b);
  return cellsOf(grid).flatMap((hole) => {
    if (level.holes === "czesci" && tellingPartAt(pictureId, hole) === undefined) return [];
    if (!isFull(pictureId, grid, hole)) return [];
    const allowed = cellsOf(grid).filter((piece) => isWrongFor(pictureId, grid, hole, piece));
    const wrong = allowed.flatMap((a, i) =>
      allowed.slice(i + 1).flatMap((b, j) =>
        apart(a, b)
          ? allowed
              .slice(i + j + 2)
              .filter((c) => apart(a, c) && apart(b, c))
              .map((c): [Cell, Cell, Cell] => [a, b, c])
          : [],
      ),
    );
    return wrong.length > 0 ? [{ hole, wrong }] : [];
  });
}

/** A puzzle from one picture of the family, every picture that has a hole equally likely; null when none has. */
function drawPuzzle(family: string, level: MissingPieceLevel, random: () => number): MissingPiecePuzzle | null {
  for (const pictureId of shuffle(PICTURES_OF_FAMILY.get(family) ?? [], random)) {
    const holes = puzzleHoles(pictureId, level);
    if (holes.length === 0) continue;
    const { hole, wrong } = pick(holes, random);
    return { pictureId, hole, pieces: shuffle([hole, ...pick(wrong, random)], random) };
  }
  return null;
}

/** Puzzles from different families, drawn until the card is full. */
function drawPuzzles(level: MissingPieceLevel, random: () => number): MissingPiecePuzzle[] {
  const puzzles: MissingPiecePuzzle[] = [];
  for (const family of shuffle(MISSING_PIECE_FAMILIES, random)) {
    if (puzzles.length === level.puzzleCount) break;
    const puzzle = drawPuzzle(family, level, random);
    if (puzzle !== null) puzzles.push(puzzle);
  }
  return puzzles;
}

/** A valid card of the level whose key differs from `previousKey`, or null after MAX_ATTEMPTS draws. */
export function generateMissingPieceCard(
  random: () => number,
  level: MissingPieceLevel,
  previousKey: string | null = null,
): MissingPieceCard | null {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const card: MissingPieceCard = { levelId: level.id, puzzles: drawPuzzles(level, random) };
    if (missingPieceCardKey(card) !== previousKey && missingPieceCardProblems(card, level).length === 0) return card;
  }
  return null;
}
