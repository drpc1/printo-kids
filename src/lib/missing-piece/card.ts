import type { MissingPieceLevel, MissingPieceLevelId } from "./levels.ts";
import { sameCell, type Cell } from "./measure.ts";
import { differs, differsMirrored, edgeMismatches, isFull, isStruckOut } from "./pieces.ts";
import { familyOfPicture, tellingPartAt } from "./pictures.ts";

/** One picture with a hole and the pieces to choose from; a piece is a field of the same picture. */
export interface MissingPiecePuzzle {
  pictureId: string;
  hole: Cell;
  /** In reading order on the sheet; the right one is the field of the hole. */
  pieces: Cell[];
}

export interface MissingPieceCard {
  levelId: MissingPieceLevelId;
  /** Top to bottom. */
  puzzles: MissingPiecePuzzle[];
}

export type MissingPieceProblem =
  | "settings-mismatch"
  | "wrong-puzzle-count"
  | "cell-outside-grid"
  | "repeated-piece"
  | "unknown-picture"
  | "same-family"
  | "poor-field"
  | "hole-not-a-part"
  | "wrong-piece-count"
  | "not-one-right-piece"
  | "pieces-alike"
  | "piece-fits-hole"
  | "piece-mirrors-right"
  | "struck-out-piece"
  | "answers-in-one-place";

export const PIECES_PER_PUZZLE = 4;

const cellKey = ({ col, row }: Cell): string => `${col},${row}`;

/** Names the level, the pictures, the holes and the order of the pieces, so two cards with one key look the same. */
export function missingPieceCardKey(card: MissingPieceCard): string {
  const puzzles = card.puzzles.map(
    ({ pictureId, hole, pieces }) => `${pictureId}@${cellKey(hole)}=${pieces.map(cellKey).join(" ")}`,
  );
  return [card.levelId, ...puzzles].join(":");
}

/** For every puzzle, the place of the right piece in `pieces`; -1 when it is not there. */
export function answerOf(card: MissingPieceCard): number[] {
  return card.puzzles.map(({ hole, pieces }) => pieces.findIndex((piece) => sameCell(piece, hole)));
}

/** The rules about one puzzle; the fields are already known to lie on the grid and the picture to be on the card. */
function pieceProblems({ pictureId, hole, pieces }: MissingPiecePuzzle, grid: MissingPieceLevel["grid"]) {
  const problems: MissingPieceProblem[] = [];
  const wrong = pieces.filter((piece) => !sameCell(piece, hole));
  if ([hole, ...pieces].some((cell) => !isFull(pictureId, grid, cell))) problems.push("poor-field");
  const alike = pieces.some((a, i) => pieces.slice(i + 1).some((b) => !differs(pictureId, grid, a, b)));
  // The hole shows no piece, yet a wrong piece like the missing one is as good an answer.
  if (alike || wrong.some((piece) => !differs(pictureId, grid, hole, piece))) problems.push("pieces-alike");
  if (wrong.some((piece) => !edgeMismatches(pictureId, grid, hole, piece))) problems.push("piece-fits-hole");
  if (wrong.some((piece) => !differsMirrored(pictureId, grid, hole, piece))) problems.push("piece-mirrors-right");
  if (wrong.some((piece) => isStruckOut(pictureId, grid, hole, piece))) problems.push("struck-out-piece");
  return problems;
}

/**
 * The rules of a card at the level on the bar (PRD Business Logic "Karta „Brakujący element”"). An empty list means
 * the card may be shown: exactly one piece of every puzzle fits its hole.
 */
export function missingPieceCardProblems(
  card: MissingPieceCard,
  level: MissingPieceLevel,
): readonly MissingPieceProblem[] {
  const problems = new Set<MissingPieceProblem>();
  const { grid } = level;
  if (card.levelId !== level.id) problems.add("settings-mismatch");
  if (card.puzzles.length !== level.puzzleCount) problems.add("wrong-puzzle-count");

  const families = card.puzzles.map(({ pictureId }) => familyOfPicture(pictureId));
  if (families.includes(undefined)) problems.add("unknown-picture");
  const known = families.filter((family) => family !== undefined);
  if (new Set(known).size !== known.length) problems.add("same-family");

  const onGrid = ({ col, row }: Cell): boolean =>
    [col, row].every((value) => Number.isInteger(value) && value >= 0 && value < grid);
  for (const puzzle of card.puzzles) {
    const { pictureId, hole, pieces } = puzzle;
    if (pieces.length !== PIECES_PER_PUZZLE) problems.add("wrong-piece-count");
    if (pieces.filter((piece) => sameCell(piece, hole)).length !== 1) problems.add("not-one-right-piece");
    if (new Set(pieces.map(cellKey)).size !== pieces.length) problems.add("repeated-piece");
    if (level.holes === "czesci" && tellingPartAt(pictureId, hole) === undefined) problems.add("hole-not-a-part");
    if (![hole, ...pieces].every(onGrid)) problems.add("cell-outside-grid");
    else if (familyOfPicture(pictureId) !== undefined) {
      for (const problem of pieceProblems(puzzle, grid)) problems.add(problem);
    }
  }

  if (card.puzzles.length > 1 && new Set(answerOf(card)).size === 1) problems.add("answers-in-one-place");
  return [...problems];
}
