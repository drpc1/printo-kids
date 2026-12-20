import type { SymmetryCell, SymmetryTemplate } from "../symmetry/templates.ts";

export type DictationDirection = "right" | "left" | "up" | "down";

/** One run of equal unit steps along grid lines, for example "3 right". */
export interface DictationCommand {
  direction: DictationDirection;
  length: number;
}

export interface DictationCell {
  col: number;
  row: number;
}

/** The whole object, holes filled, with its top-left corner moved to column 0, row 0. */
export interface DictationSilhouette {
  width: number;
  height: number;
  cells: readonly DictationCell[];
}

export interface DictationVertex {
  x: number;
  y: number;
}

export type OutlineProblem = "disconnected" | "corner-touch";

const STEP: Readonly<Record<DictationDirection, DictationVertex>> = {
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  up: { x: 0, y: -1 },
};

/** Clockwise on screen (y grows down): turning right is the next entry, turning left the previous one. */
const CLOCKWISE: readonly DictationDirection[] = ["right", "down", "left", "up"];

/**
 * The whole silhouette of a template with one variant per part: the drawn half and its mirror (column `col` and
 * `2 * width - 1 - col`) with every enclosed empty cell (a window, an eye, a seed) filled, since the child only
 * draws the outer line. Normalized to the bounding box. Throws on a missing variant, like a broken template.
 */
export function dictationSilhouette(template: SymmetryTemplate, variants: readonly number[]): DictationSilhouette {
  return dictationSilhouetteDraft(template, variants).silhouette();
}

/**
 * A silhouette not yet built: its `signature` is the same for two drafts exactly when they give the same silhouette
 * (the same frame and the same cells after the holes are filled), and `silhouette()` builds it. A catalog that meets
 * one silhouette many times, through variants that differ only in holes, builds each once.
 */
export interface SilhouetteDraft {
  signature: string;
  silhouette: () => DictationSilhouette;
}

/** The draft of `dictationSilhouette`: the same checks and the same result once built. */
export function dictationSilhouetteDraft(template: SymmetryTemplate, variants: readonly number[]): SilhouetteDraft {
  const half: SymmetryCell[] = [...template.base];
  template.parts.forEach((part, index) => {
    const variant = part.variants[variants[index]] as readonly SymmetryCell[] | undefined;
    if (variant === undefined) {
      throw new Error(`Template ${template.id} has no variant ${variants[index]} of part ${part.id}`);
    }
    half.push(...variant);
  });
  const width = template.width * 2;
  return silhouetteDraftOfCells(
    half.flatMap((cell) => [
      { col: cell.col, row: cell.row },
      { col: width - 1 - cell.col, row: cell.row },
    ]),
    width,
    template.height,
  );
}

/**
 * The silhouette of cells drawn in a `width` by `height` frame: every enclosed empty cell is filled, since the child
 * only draws the outer line, and the result is moved to its bounding box. Shared by the mirrored templates and the
 * hand-drawn shapes.
 */
export function silhouetteOfCells(cells: readonly DictationCell[], width: number, height: number): DictationSilhouette {
  return silhouetteDraftOfCells(cells, width, height).silhouette();
}

/** The draft of `silhouetteOfCells`: the flood fill runs now, the cell list and the bounding box when built. */
export function silhouetteDraftOfCells(
  cells: readonly DictationCell[],
  width: number,
  height: number,
): SilhouetteDraft {
  // The frame is padded by one empty ring, so the flood starts at its corner and reaches every open edge.
  const padded = width + 2;
  const paddedRows = height + 2;
  const filled = new Uint8Array(padded * paddedRows);
  for (const cell of cells) {
    filled[(cell.row + 1) * padded + cell.col + 1] = 1;
  }
  const reached = new Uint8Array(padded * paddedRows);
  reached[0] = 1;
  const stack = [0];
  for (let index = stack.pop(); index !== undefined; index = stack.pop()) {
    const col = index % padded;
    const row = (index - col) / padded;
    if (col > 0) {
      flood(index - 1);
    }
    if (col < padded - 1) {
      flood(index + 1);
    }
    if (row > 0) {
      flood(index - padded);
    }
    if (row < paddedRows - 1) {
      flood(index + padded);
    }
  }
  function flood(next: number): void {
    if (filled[next] === 0 && reached[next] === 0) {
      reached[next] = 1;
      stack.push(next);
    }
  }
  return {
    signature: `${width}x${height}:${String.fromCharCode(...reached)}`,
    silhouette: () => {
      const solid: DictationCell[] = [];
      for (let row = 0; row < height; row += 1) {
        for (let col = 0; col < width; col += 1) {
          if (reached[(row + 1) * padded + col + 1] === 0) {
            solid.push({ col, row });
          }
        }
      }
      return normalize(solid);
    },
  };
}

function normalize(cells: readonly DictationCell[]): DictationSilhouette {
  if (cells.length === 0) {
    return { width: 0, height: 0, cells: [] };
  }
  const minCol = Math.min(...cells.map((cell) => cell.col));
  const maxCol = Math.max(...cells.map((cell) => cell.col));
  const minRow = Math.min(...cells.map((cell) => cell.row));
  const maxRow = Math.max(...cells.map((cell) => cell.row));
  return {
    width: maxCol - minCol + 1,
    height: maxRow - minRow + 1,
    cells: cells.map((cell) => ({ col: cell.col - minCol, row: cell.row - minRow })),
  };
}

/** One number per cell, cheaper than a text key; columns and rows from -1 (the ring around the object) up to 4094. */
function cellKey(col: number, row: number): number {
  return (row + 1) * 4096 + col + 1;
}

