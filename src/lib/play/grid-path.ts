/**
 * Geometry shared by the on-screen games in which the child leads a path over a grid of cells with a finger or taps
 * ("Labirynt liczbowy", "Kodowanie" in Wykonaj). It knows nothing about a card: cells are indexed row by row from the
 * top left (`row * cols + col`) and a point on the board is in cell units.
 */

/** A point on the board in cell units: column and row as real numbers, the centre of a cell at `c + 0.5`. */
export interface BoardPoint {
  readonly col: number;
  readonly row: number;
}

/** How far from the centre of the end cell (in cells) a tap that hits nothing still extends the path. */
export const TAP_SLACK = 1.5;

/**
 * The cell a tap at `point` means (a tap with slack, stuknięcie z zapasem). The cell under the point when it is on the
 * path or a free cell next to the end. Otherwise, while there is a free cell next to the end and the point lies within
 * `TAP_SLACK` cells of the centre of the end (the last cell of `path`), the cell of `free` whose centre is nearest the
 * point (a tie goes to the first in `free`); the slack also works for a point just off the edge of the board, so a
 * finger on the border still reaches. Otherwise the cell under the point, or `null` off the board. Cells of the path are
 * cut only by a tap on them, never through the slack.
 *
 * `path` holds the cells of the path from its start and `free` the cells next to its end a tap may add (none once the
 * path cannot grow).
 */
export function gridTapTarget(
  point: BoardPoint,
  cols: number,
  rows: number,
  path: readonly number[],
  free: readonly number[],
): number | null {
  const col = Math.floor(point.col);
  const row = Math.floor(point.row);
  const under = col >= 0 && col < cols && row >= 0 && row < rows ? row * cols + col : null;
  if (under !== null && (path.includes(under) || free.includes(under))) {
    return under;
  }
  const distance = (cell: number): number =>
    Math.hypot(point.col - ((cell % cols) + 0.5), point.row - (Math.floor(cell / cols) + 0.5));
  if (free.length > 0 && distance(path[path.length - 1]) <= TAP_SLACK) {
    return free.reduce((best, cell) => (distance(cell) < distance(best) ? cell : best));
  }
  return under;
}

/**
 * The cells a finger crosses going straight from `from` to `to` (prowadzenie palcem), in order, each sharing a side
 * with the one before, cells off the board left out. Two samples of a fast finger can be cells apart and a finger can
 * cut a corner; tapping these cells one by one leads the path as if the finger had touched each. At a corner crossed
 * exactly the column changes first.
 */
export function cellsAlong(from: BoardPoint, to: BoardPoint, cols: number, rows: number): number[] {
  let col = Math.floor(from.col);
  let row = Math.floor(from.row);
  const lastCol = Math.floor(to.col);
  const lastRow = Math.floor(to.row);
  const dx = to.col - from.col;
  const dy = to.row - from.row;
  const stepCol = Math.sign(dx);
  const stepRow = Math.sign(dy);
  // Line parameter t from 0 at `from` to 1 at `to`: where the line crosses the next column and row border.
  const deltaCol = stepCol === 0 ? Infinity : 1 / Math.abs(dx);
  const deltaRow = stepRow === 0 ? Infinity : 1 / Math.abs(dy);
  let nextCol = stepCol > 0 ? (col + 1 - from.col) / dx : stepCol < 0 ? (from.col - col) / -dx : Infinity;
  let nextRow = stepRow > 0 ? (row + 1 - from.row) / dy : stepRow < 0 ? (from.row - row) / -dy : Infinity;
  const cells: number[] = [];
  const add = (): void => {
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      cells.push(row * cols + col);
    }
  };
  add();
  const steps = Math.abs(lastCol - col) + Math.abs(lastRow - row);
  for (let step = 0; step < steps; step += 1) {
    if (row === lastRow || (col !== lastCol && nextCol <= nextRow)) {
      col += stepCol;
      nextCol += deltaCol;
    } else {
      row += stepRow;
      nextRow += deltaRow;
    }
    add();
  }
  return cells;
}
