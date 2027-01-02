// The bits that pieces.data.ts keeps for one picture: the answers of measure.ts for both grids. This file alone knows
// their order; `encodePicture` writes them (the table script and its test), `answerAbout` reads one (the card).
import {
  cellsOf,
  differsFromMirror,
  edgeMismatches,
  isInked,
  piecesDiffer,
  type Cell,
  type Grid,
  type PicturePixels,
} from "./measure.ts";

/**
 * "inked": the field is not almost empty (rule 3). "differ": two pieces differ (rule 5). "edge": the second piece does
 * not fit the hole of the first (rule 6). "mirror": neither piece is almost the mirror image of the other (rule 7).
 */
export type PieceQuestion = "inked" | "differ" | "mirror" | "edge";

const pairsOf = (fields: number): number => (fields * (fields - 1)) / 2;
/** Fields, then unordered pairs twice, then ordered pairs. */
const bitsOf = (grid: Grid): number => grid ** 2 + 4 * pairsOf(grid ** 2);

const isField = (grid: Grid, { col, row }: Cell): boolean =>
  Number.isInteger(col) && Number.isInteger(row) && col >= 0 && col < grid && row >= 0 && row < grid;

/** Place of the answer in the bits of the picture, or null for a field outside the grid or a pair of one field. */
function bitOf(question: PieceQuestion, grid: Grid, a: Cell, b: Cell): number | null {
  if (!isField(grid, a) || !isField(grid, b)) return null;
  const fields = grid ** 2;
  const [i, j] = [a.row * grid + a.col, b.row * grid + b.col];
  const start = grid === 3 ? 0 : bitsOf(3);
  if (question === "inked") return start + i;
  if (i === j) return null;
  const pair = pairsOf(Math.max(i, j)) + Math.min(i, j);
  if (question === "differ") return start + fields + pair;
  if (question === "mirror") return start + fields + pairsOf(fields) + pair;
  return start + fields + 2 * pairsOf(fields) + i * (fields - 1) + (j < i ? j : j - 1);
}

/** All answers about one picture as hex digits, four answers in each, the lowest bit first. */
export function encodePicture(picture: PicturePixels): string {
  const digits = new Array<number>(Math.ceil((bitsOf(3) + bitsOf(4)) / 4)).fill(0);
  const write = (question: PieceQuestion, grid: Grid, a: Cell, b: Cell, answer: boolean): void => {
    const bit = bitOf(question, grid, a, b);
    if (bit !== null && answer) digits[bit >> 2] |= 1 << (bit & 3);
  };
  for (const grid of [3, 4] as const) {
    const cells = cellsOf(grid);
    cells.forEach((a, i) => {
      write("inked", grid, a, a, isInked(picture, grid, a));
      cells.forEach((b, j) => {
        if (i === j) return;
        write("edge", grid, a, b, edgeMismatches(picture, grid, a, b));
        if (i > j) return;
        write("differ", grid, a, b, piecesDiffer(picture, grid, a, b));
        write("mirror", grid, a, b, differsFromMirror(picture, grid, a, b));
      });
    });
  }
  return digits.map((digit) => digit.toString(16)).join("");
}

/** One answer from `encodePicture`; false for a field outside the grid and for a pair of one field. */
export function answerAbout(encoded: string, question: PieceQuestion, grid: Grid, a: Cell, b: Cell): boolean {
  const bit = bitOf(question, grid, a, b);
  return bit !== null && ((parseInt(encoded[bit >> 2], 16) >> (bit & 3)) & 1) === 1;
}
