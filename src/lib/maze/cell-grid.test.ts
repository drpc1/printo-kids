// The grids of the maze shapes (US-59): sides, neighbours, alleys, start and finish. Lengths are in millimetres.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { cellGrid, type CellGrid, type GridPoint, type GridSide } from "./cell-grid.ts";
import { LEVELS, type LevelId } from "./levels.ts";
import { mazeShapesOf, type GridShapeId } from "./shapes.ts";

const EPSILON = 0.001;

interface Case {
  level: LevelId;
  shape: GridShapeId;
  grid: CellGrid;
  name: string;
}

const CASES: readonly Case[] = LEVELS.flatMap((level) =>
  mazeShapesOf(level.id).flatMap(({ id }) =>
    id === "kwadraty"
      ? []
      : [{ level: level.id, shape: id, grid: cellGrid(level.id, id), name: `${id}, Poziom ${String(level.name)}` }],
  ),
);

const casesOf = (shape: GridShapeId): Case[] => CASES.filter((entry) => entry.shape === shape);
const distance = (a: GridPoint, b: GridPoint): number => Math.hypot(a.x - b.x, a.y - b.y);
const axisOf = ({ outline }: CellGrid): number => (outline.left + outline.right) / 2;
const centreOf = (grid: CellGrid, cell: number): GridPoint => grid.cells[cell].centre;

/** From a point to the nearest place of a wall; the arcs lie around the middle of the circle, 95 mm from its edges. */
function wallDistance(point: GridPoint, { line }: GridSide): number {
  if (line.kind === "arc") {
    return Math.abs(distance(point, { x: 95, y: 95 }) - line.radius);
  }
  const along = { x: line.to.x - line.from.x, y: line.to.y - line.from.y };
  const part =
    ((point.x - line.from.x) * along.x + (point.y - line.from.y) * along.y) / (along.x * along.x + along.y * along.y);
  const clamped = Math.min(1, Math.max(0, part));
  return distance(point, { x: line.from.x + clamped * along.x, y: line.from.y + clamped * along.y });
}

/** The circle around the centre of a cell that touches its nearest wall: never wider than the real alley. */
function widthAt(grid: CellGrid, cell: number): number {
  return 2 * Math.min(...grid.cells[cell].sides.map((side) => wallDistance(centreOf(grid, cell), grid.sides[side])));
}

