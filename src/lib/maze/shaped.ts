// A maze in a shape other than the squares (US-59): the card, its carving and the route on it. The geometry is not
// stored: it follows from the level and the shape (cell-grid.ts), so a card is checked against a grid the generator
// could not have broken.
import { cellGrid, type CellGrid } from "./cell-grid.ts";
import { DEEP_BRANCH_CELLS, CANDIDATES_PER_SHEET, type Maze } from "./generate.ts";
import { levelById, type LevelId } from "./levels.ts";
import type { GridShapeId } from "./shapes.ts";

export interface ShapedMaze {
  shape: GridShapeId;
  level: LevelId;
  /** Numbers of the open sides of the grid, ascending; those of the outline at the start and the finish too. */
  open: number[];
  /** Cell numbers. */
  entrance: number;
  exit: number;
}

/** What the maze card is: the squares, or a shape on a cell grid. */
export type MazeCard = Maze | ShapedMaze;

export function isShapedMaze(card: Readonly<MazeCard>): card is Readonly<ShapedMaze> {
  return "shape" in card;
}

/**
 * How many random cards are drawn, and how many of them, those with the longest routes, stay in the choice. These
 * shapes have fewer cells than the squares, and the number of deep branches alone often picks a short route.
 */
const LONG_ROUTE_CHOICE = { drawn: 60, longest: 10 };
/** The honeycomb has routes as long as the squares, so it is chosen like them: every card drawn stays. */
const HONEYCOMB_CHOICE = { drawn: CANDIDATES_PER_SHEET, longest: CANDIDATES_PER_SHEET };

/** The card with the most deep branches next to its route, out of the drawn cards with the longest routes. */
export function generateShapedMaze(levelId: LevelId, shape: GridShapeId, random: () => number): ShapedMaze {
  const grid = cellGrid(levelId, shape);
  const { drawn, longest } = shape === "plaster" ? HONEYCOMB_CHOICE : LONG_ROUTE_CHOICE;
  const candidates = Array.from({ length: drawn }, () => {
    const card = shapedCandidate(levelId, shape, random);
    return { card, ...difficultyOf(grid, card) };
  });
  if (longest < drawn) {
    candidates.sort((a, b) => b.routeCells - a.routeCells);
  }
  return candidates.slice(0, longest).reduce((best, next) => (next.deepBranches > best.deepBranches ? next : best))
    .card;
}

/** One random maze of the shape, with its finish drawn from the finishes of the grid. */
export function shapedCandidate(levelId: LevelId, shape: GridShapeId, random: () => number): ShapedMaze {
  const grid = cellGrid(levelId, shape);
  const finish = grid.finishes[Math.floor(random() * grid.finishes.length)];
  // A finish that opens no side of the outline is a room inside the maze: carved around, then given its one door.
  const room = finish.sides.length === 0 ? finish.cell : null;
  const open =
    levelById(levelId).algorithm === "kruskal"
      ? carveKruskal(grid, room, random)
      : carveBacktracker(grid, room, random);
  if (room !== null) {
    const doors = grid.neighbours[room];
    open.push(doors[Math.floor(random() * doors.length)].side);
  }
  open.push(...grid.start.sides, ...finish.sides);
  return {
    shape,
    level: levelId,
    open: open.sort((a, b) => a - b),
    entrance: grid.start.cell,
    exit: finish.cell,
  };
}

function carveKruskal(grid: CellGrid, room: number | null, random: () => number): number[] {
  const inner = grid.sides.flatMap(({ cells }, side) =>
    cells.length === 2 && !cells.some((cell) => cell === room) ? [side] : [],
  );
  for (let last = inner.length - 1; last > 0; last -= 1) {
    const other = Math.floor(random() * (last + 1));
    [inner[last], inner[other]] = [inner[other], inner[last]];
  }
  const parent = grid.cells.map((_, cell) => cell);
  const rootOf = (cell: number): number => {
    let root = cell;
    while (parent[root] !== root) {
      parent[root] = parent[parent[root]];
      root = parent[root];
    }
    return root;
  };
  return inner.filter((side) => {
    const [a, b] = grid.sides[side].cells.map(rootOf);
    parent[a] = b;
    return a !== b;
  });
}

