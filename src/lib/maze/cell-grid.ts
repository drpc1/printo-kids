// The cells of a maze that is not made of squares (US-59), in millimetres. A cell is a list of sides, and two cells
// with a common side are neighbours, so one algorithm (shaped.ts) carves hexagons, rhombi and ring segments alike.
// The grid follows from the level and the shape alone: a card keeps only the numbers of its open sides.
import { levelById, type LevelId } from "./levels.ts";
import type { GridShapeId } from "./shapes.ts";

export interface GridPoint {
  x: number;
  y: number;
}

/** A straight wall, or an arc of a circle around the middle of the grid, clockwise from `from` to `to`. */
export type SideLine =
  { kind: "line"; from: GridPoint; to: GridPoint } | { kind: "arc"; from: GridPoint; to: GridPoint; radius: number };

export interface GridSide {
  line: SideLine;
  middle: GridPoint;
  /** Two cells for an inner side, one for a side of the outline. */
  cells: readonly number[];
}

/** The face of a cube a cell lies on; the sheet shades the left and the right one. */
export type CubeFace = "top" | "left" | "right";

export interface GridCell {
  centre: GridPoint;
  sides: readonly number[];
  face?: CubeFace;
}

/** A cell the route starts or ends in, with every side of the outline that opens there. */
export interface GridOpening {
  cell: number;
  sides: readonly number[];
}

export interface GridOutline {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface CellGrid {
  shape: GridShapeId;
  /** The diameter of a circle that fits in a cell: what a pencil line has to fit in. */
  alley: number;
  cells: readonly GridCell[];
  sides: readonly GridSide[];
  /** For every cell, the neighbours and the side between them. */
  neighbours: readonly (readonly { cell: number; side: number }[])[];
  outline: GridOutline;
  start: GridOpening;
  /** The cells the finish is drawn from. The finish in the middle of the circle opens no side of the outline. */
  finishes: readonly GridOpening[];
}

interface DraftSide {
  line: SideLine;
  middle: GridPoint;
}

interface DraftCell {
  centre: GridPoint;
  sides: DraftSide[];
  face?: CubeFace;
}

interface Draft {
  alley: number;
  cells: DraftCell[];
}

type JoinedGrid = Pick<CellGrid, "cells" | "sides" | "neighbours">;

/** The part of the A4 sheet for the maze: 10 mm margins at the sides, the character above and "Meta" below. */
const FIELD_WIDTH = 190;
const FIELD_HEIGHT = 235;
const SQRT3 = Math.sqrt(3);
/** Two computed positions closer than this are the same point; neighbouring sides are millimetres apart. */
const SAME_POINT = 0.01;
/** Cells of one row differ in height only by rounding. */
const SAME_ROW = 0.5;

const HEART_HEIGHT = 185;
/** The notch of the heart holds the 30 mm mark of the character. */
const HEART_NOTCH_WIDTH = 36;
const HEART_NOTCH_DEPTH = 20;
/** The middle of the circle holds the word "Meta". */
const CIRCLE_CENTRE_RADIUS = 10;
const FIRST_RING_CELLS = 6;
/** From this many columns (Poziom 3) the circle gets one ring more than the alley asks for, to lengthen its route. */
const EXTRA_RING_FROM_COLUMNS = 13;
/** A ring gets twice as many cells once they would be longer than this many alleys on the inside. */
const LONGEST_RING_CELL = 1.7;
/** The finish at the bottom edge stays at least this part of the width away from the middle, where the start is. */
const FINISH_OFF_AXIS = 0.15;

const cache = new Map<string, CellGrid>();

export function cellGrid(levelId: LevelId, shape: GridShapeId): CellGrid {
  const key = `${levelId}|${shape}`;
  let grid = cache.get(key);
  if (grid === undefined) {
    grid = buildGrid(levelById(levelId).columns, shape);
    cache.set(key, grid);
  }
  return grid;
}

function buildGrid(columns: number, shape: GridShapeId): CellGrid {
  const draft = draftGrid(columns, shape);
  const joined = joinSides(draft.cells);
  const outline = shape === "kolo" ? { left: 0, top: 0, right: FIELD_WIDTH, bottom: FIELD_WIDTH } : outlineOf(joined);
  return {
    shape,
    alley: draft.alley,
    ...joined,
    outline,
    start: startOf(joined, outline),
    finishes: finishesOf(joined, outline, shape),
  };
}

function draftGrid(columns: number, shape: GridShapeId): Draft {
  // The alley of the level; the circle and the big cube have their own, from a whole number of rings or cells.
  const alley = FIELD_WIDTH / columns;
  switch (shape) {
    case "plaster":
      return { alley, cells: honeycomb(columns) };
    case "serce":
      return { alley, cells: heart(columns) };
    case "szesciany":
      return { alley, cells: cubes(columns) };
    case "duzyszescian":
      return bigCube(columns);
    case "kolo":
      return circle(columns);
  }
}

// ---- cells ----

function polygon(corners: readonly GridPoint[]): DraftCell {
  const sum = corners.reduce((total, corner) => ({ x: total.x + corner.x, y: total.y + corner.y }), { x: 0, y: 0 });
  return {
    centre: { x: sum.x / corners.length, y: sum.y / corners.length },
    sides: corners.map((from, index) => straight(from, corners[(index + 1) % corners.length])),
  };
}

function straight(from: GridPoint, to: GridPoint): DraftSide {
  return { line: { kind: "line", from, to }, middle: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 } };
}