void describe("cell grid: sides and neighbours", () => {
  void test("every grid of an offered shape is covered here", () => {
    assert.equal(CASES.length, 6 + 4 * 5);
  });

  void test("a side has one or two cells, and exactly the cells that list it", () => {
    for (const { grid, name } of CASES) {
      const listedBy = grid.sides.map((): number[] => []);
      grid.cells.forEach(({ sides }, cell) => {
        assert.equal(new Set(sides).size, sides.length, `${name}: cell ${cell} lists a side twice`);
        for (const side of sides) listedBy[side].push(cell);
      });
      grid.sides.forEach(({ cells }, side) => {
        assert.ok(cells.length === 1 || cells.length === 2, `${name}: side ${side} has ${cells.length} cells`);
        assert.deepEqual([...cells], listedBy[side], `${name}: side ${side}`);
      });
    }
  });

  void test("no wall is there twice: two sides never lie in the same place", () => {
    for (const { grid, name } of CASES) {
      const middles = grid.sides.map((side) => side.middle).sort((a, b) => a.x - b.x);
      middles.forEach((middle, index) => {
        for (let next = index + 1; next < middles.length && middles[next].x - middle.x < 1; next += 1) {
          assert.ok(distance(middle, middles[next]) > 1, `${name}: two sides at ${middle.x}, ${middle.y}`);
        }
      });
    }
  });

  void test("neighbours are the cells on both sides of an inner side, and every cell can be reached from any other", () => {
    for (const { grid, name } of CASES) {
      const inner = grid.sides.filter((side) => side.cells.length === 2).length;
      assert.equal(grid.neighbours.flat().length, 2 * inner, name);
      grid.neighbours.forEach((list, cell) => {
        for (const next of list) {
          assert.deepEqual([...grid.sides[next.side].cells].sort(), [cell, next.cell].sort(), name);
        }
      });
      const seen = new Set([0]);
      for (const cell of seen) {
        for (const next of grid.neighbours[cell]) seen.add(next.cell);
      }
      assert.equal(seen.size, grid.cells.length, name);
    }
  });

  void test("a hexagon has six sides, a rhombus four on a face of a cube, and a third of the rhombi lies on each face", () => {
    for (const { grid, shape, name } of CASES) {
      if (shape === "plaster" || shape === "serce") {
        assert.ok(
          grid.cells.every((cell) => cell.sides.length === 6 && cell.face === undefined),
          name,
        );
      }
      if (shape === "szesciany" || shape === "duzyszescian") {
        assert.ok(
          grid.cells.every((cell) => cell.sides.length === 4),
          name,
        );
        for (const face of ["top", "left", "right"]) {
          assert.equal(grid.cells.filter((cell) => cell.face === face).length, grid.cells.length / 3, name);
        }
      }
    }
  });

  void test("the top face of the cubes is above the left face, which lies left of the right one", () => {
    for (const { grid, name } of [...casesOf("szesciany"), ...casesOf("duzyszescian")]) {
      const mean = (face: string, axis: "x" | "y"): number => {
        const cells = grid.cells.filter((cell) => cell.face === face);
        return cells.reduce((sum, cell) => sum + cell.centre[axis], 0) / cells.length;
      };
      assert.ok(mean("top", "y") < mean("left", "y") && mean("top", "y") < mean("right", "y"), name);
      assert.ok(mean("left", "x") < mean("top", "x") && mean("top", "x") < mean("right", "x"), name);
    }
  });

  void test("a side of the circle with one cell lies on its outer edge, so no passage inside is lost", () => {
    for (const { grid, name } of casesOf("kolo")) {
      for (const { cells, line } of grid.sides) {
        if (cells.length === 1) {
          assert.ok(line.kind === "arc" && Math.abs(line.radius - 95) < EPSILON, name);
        }
      }
    }
  });

  void test("the heart narrows to a tip at the bottom", () => {
    for (const { grid, name } of casesOf("serce")) {
      const lowest = Math.max(...grid.cells.map((cell) => cell.centre.y));
      const across = grid.cells.filter((cell) => cell.centre.y > lowest - EPSILON).map((cell) => cell.centre.x);
      const width = Math.max(...across) - Math.min(...across);
      assert.ok(width <= 0.35 * (grid.outline.right - grid.outline.left), `${name}: ${width} wide at the bottom`);
    }
  });

  void test("the same level and shape give the same grid, counted once", () => {
    assert.equal(cellGrid("lat5", "kolo"), cellGrid("lat5", "kolo"));
    assert.notEqual(cellGrid("lat5", "kolo"), cellGrid("lat5", "serce"));
    assert.notEqual(cellGrid("lat5", "kolo"), cellGrid("lat6", "kolo"));
  });
});

