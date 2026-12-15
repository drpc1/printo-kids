import { neighbours, type NumberMazeCard } from "./card.ts";
import { numberMazeLevelById, type NumberMazeLevel } from "./levels.ts";

/**
 * The rules of a "Labirynt liczbowy" card solved on screen (PRD US-51, Business Logic "Karty na ekranie"). Pure
 * functions over an immutable state; the game view (`NumberMazePlay`) keeps the state and draws it. Nothing here is
 * saved anywhere.
 *
 * Cells are indexed row by row from the top left, as in `NumberMazeCard.values`. The child's path (droga dziecka)
 * starts on the start cell `0` and never comes back to a cell. A tap on a free cell next to the end of the path (no
 * diagonals) adds it; a tap on an earlier cell of the path cuts the path back to it (no eraser, no undo button). The
 * path ends at the goal at the latest: from there it can only be cut. While playing the card judges nothing, so the
 * path may walk onto a trap, as a pencil on paper would.
 */

export interface NumberMazePlayState {
  /** The child's path: cell indexes from the start `0` to the end of the path, in the order the child chose them. */
  readonly path: readonly number[];
  /** True until a check and again after any change of the path: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /**
   * The first cell of the path off the card's path at the last check (framed on the board), `null` when there is
   * none or it was cut off the path since.
   */
  readonly wrongFrom: number | null;
}

/** A point on the board in cell units: column and row as real numbers, the centre of a cell at `c + 0.5`. */
export interface BoardPoint {
  readonly col: number;
  readonly row: number;
}

/** How far from the centre of the end cell (in cells) a tap that hits nothing still extends the path. */
export const TAP_SLACK = 1.5;

function levelOf(card: NumberMazeCard): NumberMazeLevel {
  return numberMazeLevelById(card.levelId);
}

function goalOf(level: NumberMazeLevel): number {
  return level.cols * level.rows - 1;
}

/** Every card starts the same way (the start is cell `0`); the card is taken so all games start alike. */
export function startPlay(_card: NumberMazeCard): NumberMazePlayState {
  return { path: [0], dirty: true, solved: false, wrongFrom: null };
}

/** The last cell of the child's path. */
export function pathEnd(state: NumberMazePlayState): number {
  return state.path[state.path.length - 1];
}

/** The free cells next to the end of the path (no diagonals) that a tap adds; none once the path is on the goal. */
function freeNext(state: NumberMazePlayState, level: NumberMazeLevel): number[] {
  const end = pathEnd(state);
  if (end === goalOf(level)) {
    return [];
  }
  return neighbours(end, level.cols, level.rows).filter((cell) => !state.path.includes(cell));
}

/** Cuts the path back so that it ends at `index`; the framed cell goes when it falls off the path. */
function cutTo(state: NumberMazePlayState, index: number): NumberMazePlayState {
  const path = state.path.slice(0, index + 1);
  const wrongFrom = state.wrongFrom !== null && path.includes(state.wrongFrom) ? state.wrongFrom : null;
  return { ...state, path, dirty: true, wrongFrom };
}

/**
 * A tap on a cell (and a finger moving onto one). An earlier cell of the path cuts the path back to it. A free cell
 * next to the end of the path adds it, unless the end is on the goal. The end of the path itself, a cell off the
 * board and any other cell leave the state as it is. A solved card takes no taps.
 */
export function tapCell(state: NumberMazePlayState, card: NumberMazeCard, cell: number): NumberMazePlayState {
  const level = levelOf(card);
  if (state.solved || !Number.isInteger(cell) || cell < 0 || cell > goalOf(level)) {
    return state;
  }
  const index = state.path.indexOf(cell);
  if (index === state.path.length - 1) {
    return state;
  }
  if (index !== -1) {
    return cutTo(state, index);
  }
  if (!freeNext(state, level).includes(cell)) {
    return state;
  }
  return { ...state, path: [...state.path, cell], dirty: true };
}