/** Corner `index` of a hexagon standing on a corner, counted clockwise from the top one. */
function hexCorner(centre: GridPoint, side: number, index: number): GridPoint {
  const angle = (index * Math.PI) / 3;
  return { x: centre.x + side * Math.sin(angle), y: centre.y - side * Math.cos(angle) };
}

/** Rows of hexagons of the given width, every other row shorter by one; the first and the last row are full. */
function hexRows(width: number): { side: number; centres: GridPoint[] } {
  const side = width / SQRT3;
  const columns = Math.floor(FIELD_WIDTH / width + SAME_POINT);
  let rows = Math.floor((FIELD_HEIGHT - 2 * side) / (1.5 * side)) + 1;
  if (rows % 2 === 0) {
    rows -= 1;
  }
  const centres: GridPoint[] = [];
  for (let row = 0; row < rows; row += 1) {
    const shift = row % 2;
    for (let column = 0; column < columns - shift; column += 1) {
      centres.push({ x: (column + 0.5 + shift / 2) * width, y: side + row * 1.5 * side });
    }
  }
  return { side, centres };
}

function honeycomb(columns: number): DraftCell[] {
  const { side, centres } = hexRows(FIELD_WIDTH / columns);
  return centres.map((centre) => polygon([0, 1, 2, 3, 4, 5].map((index) => hexCorner(centre, side, index))));
}

/** Every hexagon is a cube seen from a corner: three rhombi, each as wide as the alley. */
function cubes(columns: number): DraftCell[] {
  const { side, centres } = hexRows((2 * FIELD_WIDTH) / columns);
  const faces: { first: number; face: CubeFace }[] = [
    { first: 5, face: "top" },
    { first: 1, face: "right" },
    { first: 3, face: "left" },
  ];
  return centres.flatMap((centre) =>
    faces.map(({ first, face }) => ({
      ...polygon([centre, ...[first, first + 1, first + 2].map((index) => hexCorner(centre, side, index))]),
      face,
    })),
  );
}

/** One cube as wide as the field: three visible faces, each a square of `count` × `count` rhombi. */
function bigCube(columns: number): Draft {
  const count = Math.round(columns / 2);
  const side = FIELD_WIDTH / (count * SQRT3);
  const middle = { x: FIELD_WIDTH / 2, y: count * side };
  const toLeft = { x: (-side * SQRT3) / 2, y: -side / 2 };
  const toRight = { x: (side * SQRT3) / 2, y: -side / 2 };
  const down = { x: 0, y: side };
  const faceCells = (across: GridPoint, along: GridPoint, face: CubeFace): DraftCell[] => {
    const at = (i: number, j: number): GridPoint => ({
      x: middle.x + i * across.x + j * along.x,
      y: middle.y + i * across.y + j * along.y,
    });
    return Array.from({ length: count * count }, (_, index) => {
      const i = Math.floor(index / count);
      const j = index % count;
      return { ...polygon([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]), face };
    });
  };
  return {
    alley: FIELD_WIDTH / 2 / count,
    cells: [
      ...faceCells(toLeft, toRight, "top"),
      ...faceCells(toLeft, down, "left"),
      ...faceCells(toRight, down, "right"),
    ],
  };
}

