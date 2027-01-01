// The maze as a card kind (gh283, phase 4): `mazeSpec` says what a legal maze is, `mazeEngine` makes one. The maze is
// constructive (best of 20 candidates), so a defect is a `CardInvariantError`, never `CardExhausted`.
import { VerifiedCard, type CardEngine, type CardProblem, type CardSpec } from "../card-contract.ts";
import type { LabiryntSettings } from "../card-settings.ts";
import { countPaths, generateMaze, type Maze } from "./generate.ts";
import { cellGrid } from "./cell-grid.ts";
import { levelById } from "./levels.ts";
import { mazeKnownBad } from "./known-bad.ts";
import {
  generateShapedMaze,
  hasSecondRoute,
  isShapedMaze,
  shapedReach,
  shapedRoute,
  type MazeCard,
  type ShapedMaze,
} from "./shaped.ts";
import { DEFAULT_MAZE_SHAPE_ID, effectiveMazeShape } from "./shapes.ts";

function reachableCount(maze: Maze): number {
  const seen = new Set<string>([`${maze.entrance.row},${maze.entrance.col}`]);
  const queue = [maze.entrance];
  for (const { row, col } of queue) {
    const cell = maze.cells[row][col];
    const next = [
      !cell.north && row > 0 ? { row: row - 1, col } : null,
      !cell.south && row < maze.height - 1 ? { row: row + 1, col } : null,
      !cell.west && col > 0 ? { row, col: col - 1 } : null,
      !cell.east && col < maze.width - 1 ? { row, col: col + 1 } : null,
    ];
    for (const point of next) {
      if (point !== null && !seen.has(`${point.row},${point.col}`)) {
        seen.add(`${point.row},${point.col}`);
        queue.push(point);
      }
    }
  }
  return seen.size;
}

/** A card of another shape than the settings ask for is not looked at any further. */
function mazeProblems(card: MazeCard, settings: LabiryntSettings): CardProblem[] {
  const wanted = effectiveMazeShape(settings.level, settings.shape);
  const got = isShapedMaze(card) ? card.shape : DEFAULT_MAZE_SHAPE_ID;
  if (got !== wanted) {
    return orderedProblems(new Map([["shape", `expected ${wanted}, got ${got}`]]));
  }
  return isShapedMaze(card) ? shapedProblems(card, settings) : squareProblems(card, settings);
}

/** The same codes as for the squares; a wall between two cells is one side here, so `wall-mismatch` cannot happen. */
function shapedProblems(maze: ShapedMaze, settings: LabiryntSettings): CardProblem[] {
  if (maze.level !== settings.level) {
    return [{ code: "grid-size", detail: `expected the grid of ${settings.level}, got ${maze.level}` }];
  }
  const grid = cellGrid(maze.level, maze.shape);
  const strange = maze.open.find((side) => !(side in grid.sides));
  if (strange !== undefined) {
    return [{ code: "grid-size", detail: `no side ${strange} in a grid of ${grid.sides.length}` }];
  }
  const { entrance, exit } = maze;
  const open = new Set(maze.open);
  const found = new Map<string, string>();
  const finish = grid.finishes.find(({ cell }) => cell === exit);
  if (entrance !== grid.start.cell) {
    found.set("entrance-position", `entrance at ${entrance}`);
  }
  if (grid.start.sides.some((side) => !open.has(side))) {
    found.set("entrance-sealed", "an outer side of the entrance is closed");
  }
  if (finish === undefined) {
    found.set("exit-position", `exit at ${exit}`);
  }
  if (finish?.sides.some((side) => !open.has(side))) {
    found.set("exit-sealed", "an outer side of the exit is closed");
  }
  const gates = new Set([...grid.start.sides, ...(finish?.sides ?? [])]);
  const gap = maze.open.find((side) => grid.sides[side].cells.length === 1 && !gates.has(side));
  if (gap !== undefined) {
    found.set("outer-wall-open", `outer side ${gap} open`);
  }
  if (!(entrance in grid.cells) || !(exit in grid.cells)) {
    // The route checks would walk off the grid; the position codes above already name the defect.
    return orderedProblems(found);
  }
  const route = shapedRoute(maze);
  const doors = grid.neighbours[exit].filter(({ side }) => open.has(side)).length;
  if (route.length === 0) {
    found.set("no-route", "no route from the entrance to the exit");
  } else if (hasSecondRoute(maze, route)) {
    found.set("several-routes", "more than one route from the entrance to the exit");
  } else if (finish?.sides.length === 0 && doors > 1) {
    found.set("several-routes", "more than one door to the exit in the middle");
  }
  if (shapedReach(maze) !== grid.cells.length) {
    found.set("unreachable-cells", "some cells cannot be reached from the entrance");
  }
  return orderedProblems(found);
}