void describe("cell grid: the size on the sheet", () => {
  void test("the alley is within 10% of the alley of the level, in the circle from Poziom 3 about 20% narrower at most", () => {
    for (const { grid, level, name } of CASES) {
      const wanted = 190 / (LEVELS.find((entry) => entry.id === level)?.columns ?? 0);
      const extraRing = grid.shape === "kolo" && level !== "lat3" && level !== "lat4";
      const least = (extraRing ? 0.79 : 0.9) * wanted;
      const near = (width: number): boolean => width >= least && width <= 1.1 * wanted;
      assert.ok(near(grid.alley), `${name}: ${grid.alley} instead of ${wanted}`);
      grid.cells.forEach((_, cell) => {
        const width = widthAt(grid, cell);
        // The finish in the middle of the circle is a room, wider than an alley.
        const room = grid.finishes.some((finish) => finish.cell === cell && finish.sides.length === 0);
        assert.ok(room ? width > wanted : near(width), `${name}: cell ${cell} is ${width} wide instead of ${wanted}`);
      });
    }
  });

  void test("the alley gets narrower with every level", () => {
    for (const shape of ["plaster", "kolo", "serce", "szesciany", "duzyszescian"] as const) {
      const alleys = casesOf(shape).map(({ grid }) => grid.alley);
      alleys.slice(1).forEach((alley, index) => {
        assert.ok(alley < alleys[index], `${shape}: ${alleys.join(", ")}`);
      });
    }
  });

  void test("the outline holds every wall, is at most 190 mm wide and leaves room for the character and Meta", () => {
    for (const { grid, name } of CASES) {
      const { left, top, right, bottom } = grid.outline;
      for (const { line, middle } of grid.sides) {
        for (const point of [line.from, middle, line.to]) {
          assert.ok(point.x >= left - EPSILON && point.x <= right + EPSILON, name);
          assert.ok(point.y >= top - EPSILON && point.y <= bottom + EPSILON, name);
        }
      }
      assert.ok(right - left <= 190 + EPSILON && right - left > 165, `${name}: ${right - left} wide`);
      assert.ok(bottom - top <= 235 + EPSILON && bottom - top > 165, `${name}: ${bottom - top} high`);
    }
  });

  void test("the circle has one ring more from Poziom 3", () => {
    const rings = casesOf("kolo").map(({ grid, level }) => {
      const radii = grid.sides.flatMap(({ line }) => (line.kind === "arc" ? [line.radius.toFixed(2)] : []));
      // The circles are the walls around the rings and the one around the finish.
      return { level, rings: new Set(radii).size - 1 };
    });
    assert.deepEqual(
      rings.filter(({ level }) => level !== "lat3"),
      [
        { level: "lat4", rings: 5 },
        { level: "lat5", rings: 7 },
        { level: "lat6", rings: 8 },
        { level: "lat7", rings: 10 },
        { level: "nastolatek", rings: 14 },
      ],
    );
  });

  void test("the finish of the circle has a radius of at least 10 mm, so the word Meta fits in it", () => {
    for (const { grid, name } of casesOf("kolo")) {
      assert.ok(widthAt(grid, grid.finishes[0].cell) >= 20 - EPSILON, name);
    }
  });

  void test("the notch of the heart is at least 36 mm wide all the way down to the start", () => {
    for (const { grid, name } of casesOf("serce")) {
      const start = Math.min(
        ...grid.start.sides.flatMap((side) => [grid.sides[side].line.from.y, grid.sides[side].line.to.y]),
      );
      const above = grid.cells.filter((_, cell) =>
        grid.cells[cell].sides.some((side) => grid.sides[side].middle.y < start - EPSILON),
      );
      assert.ok(above.length > 0, `${name}: no notch`);
      for (const { sides } of above) {
        for (const side of sides) {
          const { from, to } = grid.sides[side].line;
          for (const point of [from, to]) {
            assert.ok(Math.abs(point.x - axisOf(grid)) >= 18, `${name}: a wall at ${point.x}, ${point.y}`);
          }
        }
      }
    }
  });
});