/** The honeycomb inside a heart, with one cell on the axis at the start and at the tip and a notch above the start. */
function heart(columns: number): DraftCell[] {
  const alley = FIELD_WIDTH / columns;
  const offAxis = (cell: DraftCell): number => Math.abs(cell.centre.x - FIELD_WIDTH / 2);
  const cells = honeycomb(columns).filter((cell) =>
    insideHeart(cell.centre.x / FIELD_WIDTH, cell.centre.y / HEART_HEIGHT),
  );
  const axisHeights = cells.filter((cell) => offAxis(cell) < SAME_POINT).map((cell) => cell.centre.y);
  const start = Math.min(...axisHeights.filter((height) => height > HEART_NOTCH_DEPTH));
  const tip = Math.max(...axisHeights);
  return cells.filter((cell) => {
    if (cell.centre.y > tip + SAME_ROW) {
      // A lower row has two cells beside the axis, and neither could be the tip.
      return offAxis(cell) > alley;
    }
    return cell.centre.y > start - SAME_ROW || offAxis(cell) - alley / 2 > HEART_NOTCH_WIDTH / 2;
  });
}

/** The curve (x² + y² − 1)³ = x²y³, with the unit square stretched over it. */
function insideHeart(across: number, down: number): boolean {
  if (down > 1) {
    return false;
  }
  const x = (2 * across - 1) * 1.17;
  const y = 1.22 - down * 2.24;
  return (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0;
}

/** Rings around the finish in the middle; the outermost ring has a cell exactly at the top, where the start is. */
function circle(columns: number): Draft {
  const radius = FIELD_WIDTH / 2;
  const middle = { x: radius, y: radius };
  const extra = columns >= EXTRA_RING_FROM_COLUMNS ? 1 : 0;
  let rings = Math.round(columns / 2) - 1 + extra;
  let alley = radius / (rings + 1);
  let centreRadius = alley;
  if (alley < CIRCLE_CENTRE_RADIUS) {
    centreRadius = CIRCLE_CENTRE_RADIUS;
    rings = Math.round(((radius - centreRadius) * columns) / FIELD_WIDTH) + extra;
    alley = (radius - centreRadius) / rings;
  }

  const counts: number[] = [];
  let count = FIRST_RING_CELLS;
  for (let ring = 0; ring < rings; ring += 1) {
    if ((2 * Math.PI * (centreRadius + ring * alley)) / count > LONGEST_RING_CELL * alley) {
      count *= 2;
    }
    counts.push(count);
  }
  const turnOf = (cells: number): number => (2 * Math.PI) / cells;
  const first = -turnOf(counts[rings - 1]) / 2;
  const at = (distance: number, angle: number): GridPoint => ({
    x: middle.x + distance * Math.sin(angle),
    y: middle.y - distance * Math.cos(angle),
  });
  const arc = (distance: number, from: number, to: number): DraftSide => ({
    line: { kind: "arc", from: at(distance, from), to: at(distance, to), radius: distance },
    middle: at(distance, (from + to) / 2),
  });

  const cells: DraftCell[] = counts.flatMap((inRing, ring) => {
    const inner = centreRadius + ring * alley;
    const outer = inner + alley;
    // Where the next ring has twice as many cells, the outer arc is two sides, one for each of them.
    const outside = (ring + 1 < rings ? counts[ring + 1] : inRing) / inRing;
    const turn = turnOf(inRing);
    return Array.from({ length: inRing }, (_, index) => {
      const from = first + index * turn;
      const to = from + turn;
      const outerArcs = Array.from({ length: outside }, (_part, part) =>
        arc(outer, from + (part * turn) / outside, from + ((part + 1) * turn) / outside),
      );
      return {
        centre: at((inner + outer) / 2, (from + to) / 2),
        sides: [
          straight(at(inner, from), at(outer, from)),
          straight(at(inner, to), at(outer, to)),
          arc(inner, from, to),
          ...outerArcs,
        ],
      };
    });
  });
  const turn = turnOf(counts[0]);
  cells.push({
    centre: middle,
    sides: Array.from({ length: counts[0] }, (_, index) =>
      arc(centreRadius, first + index * turn, first + (index + 1) * turn),
    ),
  });
  return { alley, cells };
}

// ---- sides ----

/**
 * Numbers the sides and finds the common ones. Two neighbours compute their side each in its own way, and the results
 * differ far behind the decimal point; a rounded key alone could split one side in two, so nearby keys are read too.
 */
function joinSides(drafts: readonly DraftCell[]): JoinedGrid {
  const sides: { line: SideLine; middle: GridPoint; cells: number[] }[] = [];
  const byPlace = new Map<string, number>();
  const find = ({ x, y }: GridPoint): number | undefined => {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const found = byPlace.get(`${Math.round(x) + dx},${Math.round(y) + dy}`);
        if (found !== undefined && distance(sides[found].middle, { x, y }) < SAME_POINT) {
          return found;
        }
      }
    }
    return undefined;
  };

  const cells = drafts.map(({ centre, sides: own, face }, cell): GridCell => {
    const numbers = own.map((side) => {
      const known = find(side.middle);
      if (known !== undefined) {
        sides[known].cells.push(cell);
        return known;
      }
      sides.push({ ...side, cells: [cell] });
      byPlace.set(`${Math.round(side.middle.x)},${Math.round(side.middle.y)}`, sides.length - 1);
      return sides.length - 1;
    });
    return { centre, sides: numbers, ...(face === undefined ? {} : { face }) };
  });

  const neighbours = cells.map((cell, index) =>
    cell.sides.flatMap((side) =>
      sides[side].cells.filter((other) => other !== index).map((other) => ({ cell: other, side })),
    ),
  );
  return { cells, sides, neighbours };
}