/** Problems in the order of D02 4.8; the order is a contract (test N12). `grid-size` stops the rest. */
function squareProblems(maze: Maze, settings: LabiryntSettings): CardProblem[] {
  const level = levelById(settings.level);
  const { rows, columns } = level;
  if (
    maze.width !== columns ||
    maze.height !== rows ||
    maze.cells.length !== rows ||
    maze.cells.some((row) => row.length !== columns)
  ) {
    return [{ code: "grid-size", detail: `expected ${columns}x${rows}, got ${maze.width}x${maze.height}` }];
  }
  const { entrance, exit } = maze;
  const found = new Map<string, string>();
  const add = (code: string, detail: string): void => {
    if (!found.has(code)) found.set(code, detail);
  };
  if (entrance.row !== level.entrance.row || entrance.col !== level.entrance.col) {
    add("entrance-position", `entrance at ${entrance.row},${entrance.col}`);
  }
  if (maze.cells[entrance.row]?.[entrance.col]?.north) {
    add("entrance-sealed", "the north wall of the entrance is closed");
  }
  if (exit.row !== rows - 1 || !level.exitColumns.includes(exit.col)) {
    add("exit-position", `exit at ${exit.row},${exit.col}`);
  }
  if (maze.cells[exit.row]?.[exit.col]?.south) {
    add("exit-sealed", "the south wall of the exit is closed");
  }
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const cell = maze.cells[row][col];
      const isEntrance = row === entrance.row && col === entrance.col;
      const isExit = row === exit.row && col === exit.col;
      if ((col === 0 && !cell.west) || (col === columns - 1 && !cell.east)) {
        add("outer-wall-open", `side wall open at ${row},${col}`);
      }
      if ((row === 0 && !cell.north && !isEntrance) || (row === rows - 1 && !cell.south && !isExit)) {
        add("outer-wall-open", `top or bottom wall open at ${row},${col}`);
      }
      if (col < columns - 1 && cell.east !== maze.cells[row][col + 1].west) {
        add("wall-mismatch", `east of ${row},${col}`);
      }
      if (row < rows - 1 && cell.south !== maze.cells[row + 1][col].north) {
        add("wall-mismatch", `south of ${row},${col}`);
      }
    }
  }
  const inGrid = (point: { row: number; col: number }): boolean =>
    point.row >= 0 && point.row < rows && point.col >= 0 && point.col < columns;
  if (!inGrid(entrance) || !inGrid(exit)) {
    // The route checks would walk off the grid; the position codes above already name the defect.
    return orderedProblems(found);
  }
  const paths = countPaths(maze, entrance, exit);
  if (paths === 0) add("no-route", "no route from the entrance to the exit");
  if (paths > 1) add("several-routes", "more than one route from the entrance to the exit");
  if (reachableCount(maze) !== rows * columns)
    add("unreachable-cells", "some cells cannot be reached from the entrance");
  return orderedProblems(found);
}

const ORDER = [
  "shape",
  "entrance-position",
  "entrance-sealed",
  "exit-position",
  "exit-sealed",
  "outer-wall-open",
  "wall-mismatch",
  "no-route",
  "several-routes",
  "unreachable-cells",
];

function orderedProblems(found: Map<string, string>): CardProblem[] {
  return ORDER.filter((code) => found.has(code)).map((code) => ({ code, detail: found.get(code) ?? "" }));
}

function wallsKey(maze: MazeCard): string {
  if (isShapedMaze(maze)) {
    return `${maze.shape}|${maze.level}|${maze.exit}|${maze.open.join(",")}`;
  }
  return maze.cells.map((row) => row.map((c) => `${+c.north}${+c.east}${+c.south}${+c.west}`).join(",")).join(";");
}

let knownBadCache: CardSpec<LabiryntSettings, MazeCard>["knownBad"] | undefined;

export const mazeSpec: CardSpec<LabiryntSettings, MazeCard> = {
  kind: "labirynt",
  problems: mazeProblems,
  keyOf: wallsKey,
  contentKey: (settings) => `${settings.level}|${effectiveMazeShape(settings.level, settings.shape)}`,
  // Built on first use: the fixtures draw mazes, which import time should not pay for.
  get knownBad() {
    knownBadCache ??= mazeKnownBad();
    return knownBadCache;
  },
};

export const mazeEngine: CardEngine<LabiryntSettings, MazeCard> = {
  spec: mazeSpec,
  /** `previousKey` is ignored: the maze has no "different from the last one" guarantee (plan, What We're NOT Doing). */
  generate(settings, random) {
    const { level } = settings;
    const shape = effectiveMazeShape(level, settings.shape);
    const card = shape === "kwadraty" ? generateMaze(level, random) : generateShapedMaze(level, shape, random);
    return VerifiedCard.require<LabiryntSettings, MazeCard>(mazeSpec, card, settings);
  },
};
