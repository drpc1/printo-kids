// Cards of the maze shapes (US-59): what the generator gives. What the check rejects is in engine.test.ts.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { cpuClock } from "../cpu-clock.ts";
import { cellGrid } from "./cell-grid.ts";
import { DEEP_BRANCH_CELLS } from "./generate.ts";
import { LEVELS, type LevelId } from "./levels.ts";
import {
  generateShapedMaze,
  hasSecondRoute,
  isShapedMaze,
  shapedCandidate,
  shapedReach,
  shapedRoute,
  type ShapedMaze,
} from "./shaped.ts";
import { mazeShapesOf, type GridShapeId } from "./shapes.ts";

const MUTATION_RUN = process.env.MUTATION_RUN === "1";
const SHAPES: readonly GridShapeId[] = ["plaster", "kolo", "serce", "szesciany", "duzyszescian"];

function mulberry32(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const levelsOf = (shape: GridShapeId): LevelId[] =>
  LEVELS.filter((level) => mazeShapesOf(level.id).some(({ id }) => id === shape)).map((level) => level.id);

const doorsOf = (maze: ShapedMaze, cell: number): number[] =>
  cellGrid(maze.level, maze.shape)
    .neighbours[cell].filter(({ side }) => maze.open.includes(side))
    .map((next) => next.cell);

/** Simple ways from the start to the finish, counted by walking all of them: the reference for the quicker check. */
function countRoutes(maze: ShapedMaze): number {
  const walk = (cell: number, behind: readonly number[]): number =>
    cell === maze.exit
      ? 1
      : doorsOf(maze, cell)
          .filter((next) => !behind.includes(next))
          .reduce((sum, next) => sum + walk(next, [...behind, cell]), 0);
  return walk(maze.entrance, []);
}

function median(values: number[]): number {
  return values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

void describe("shaped maze: a generated card", () => {
  void test("has one route, every cell within reach and as many doors as a tree has", () => {
    for (const shape of SHAPES) {
      for (const level of levelsOf(shape)) {
        const grid = cellGrid(level, shape);
        for (let seed = 0; seed < 5; seed += 1) {
          const maze = generateShapedMaze(level, shape, mulberry32(seed));
          const name = `${shape} ${level} ${seed}`;
          assert.equal(shapedReach(maze), grid.cells.length, name);
          const inner = maze.open.filter((side) => grid.sides[side].cells.length === 2);
          assert.equal(inner.length, grid.cells.length - 1, name);
          const route = shapedRoute(maze);
          assert.equal(route[0], maze.entrance, name);
          assert.equal(route[route.length - 1], maze.exit, name);
          assert.equal(hasSecondRoute(maze, route), false, name);
        }
      }
    }
  });

  void test("opens the outline only at the start and at the finish, and lists its open sides in order", () => {
    for (const shape of SHAPES) {
      for (const level of levelsOf(shape)) {
        const grid = cellGrid(level, shape);
        const maze = generateShapedMaze(level, shape, mulberry32(3));
        const finish = grid.finishes.find(({ cell }) => cell === maze.exit);
        const outer = maze.open.filter((side) => grid.sides[side].cells.length === 1);
        const ascending = (sides: readonly number[]): number[] => [...sides].sort((a, b) => a - b);
        assert.equal(maze.entrance, grid.start.cell);
        assert.deepEqual(outer, ascending([...grid.start.sides, ...(finish?.sides ?? [-1])]), `${shape} ${level}`);
        assert.deepEqual(maze.open, ascending(maze.open), `${shape} ${level}`);
        assert.equal(maze.shape, shape);
        assert.equal(maze.level, level);
      }
    }
  });

  void test("the middle of the circle has exactly one door", () => {
    for (const level of levelsOf("kolo")) {
      for (let seed = 0; seed < 5; seed += 1) {
        const maze = generateShapedMaze(level, "kolo", mulberry32(seed));
        assert.equal(doorsOf(maze, maze.exit).length, 1, `${level} ${seed}`);
      }
    }
  });

  void test("the finish is drawn: different seeds use all the finishes of the grid", () => {
    for (const shape of SHAPES) {
      const used = new Set<number>();
      for (let seed = 0; seed < 150; seed += 1) {
        used.add(shapedCandidate("lat4", shape, mulberry32(seed)).exit);
      }
      const finishes = cellGrid("lat4", shape).finishes.map(({ cell }) => cell);
      assert.deepEqual(
        [...used].sort((a, b) => a - b),
        [...finishes].sort((a, b) => a - b),
        shape,
      );
    }
  });

  void test("the same seed gives the same card, another seed another one", () => {
    for (const shape of SHAPES) {
      const card = generateShapedMaze("lat5", shape, mulberry32(42));
      assert.deepEqual(generateShapedMaze("lat5", shape, mulberry32(42)), card, shape);
      assert.notDeepEqual(generateShapedMaze("lat5", shape, mulberry32(43)).open, card.open, shape);
    }
  });

  void test("the finish in the middle of the circle has one door, whatever cell the carving starts in", () => {
    for (const level of levelsOf("kolo")) {
      for (let seed = 0; seed < 5; seed += 1) {
        const seeded = mulberry32(seed);
        let draws = 0;
        // The second number picks the first cell of the carving: the highest one would reach the finish.
        const card = shapedCandidate(level, "kolo", () => ((draws += 1) === 2 ? 0.999999 : seeded()));
        assert.equal(doorsOf(card, card.exit).length, 1, `${level} ${seed}`);
      }
    }
  });

  void test("isShapedMaze tells it from a maze of squares", () => {
    const point = { row: 0, col: 0 };
    assert.equal(isShapedMaze(generateShapedMaze("lat4", "kolo", mulberry32(1))), true);
    assert.equal(isShapedMaze({ width: 0, height: 0, cells: [], entrance: point, exit: point }), false);
  });
});

void describe("shaped maze: difficulty", () => {
  void test("the route gets longer with every level, and is not much shorter than in the squares (median)", () => {
    // About 65% of the route in the squares of the level, which has 49, 78, 101, 174 and 379 cells.
    const least: Record<LevelId, number> = { lat3: 0, lat4: 32, lat5: 50, lat6: 65, lat7: 113, nastolatek: 246 };
    for (const shape of SHAPES) {
      const medians = levelsOf(shape).map((level) => {
        const lengths = Array.from(
          { length: 15 },
          (_, seed) => shapedRoute(generateShapedMaze(level, shape, mulberry32(1000 + seed))).length,
        );
        return { level, cells: median(lengths) };
      });
      medians.forEach(({ level, cells }, index) => {
        assert.ok(index === 0 || cells > medians[index - 1].cells, `${shape}: ${JSON.stringify(medians)}`);
        assert.ok(cells >= least[level], `${shape} ${level}: ${cells}`);
      });
    }
  });

  void test("the card has the most deep branches: of 20 in the honeycomb, elsewhere of the 10 longest routes of 60", () => {
    /** The longest way into the part behind `cell`, in cells. */
    const depth = (maze: ShapedMaze, cell: number, from: number): number =>
      1 +
      Math.max(
        0,
        ...doorsOf(maze, cell)
          .filter((next) => next !== from)
          .map((next) => depth(maze, next, cell)),
      );
    const deepBranches = (maze: ShapedMaze): number => {
      const route = shapedRoute(maze);
      return route
        .flatMap((cell) => doorsOf(maze, cell).map((next) => ({ cell, next })))
        .filter(({ cell, next }) => !route.includes(next) && depth(maze, next, cell) >= DEEP_BRANCH_CELLS).length;
    };
    for (const [level, shape] of [
      ["lat3", "plaster"],
      ["lat4", "kolo"],
      ["lat4", "serce"],
      ["lat4", "szesciany"],
      ["lat4", "duzyszescian"],
    ] as const) {
      for (let seed = 0; seed < 5; seed += 1) {
        const random = mulberry32(seed);
        const drawn = Array.from({ length: shape === "plaster" ? 20 : 60 }, () =>
          shapedCandidate(level, shape, random),
        );
        const candidates =
          shape === "plaster"
            ? drawn
            : drawn.sort((a, b) => shapedRoute(b).length - shapedRoute(a).length).slice(0, 10);
        const scores = candidates.map(deepBranches);
        const best = candidates[scores.indexOf(Math.max(...scores))];
        assert.deepEqual(generateShapedMaze(level, shape, mulberry32(seed)), best, `${shape} ${level} ${seed}`);
      }
    }
  });

  void test("Poziom 1 has more dead ends than the winding way of the other levels would give", () => {
    const deadEnds = (maze: ShapedMaze): number =>
      cellGrid(maze.level, maze.shape).cells.filter((_, cell) => doorsOf(maze, cell).length === 1).length;
    const share = (level: LevelId): number => {
      const cards = Array.from({ length: 20 }, (_, seed) => shapedCandidate(level, "plaster", mulberry32(seed)));
      return cards.reduce((sum, maze) => sum + deadEnds(maze), 0) / cellGrid(level, "plaster").cells.length / 20;
    };
    assert.ok(share("lat3") > 1.5 * share("lat4"), `${share("lat3")} and ${share("lat4")}`);
  });
});

void describe("shaped maze: a second route", () => {
  void test("is found exactly when counting all the ways finds two, with any one wall opened", () => {
    for (const shape of ["kolo", "plaster"] as const) {
      const base = shapedCandidate("lat3", shape, mulberry32(7));
      const grid = cellGrid("lat3", shape);
      const route = shapedRoute(base);
      let second = 0;
      let loops = 0;
      grid.sides.forEach(({ cells }, side) => {
        if (cells.length !== 2 || base.open.includes(side)) return;
        const maze = { ...base, open: [...base.open, side] };
        const found = hasSecondRoute(maze, shapedRoute(maze));
        assert.equal(found, countRoutes(maze) > 1, `${shape}: side ${side}`);
        if (found) second += 1;
        else loops += 1;
      });
      assert.ok(route.length > 0 && second > 0 && loops > 0, `${shape}: ${second} second routes, ${loops} loops`);
    }
  });
});

void describe("shaped maze: time", () => {
  void test("a Poziom 6 card comes out in under half a second on average, in every shape", () => {
    for (const shape of SHAPES) {
      const started = cpuClock();
      for (let seed = 0; seed < 10; seed += 1) {
        generateShapedMaze("nastolatek", shape, mulberry32(seed));
      }
      const mean = (cpuClock() - started) / 10;
      assert.ok(MUTATION_RUN || mean < 500, `${shape}: ${Math.round(mean)} ms`);
    }
  });
});