void describe("cell grid: start and finish", () => {
  void test("the start is a cell of the upper edge on the axis, or the nearest one to it", () => {
    for (const { grid, name } of CASES) {
      const offAxis = Math.abs(centreOf(grid, grid.start.cell).x - axisOf(grid));
      const upper = grid.sides.filter(
        ({ cells, line, middle }) =>
          cells.length === 1 &&
          Math.abs(line.from.x - line.to.x) > EPSILON &&
          middle.y < centreOf(grid, cells[0]).y - EPSILON,
      );
      const nearest = Math.min(...upper.map(({ cells }) => Math.abs(centreOf(grid, cells[0]).x - axisOf(grid))));
      assert.ok(Math.abs(offAxis - nearest) < EPSILON, `${name}: ${offAxis} from the axis, the nearest is ${nearest}`);
      assert.ok(offAxis < grid.alley + EPSILON, name);
    }
    for (const shape of ["plaster", "kolo", "serce", "duzyszescian"] as const) {
      for (const { grid, name } of casesOf(shape)) {
        assert.ok(Math.abs(centreOf(grid, grid.start.cell).x - axisOf(grid)) < EPSILON, name);
      }
    }
  });

  void test("start and finish open every slanted side of the outline: above the start, below the finish", () => {
    for (const { grid, name } of CASES) {
      for (const [opening, way] of [
        [grid.start, -1],
        ...grid.finishes.filter((finish) => finish.sides.length > 0).map((finish) => [finish, 1] as const),
      ] as const) {
        const { centre, sides } = grid.cells[opening.cell];
        const expected = sides.filter((number) => {
          const { cells, line, middle } = grid.sides[number];
          return (
            cells.length === 1 && Math.abs(line.from.x - line.to.x) > EPSILON && (middle.y - centre.y) * way > EPSILON
          );
        });
        assert.ok(expected.length > 0, name);
        assert.deepEqual([...opening.sides], expected, `${name}: cell ${opening.cell}`);
      }
    }
  });

  void test("the honeycomb and the heart open two sides at the start and at the finish", () => {
    for (const { grid, name } of [...casesOf("plaster"), ...casesOf("serce")]) {
      for (const opening of [grid.start, ...grid.finishes]) {
        assert.equal(opening.sides.length, 2, name);
      }
    }
  });

  void test("the honeycomb and the cubes finish at the bottom edge, at least 15% of the width off the axis, on both sides", () => {
    for (const { grid, name } of [...casesOf("plaster"), ...casesOf("szesciany")]) {
      const { left, right, bottom } = grid.outline;
      const offs = grid.finishes.map(({ cell }) => centreOf(grid, cell).x - axisOf(grid));
      assert.ok(
        offs.every((off) => Math.abs(off) >= 0.15 * (right - left)),
        name,
      );
      assert.ok(offs.some((off) => off < 0) && offs.some((off) => off > 0), name);
      for (const { sides } of grid.finishes) {
        const lowest = Math.max(...sides.flatMap((side) => [grid.sides[side].line.from.y, grid.sides[side].line.to.y]));
        assert.ok(Math.abs(lowest - bottom) < EPSILON, name);
      }
    }
  });

  void test("the heart finishes in its tip on the axis, the big cube in one of the two cells at its bottom corner", () => {
    for (const { grid, name } of casesOf("serce")) {
      assert.equal(grid.finishes.length, 1, name);
      const { x, y } = centreOf(grid, grid.finishes[0].cell);
      assert.ok(Math.abs(x - axisOf(grid)) < EPSILON, name);
      assert.ok(y > Math.max(...grid.cells.map((cell) => cell.centre.y)) - EPSILON, name);
    }
    for (const { grid, name } of casesOf("duzyszescian")) {
      assert.equal(grid.finishes.length, 2, name);
      for (const { sides } of grid.finishes) {
        assert.equal(sides.length, 1, name);
        const { from, to } = grid.sides[sides[0]].line;
        const corner = from.y > to.y ? from : to;
        assert.ok(distance(corner, { x: axisOf(grid), y: grid.outline.bottom }) < EPSILON, name);
      }
    }
  });

  void test("the circle finishes in its middle and opens nothing outside there", () => {
    for (const { grid, name } of casesOf("kolo")) {
      assert.equal(grid.finishes.length, 1, name);
      assert.deepEqual([...grid.finishes[0].sides], [], name);
      assert.ok(distance(centreOf(grid, grid.finishes[0].cell), { x: 95, y: 95 }) < EPSILON, name);
    }
  });
});
