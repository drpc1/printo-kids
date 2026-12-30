import type { OddCrayon } from "../odd-one-out/rules.ts";
import type { SudokuShapeId } from "../sudoku/shapes.ts";
import type { SizeOrderLevel } from "./levels.ts";

/** A row picture: a sudoku shape or a card drawing (GitHub 499). */
export type SizeOrderPicture = { kind: "shape"; id: SudokuShapeId } | { kind: "drawing"; id: string };

/** One row: a single picture in several sizes. */
export interface SizeRow {
  picture: SizeOrderPicture;
  /** Heights as a share of the tallest, in the order they stand on the sheet (not sorted). */
  heights: number[];
  /**
   * The crayon of a shape row, drawn only with colors on: one for the whole row, so it never says which is bigger.
   * A drawing keeps its own colors.
   */
  crayon: OddCrayon;
}

export interface SizeOrderCard {
  levelId: SizeOrderLevel["id"];
  rows: SizeRow[];
}
