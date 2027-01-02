// What the generator and the rules of "Brakujący element" ask about pieces. The answers were measured beforehand on the
// PNG files (`npm run missing-piece:table`), so they are the same in the browser and in Node. An unknown picture gets
// "no" for every question, which forbids the piece.
import type { Cell, Grid } from "./measure.ts";
import { sameCell } from "./measure.ts";
import { tellingPartAt } from "./pictures.ts";
import { PIECE_TABLE } from "./pieces.data.ts";
import { answerAbout, type PieceQuestion } from "./table.ts";

function ask(question: PieceQuestion, pictureId: string, grid: Grid, a: Cell, b: Cell): boolean {
  if (!Object.hasOwn(PIECE_TABLE, pictureId)) return false;
  return answerAbout(PIECE_TABLE[pictureId], question, grid, a, b);
}

/** Rule 3: the drawing takes at least a quarter of the field. */
export const isFull = (pictureId: string, grid: Grid, cell: Cell): boolean => ask("inked", pictureId, grid, cell, cell);

/** Rule 5: the two pieces clearly differ, in color and in gray. */
export const differs = (pictureId: string, grid: Grid, a: Cell, b: Cell): boolean =>
  ask("differ", pictureId, grid, a, b);

/** Rule 6: the edge of the piece clearly does not continue the picture around the hole, in color and in gray. */
export const edgeMismatches = (pictureId: string, grid: Grid, hole: Cell, piece: Cell): boolean =>
  ask("edge", pictureId, grid, hole, piece);

/** Rule 7: neither piece is almost the mirror image of the other. */
export const differsMirrored = (pictureId: string, grid: Grid, a: Cell, b: Cell): boolean =>
  ask("mirror", pictureId, grid, a, b);

/** The list of parts forbids this piece for this hole, whatever the measures say; the list is about the 3×3 grid. */
export const isStruckOut = (pictureId: string, grid: Grid, hole: Cell, piece: Cell): boolean =>
  grid === 3 && (tellingPartAt(pictureId, hole)?.without ?? []).some((cell) => sameCell(cell, piece));

/** The piece may stand on the card as a wrong one for this hole. */
export const isWrongFor = (pictureId: string, grid: Grid, hole: Cell, piece: Cell): boolean =>
  isFull(pictureId, grid, piece) &&
  differs(pictureId, grid, hole, piece) &&
  edgeMismatches(pictureId, grid, hole, piece) &&
  differsMirrored(pictureId, grid, hole, piece) &&
  !isStruckOut(pictureId, grid, hole, piece);