/**
 * The cell a tap at `point` means (a tap with slack, stuknięcie z zapasem). The cell under the point when it is on the
 * path or a free cell next to the end. Otherwise, while the end is not on the goal and the point lies within
 * `TAP_SLACK` cells of the centre of the end, the free cell next to the end whose centre is nearest the point (a tie
 * goes to the first in `neighbours` order: up, down, left, right); the slack also works for a point just off the edge
 * of the board, so a finger on the border still reaches. Otherwise the cell under the point, or `null` off the board.
 * Cells of the path are cut only by a tap on them, never through the slack.
 */
export function tapTarget(state: NumberMazePlayState, card: NumberMazeCard, point: BoardPoint): number | null {
  const level = levelOf(card);
  const col = Math.floor(point.col);
  const row = Math.floor(point.row);
  const under = col >= 0 && col < level.cols && row >= 0 && row < level.rows ? row * level.cols + col : null;
  const free = freeNext(state, level);
  if (under !== null && (state.path.includes(under) || free.includes(under))) {
    return under;
  }
  const distance = (cell: number): number =>
    Math.hypot(point.col - ((cell % level.cols) + 0.5), point.row - (Math.floor(cell / level.cols) + 0.5));
  if (free.length > 0 && distance(pathEnd(state)) <= TAP_SLACK) {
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

const ARROWS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

/**
 * A key on a computer. An arrow looks at the cell next to the end of the path in its direction: the previous cell of
 * the path cuts the last cell off, a free cell is added (not past the goal), anything else (an earlier cell of the
 * path, off the board) does nothing. Backspace and Delete cut the last cell off (never the start). Enter checks when
 * the check is ready. Any other key leaves the state as it is.
 */
export function pressKey(state: NumberMazePlayState, card: NumberMazeCard, key: string): NumberMazePlayState {
  if (key === "Enter") {
    return canCheck(state, card) ? checkPlay(state, card) : state;
  }
  if (state.solved) {
    return state;
  }
  if (key === "Backspace" || key === "Delete") {
    return state.path.length > 1 ? cutTo(state, state.path.length - 2) : state;
  }
  const arrow = ARROWS[key] as readonly [number, number] | undefined;
  if (arrow === undefined) {
    return state;
  }
  const { cols, rows } = levelOf(card);
  const end = pathEnd(state);
  const col = (end % cols) + arrow[0];
  const row = Math.floor(end / cols) + arrow[1];
  if (col < 0 || col >= cols || row < 0 || row >= rows) {
    return state;
  }
  const cell = row * cols + col;
  if (state.path.length > 1 && cell === state.path[state.path.length - 2]) {
    return cutTo(state, state.path.length - 2);
  }
  return state.path.includes(cell) ? state : tapCell(state, card, cell);
}

/** The check button is on once the path reaches the goal, and after a check only when the path changed since. */
export function canCheck(state: NumberMazePlayState, card: NumberMazeCard): boolean {
  return !state.solved && state.dirty && pathEnd(state) === goalOf(levelOf(card));
}

/**
 * Compares the child's path with the card's one path. The first index where the two differ marks the first cell off
 * the card's path (the same cell as the first whose number does not follow the one before: on the card's path exactly
 * one neighbour holds the next number). A path that reached the goal with no such index is the card's path, since
 * neither path comes back to a cell. Not ready (see `canCheck`) → no change.
 */
export function checkPlay(state: NumberMazePlayState, card: NumberMazeCard): NumberMazePlayState {
  if (!canCheck(state, card)) {
    return state;
  }
  const index = state.path.findIndex((cell, position) => cell !== card.path[position]);
  if (index !== -1) {
    return { ...state, dirty: false, wrongFrom: state.path[index] };
  }
  return { ...state, dirty: false, solved: true, wrongFrom: null };
}

/**
 * The cells of the path from the framed cell to the end (drawn in the destructive colour), empty without one. Cells
 * added after the framed cell, also after a cut behind it, belong to the tail until the next check.
 */
export function wrongTail(state: NumberMazePlayState): readonly number[] {
  if (state.wrongFrom === null) {
    return [];
  }
  const index = state.path.indexOf(state.wrongFrom);
  return index === -1 ? [] : state.path.slice(index);
}

/**
 * True while leaving would lose the child's work: the path has more than the start and the card is not solved. Only
 * then does leaving the game view ask the parent first.
 */
export function playInProgress(state: NumberMazePlayState): boolean {
  return !state.solved && state.path.length > 1;
}