function distance(a: GridPoint, b: GridPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function outlineOf({ sides }: JoinedGrid): GridOutline {
  const points = sides.flatMap(({ line }) => [line.from, line.to]);
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
}

// ---- start and finish ----

/**
 * The outline sides of a cell that face up (`-1`) or down (`1`). A hexagon has two slanted ones there, and both open:
 * a gap in only one of them looks like a drawing error. Upright sides face neither way.
 */
function facing(grid: JoinedGrid, cell: number, way: 1 | -1): number[] {
  const { centre, sides } = grid.cells[cell];
  return sides.filter((number) => {
    const { cells, line, middle } = grid.sides[number];
    const upright = Math.abs(line.from.x - line.to.x) < SAME_POINT;
    return cells.length === 1 && !upright && (middle.y - centre.y) * way > 0;
  });
}

function openings(grid: JoinedGrid, way: 1 | -1): GridOpening[] {
  return grid.cells
    .map((_, cell) => ({ cell, sides: facing(grid, cell, way) }))
    .filter((opening) => opening.sides.length > 0);
}

/** The cell open upwards nearest to the axis; of the cells above each other there, the top one. */
function startOf(grid: JoinedGrid, outline: GridOutline): GridOpening {
  const axis = (outline.left + outline.right) / 2;
  const offAxis = ({ cell }: GridOpening): number => Math.abs(grid.cells[cell].centre.x - axis);
  const candidates = openings(grid, -1);
  const nearest = Math.min(...candidates.map(offAxis));
  return candidates
    .filter((opening) => offAxis(opening) < nearest + SAME_ROW)
    .reduce((top, opening) =>
      grid.cells[opening.cell].centre.y < grid.cells[top.cell].centre.y - SAME_ROW ? opening : top,
    );
}

function finishesOf(grid: JoinedGrid, outline: GridOutline, shape: GridShapeId): GridOpening[] {
  if (shape === "kolo") {
    return [{ cell: grid.cells.length - 1, sides: [] }];
  }
  const lowest = Math.max(...grid.cells.map((cell) => cell.centre.y));
  const bottom = openings(grid, 1).filter(({ cell }) => grid.cells[cell].centre.y > lowest - SAME_ROW);
  if (shape === "duzyszescian") {
    // The two cells that meet at the bottom corner of the cube.
    return bottom;
  }
  const axis = (outline.left + outline.right) / 2;
  if (shape === "serce") {
    // The tip: at some levels it has a cell on each side of it in the same row.
    return bottom.filter(({ cell }) => Math.abs(grid.cells[cell].centre.x - axis) < SAME_POINT);
  }
  const least = FINISH_OFF_AXIS * (outline.right - outline.left);
  return bottom.filter(({ cell }) => Math.abs(grid.cells[cell].centre.x - axis) >= least);
}
