import type { MissingPieceCard } from "./card.ts";
import { missingPieceLevelById } from "./levels.ts";
import type { Cell } from "./measure.ts";
import { MISSING_PIECE_SHEET } from "./sheet.ts";

/** Slack for floating point error at the edge of the margin. */
const EPSILON = 1e-6;

export interface SquareField {
  x: number;
  y: number;
  size: number;
}

export interface MissingPiecePuzzleLayout {
  picture: SquareField;
  /** The missing field of the picture. */
  hole: SquareField;
  /** In the order of `pieces` of the puzzle: two rows of two, each as big as the hole. */
  pieces: SquareField[];
}

export interface MissingPieceSheetLayout {
  page: { width: number; height: number };
  /** The instruction: the speech band with a character, the plain line without one. */
  band: { y: number; height: number };
  puzzles: MissingPiecePuzzleLayout[];
  /** Heights of the light lines between two puzzles, from margin to margin. */
  dividers: number[];
}

const overlap = (a: SquareField, b: SquareField): boolean =>
  a.x < b.x + b.size - EPSILON &&
  b.x < a.x + a.size - EPSILON &&
  a.y < b.y + b.size - EPSILON &&
  b.y < a.y + a.size - EPSILON;

const inside = (inner: SquareField, outer: { x0: number; y0: number; x1: number; y1: number }): boolean =>
  inner.x >= outer.x0 - EPSILON &&
  inner.y >= outer.y0 - EPSILON &&
  inner.x + inner.size <= outer.x1 + EPSILON &&
  inner.y + inner.size <= outer.y1 + EPSILON;

/**
 * Places the instruction and the puzzles: equal rows from under the instruction to the bottom margin, the picture on
 * the left and its pieces, two by two, in the middle of the space on the right. Throws when something would cross the
 * 10 mm margin or overlap.
 */
export function layoutMissingPieceSheet(card: MissingPieceCard, instructionBoxHeight: number): MissingPieceSheetLayout {
  const sheet = MISSING_PIECE_SHEET;
  const { grid } = missingPieceLevelById(card.levelId);
  const size = sheet.pictureSize;
  const field = size / grid;
  const areaTop = sheet.inset + instructionBoxHeight + sheet.bandGap;
  const right = sheet.pageWidth - sheet.inset;
  const bottom = sheet.pageHeight - sheet.inset;
  const rowHeight = (bottom - areaTop) / card.puzzles.length;
  const gap = Math.min(sheet.pieceGap, (rowHeight - 2 * field) / 2);
  const block = 2 * field + gap;
  const piecesLeft = sheet.inset + size + (right - sheet.inset - size - block) / 2;

  const puzzles = card.puzzles.map(({ hole, pieces }, index): MissingPiecePuzzleLayout => {
    const cy = areaTop + (index + 0.5) * rowHeight;
    const picture = { x: sheet.inset + sheet.pictureInset, y: cy - size / 2, size };
    const fieldOf = ({ col, row }: Cell): SquareField => ({
      x: picture.x + col * field,
      y: picture.y + row * field,
      size: field,
    });
    return {
      picture,
      hole: fieldOf(hole),
      pieces: pieces.map((_, place) => ({
        x: piecesLeft + (place % 2) * (field + gap),
        y: cy - block / 2 + Math.floor(place / 2) * (field + gap),
        size: field,
      })),
    };
  });

  const area = { x0: sheet.inset, y0: Math.max(areaTop, sheet.inset), x1: right, y1: bottom };
  const fields = puzzles.flatMap(({ picture, pieces }) => [picture, ...pieces]);
  if (!fields.every((item) => inside(item, area))) {
    throw new Error(`missing piece: the puzzles do not fit between the instruction and the ${sheet.inset} mm margin`);
  }
  if (fields.some((a, i) => fields.slice(i + 1).some((b) => overlap(a, b)))) {
    throw new Error("missing piece: two fields overlap");
  }
  for (const { picture, hole } of puzzles) {
    const { x, y } = picture;
    if (!inside(hole, { x0: x, y0: y, x1: x + size, y1: y + size })) {
      throw new Error("missing piece: the hole lies outside its picture");
    }
  }

  return {
    page: { width: sheet.pageWidth, height: sheet.pageHeight },
    band: { y: sheet.inset, height: instructionBoxHeight },
    puzzles,
    dividers: puzzles.slice(1).map((_, index) => areaTop + (index + 1) * rowHeight),
  };
}