function carveBacktracker(grid: CellGrid, room: number | null, random: () => number): number[] {
  const visited = grid.cells.map((_, cell) => cell === room);
  const rest = grid.cells.map((_, cell) => cell).filter((cell) => cell !== room);
  const first = rest[Math.floor(random() * rest.length)];
  visited[first] = true;
  const stack = [first];
  const open: number[] = [];
  while (stack.length > 0) {
    const options = grid.neighbours[stack[stack.length - 1]].filter(({ cell }) => !visited[cell]);
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const { cell, side } = options[Math.floor(random() * options.length)];
    open.push(side);
    visited[cell] = true;
    stack.push(cell);
  }
  return open;
}

interface Walk {
  /** Cells reached from the start, each after the one it was reached from. */
  order: number[];
  /** The cell each cell was reached from; the start has itself, an unreached cell nothing. */
  cameFrom: (number | undefined)[];
}

function walkFrom(grid: CellGrid, open: ReadonlySet<number>, from: number): Walk {
  const cameFrom: (number | undefined)[] = grid.cells.map(() => undefined);
  cameFrom[from] = from;
  const order = [from];
  for (const current of order) {
    for (const { cell, side } of grid.neighbours[current]) {
      if (open.has(side) && cameFrom[cell] === undefined) {
        cameFrom[cell] = current;
        order.push(cell);
      }
    }
  }
  return { order, cameFrom };
}

function routeOf({ cameFrom }: Walk, exit: number): number[] {
  if (cameFrom[exit] === undefined) {
    return [];
  }
  const route = [exit];
  for (let cell = cameFrom[exit]; cell !== route[route.length - 1]; cell = cameFrom[cell] ?? cell) {
    route.push(cell);
  }
  return route.reverse();
}

/** The cells from the start to the finish; empty when there is no way. */
export function shapedRoute(maze: Readonly<ShapedMaze>): number[] {
  return routeOf(walkFrom(cellGrid(maze.level, maze.shape), new Set(maze.open), maze.entrance), maze.exit);
}

/** How many cells can be reached from the start. */
export function shapedReach(maze: Readonly<ShapedMaze>): number {
  return walkFrom(cellGrid(maze.level, maze.shape), new Set(maze.open), maze.entrance).order.length;
}

interface Difficulty {
  routeCells: number;
  /** The branches off the route whose dead-end part is at least `DEEP_BRANCH_CELLS` long. */
  deepBranches: number;
}

/** The card must be a tree. */
function difficultyOf(grid: CellGrid, maze: ShapedMaze): Difficulty {
  const walk = walkFrom(grid, new Set(maze.open), maze.entrance);
  const route = new Set(routeOf(walk, maze.exit));
  const depth = grid.cells.map(() => 1);
  let deep = 0;
  for (let index = walk.order.length - 1; index > 0; index -= 1) {
    const cell = walk.order[index];
    const previous = walk.cameFrom[cell] ?? cell;
    depth[previous] = Math.max(depth[previous], depth[cell] + 1);
    if (!route.has(cell) && route.has(previous) && depth[cell] >= DEEP_BRANCH_CELLS) {
      deep += 1;
    }
  }
  return { routeCells: route.size, deepBranches: deep };
}

/**
 * True when some way other than `route` also leads from its first cell to its last one. Such a way leaves the route
 * and comes back to it, so it is enough to walk away from every route cell without using the route's own steps.
 */
export function hasSecondRoute(maze: Readonly<ShapedMaze>, route: readonly number[]): boolean {
  const grid = cellGrid(maze.level, maze.shape);
  const open = new Set(maze.open);
  const steps = new Set<number>();
  route.slice(1).forEach((cell, index) => {
    for (const next of grid.neighbours[route[index]]) {
      if (next.cell === cell) {
        steps.add(next.side);
      }
    }
  });
  const onRoute = new Set(route);
  const seen = new Set<number>();
  for (const from of route) {
    const queue = [from];
    for (const current of queue) {
      for (const { cell, side } of grid.neighbours[current]) {
        if (!open.has(side) || steps.has(side) || cell === from || seen.has(cell)) {
          continue;
        }
        if (onRoute.has(cell)) {
          return true;
        }
        seen.add(cell);
        queue.push(cell);
      }
    }
  }
  return false;
}