function cellSet(silhouette: DictationSilhouette): Set<number> {
  return new Set(silhouette.cells.map((cell) => cellKey(cell.col, cell.row)));
}

/**
 * Why the outline of the silhouette cannot be drawn as one line along the grid. Empty means it can: the cells are
 * 4-connected and no grid vertex is shared by only two diagonal cells (the outline would touch itself there).
 */
export function outlineProblems(silhouette: DictationSilhouette): readonly OutlineProblem[] {
  const problems: OutlineProblem[] = [];
  const filled = cellSet(silhouette);
  if (silhouette.cells.length === 0 || !isConnected(silhouette, filled)) {
    problems.push("disconnected");
  }
  let touching = false;
  for (let y = 0; y <= silhouette.height && !touching; y += 1) {
    for (let x = 0; x <= silhouette.width && !touching; x += 1) {
      const topLeft = filled.has(cellKey(x - 1, y - 1));
      const topRight = filled.has(cellKey(x, y - 1));
      const bottomLeft = filled.has(cellKey(x - 1, y));
      const bottomRight = filled.has(cellKey(x, y));
      touching =
        (topLeft && bottomRight && !topRight && !bottomLeft) || (topRight && bottomLeft && !topLeft && !bottomRight);
    }
  }
  if (touching) {
    problems.push("corner-touch");
  }
  return problems;
}

function isConnected(silhouette: DictationSilhouette, filled: ReadonlySet<number>): boolean {
  const first = silhouette.cells[0];
  const seen = new Set<number>([cellKey(first.col, first.row)]);
  const queue = [first];
  for (let cell = queue.pop(); cell !== undefined; cell = queue.pop()) {
    for (const [col, row] of [
      [cell.col - 1, cell.row],
      [cell.col + 1, cell.row],
      [cell.col, cell.row - 1],
      [cell.col, cell.row + 1],
    ]) {
      const key = cellKey(col, row);
      if (filled.has(key) && !seen.has(key)) {
        seen.add(key);
        queue.push({ col, row });
      }
    }
  }
  return seen.size === filled.size;
}

/** The cells on the right-hand and on the left-hand side of the unit edge that leaves vertex (x, y) in `direction`. */
function edgeSides(x: number, y: number, direction: DictationDirection): [DictationCell, DictationCell] {
  switch (direction) {
    case "right":
      return [
        { col: x, row: y },
        { col: x, row: y - 1 },
      ];
    case "down":
      return [
        { col: x - 1, row: y },
        { col: x, row: y },
      ];
    case "left":
      return [
        { col: x - 1, row: y - 1 },
        { col: x - 1, row: y },
      ];
    case "up":
      return [
        { col: x, row: y - 1 },
        { col: x - 1, row: y - 1 },
      ];
  }
}

/**
 * The outer outline walked clockwise on screen, so the object is always on the right-hand side. It starts at the
 * top-left corner of the leftmost cell of the top row, a convex corner, and goes right first. At every vertex it
 * prefers a right turn, then straight on, then a left turn. Equal consecutive steps merge into one command.
 * Holes are never visited: the walk follows the one boundary it starts on. Expects a silhouette without
 * outline problems; throws if the walk does not come back to the start.
 */
export function traceOutline(silhouette: DictationSilhouette): {
  start: DictationVertex;
  commands: readonly DictationCommand[];
} {
  const filled = cellSet(silhouette);
  const topRow = Math.min(...silhouette.cells.map((cell) => cell.row));
  const startCol = Math.min(...silhouette.cells.filter((cell) => cell.row === topRow).map((cell) => cell.col));
  const start: DictationVertex = { x: startCol, y: topRow };
  const isEdge = (x: number, y: number, direction: DictationDirection): boolean => {
    const [right, left] = edgeSides(x, y, direction);
    return filled.has(cellKey(right.col, right.row)) && !filled.has(cellKey(left.col, left.row));
  };

  const commands: DictationCommand[] = [];
  const limit = 4 * silhouette.cells.length + 4;
  let x = start.x;
  let y = start.y;
  let heading: DictationDirection = "right";
  for (let step = 0; step < limit; step += 1) {
    let next: DictationDirection | undefined;
    if (step === 0) {
      next = "right";
    } else {
      const index = CLOCKWISE.indexOf(heading);
      const candidates: DictationDirection[] = [CLOCKWISE[(index + 1) % 4], heading, CLOCKWISE[(index + 3) % 4]];
      next = candidates.find((candidate: DictationDirection) => isEdge(x, y, candidate));
    }
    if (next === undefined) {
      throw new Error("The outline walk found no edge to follow");
    }
    const last = commands.at(-1);
    if (last?.direction === next) {
      last.length += 1;
    } else {
      commands.push({ direction: next, length: 1 });
    }
    x += STEP[next].x;
    y += STEP[next].y;
    heading = next;
    if (x === start.x && y === start.y) {
      return { start, commands };
    }
  }
  throw new Error("The outline walk did not return to its start");
}

/** Every grid vertex the commands pass through, one per unit step, from `start` to the end (start again when closed). */
export function walkCommands(
  start: DictationVertex,
  commands: readonly DictationCommand[],
): readonly DictationVertex[] {
  const vertices: DictationVertex[] = [{ x: start.x, y: start.y }];
  let { x, y } = start;
  for (const command of commands) {
    let remaining = command.length;
    while (remaining > 0) {
      x += STEP[command.direction].x;
      y += STEP[command.direction].y;
      vertices.push({ x, y });
      remaining -= 1;
    }
  }
  return vertices;
}
