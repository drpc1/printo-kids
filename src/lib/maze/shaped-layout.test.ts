// The sheet of the maze shapes (US-59): margins, the place of the character and the captions, and what is drawn.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES, type LanguageId } from "../../i18n/languages.ts";
import { t } from "../../i18n/t.ts";
import { estimatedTextWidth } from "../sheet/speech.ts";
import { cellGrid, type GridPoint, type SideLine } from "./cell-grid.ts";
import { LEVELS, levelById, type LevelId } from "./levels.ts";
import { faceCells, layoutShapedSheet, wallLines, type ShapedLabel, type ShapedSheetLayout } from "./shaped-layout.ts";
import { shapedCandidate, type ShapedMaze } from "./shaped.ts";
import { mazeShapesOf, type GridShapeId } from "./shapes.ts";

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 10;
const MARK_SIZE = 30;
const LABEL_SIZE = 7;
/** Rounding of the computed positions. */
const EPSILON = 1e-6;

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** One card for every shape, level and finish, so every place "Meta" can stand in is checked. */
const CARDS: readonly ShapedMaze[] = LEVELS.flatMap(({ id }) =>
  mazeShapesOf(id).flatMap(({ id: shape }) => {
    if (shape === "kwadraty") {
      return [];
    }
    const card = shapedCandidate(id, shape, () => 0.4);
    const { sides, start, finishes } = cellGrid(id, shape);
    const inner = card.open.filter((side) => sides[side].cells.length === 2);
    return finishes.map((finish) => ({
      ...card,
      open: [...inner, ...start.sides, ...finish.sides],
      exit: finish.cell,
    }));
  }),
);

void describe("layoutShapedSheet", () => {
  void test("the cards below cover every shape on every level that offers it", () => {
    assert.equal(new Set(CARDS.map(nameOf)).size, 26);
  });

  void test("the page is an A4 sheet", () => {
    for (const card of CARDS) {
      assert.deepEqual(layoutOf(card, true).page, { width: PAGE_WIDTH, height: PAGE_HEIGHT }, nameOf(card));
    }
  });

  void test("without a character the word at the start stands just above the opening", () => {
    for (const card of CARDS) {
      const sheet = layoutOf(card, false);
      assert.ok(sheet.start !== null);
      const { sides, start } = cellGrid(card.level, card.shape);
      const opening = Math.min(
        ...start.sides.flatMap((side) => {
          const { line, middle } = sides[side];
          return [line.from, middle, line.to].map((point) => toPage(point, sheet).y);
        }),
      );
      const gap = opening - boxOf(sheet.start).bottom;
      assert.ok(gap > 0 && gap < 3, `${nameOf(card)}: ${gap}`);
    }
  });

  void test("the ink of the walls stays inside the 10 mm margins, with a character and without one", () => {
    for (const card of CARDS) {
      for (const characterSelected of [true, false]) {
        insideMargins(wallsBox(card, layoutOf(card, characterSelected)), nameOf(card));
      }
    }
  });

  for (const { id: language } of LANGUAGES) {
    void test(`${language}: the character and the captions stay inside the 10 mm margins`, () => {
      for (const card of CARDS) {
        const withMark = layoutOf(card, true, language);
        const withStart = layoutOf(card, false, language);
        assert.ok(withStart.start !== null);
        insideMargins(markBox(withMark), nameOf(card));
        insideMargins(boxOf(withMark.meta), nameOf(card));
        insideMargins(boxOf(withStart.start), nameOf(card));
        insideMargins(boxOf(withStart.meta), nameOf(card));
        // The language never moves the maze, so the walls need no check of their own here.
        assert.deepEqual(withMark.grid, layoutOf(card, true).grid);
      }
    });

    void test(`${language}: no wall runs through the captions`, () => {
      for (const card of CARDS) {
        const sheet = layoutOf(card, false, language);
        assert.ok(sheet.start !== null);
        assert.equal(sheet.start.text, t(language, "sheet.label.start"));
        assert.equal(sheet.meta.text, t(language, "sheet.label.finish"));
        for (const label of [sheet.start, sheet.meta]) {
          assert.ok(!wallsTouch(card, sheet, boxOf(label)), `${nameOf(card)} "${label.text}"`);
        }
      }
    });

    void test(`${language}: "Meta" in the middle of the circle fits in it with white space around`, () => {
      for (const card of CARDS.filter(({ shape }) => shape === "kolo")) {
        const sheet = layoutOf(card, true, language);
        const { centre, sides } = cellGrid(card.level, card.shape).cells[card.exit];
        const { line } = cellGrid(card.level, card.shape).sides[sides[0]];
        const radius = Math.hypot(line.from.x - centre.x, line.from.y - centre.y) * sheet.grid.scale;
        const box = boxOf(sheet.meta);
        const corner = Math.hypot(box.right - box.left, box.bottom - box.top) / 2;

        assert.equal(sheet.meta.textAnchor, "middle");
        near((box.left + box.right) / 2, sheet.grid.x + centre.x * sheet.grid.scale, nameOf(card));
        near((box.top + box.bottom) / 2, sheet.grid.y + centre.y * sheet.grid.scale, nameOf(card));
        assert.ok(corner + sheet.wallWidth / 2 + 1 <= radius + EPSILON, `${nameOf(card)}: ${corner} in ${radius}`);
        // Smaller than elsewhere only when it has to be, and never too small to read.
        assert.ok(sheet.meta.size <= LABEL_SIZE && sheet.meta.size >= 4, `${nameOf(card)}: ${sheet.meta.size}`);
      }
    });
  }

  void test("the character is a 30 mm square over the middle of the start, and no wall runs through it", () => {
    for (const card of CARDS) {
      const sheet = layoutOf(card, true);
      const { centre } = cellGrid(card.level, card.shape).cells[card.entrance];
      assert.ok(sheet.mark !== null);
      assert.equal(sheet.start, null);
      assert.deepEqual([sheet.mark.width, sheet.mark.height], [MARK_SIZE, MARK_SIZE]);
      near(sheet.mark.x + MARK_SIZE / 2, sheet.grid.x + centre.x * sheet.grid.scale, nameOf(card));
      assert.ok(!wallsTouch(card, sheet, markBox(sheet)), nameOf(card));
      // It stands right on the opening: less than a cell and a half above the middle of the start cell.
      const gap = sheet.grid.y + centre.y * sheet.grid.scale - markBox(sheet).bottom;
      assert.ok(gap > 0 && gap < 1.5 * cellGrid(card.level, card.shape).alley, `${nameOf(card)}: ${gap}`);
    }
  });

  void test("the maze and Meta stand in the same place with a character and without one", () => {
    for (const card of CARDS) {
      const withMark = layoutOf(card, true);
      const withStart = layoutOf(card, false);
      assert.deepEqual(withStart.grid, withMark.grid);
      assert.deepEqual(withStart.meta, withMark.meta);
    }
  });

  void test("the white band above the block equals the band below Meta, and in the circle the band below the maze", () => {
    for (const card of CARDS) {
      const sheet = layoutOf(card, true);
      const walls = wallsBox(card, sheet);
      const top = markBox(sheet).top;
      const mazeTop = walls.top;
      const bottom = card.shape === "kolo" ? walls.bottom : boxOf(sheet.meta).bottom;
      // Only the lobes of the heart may reach higher than the character.
      assert.ok(card.shape === "serce" || top < mazeTop, nameOf(card));
      assert.ok(Math.abs(Math.min(top, mazeTop) - (PAGE_HEIGHT - bottom)) < 0.01, nameOf(card));
    }
  });

  void test("Meta outside the circle stands below its opening", () => {
    for (const card of CARDS.filter(({ shape }) => shape !== "kolo")) {
      const sheet = layoutOf(card, true);
      const box = boxOf(sheet.meta);
      const centre = sheet.grid.x + cellGrid(card.level, card.shape).cells[card.exit].centre.x * sheet.grid.scale;
      assert.ok(box.left < centre && centre < box.right, nameOf(card));
      // Moved off the middle of the cell only when the page margin is close.
      const room = Math.min(centre - MARGIN, PAGE_WIDTH - MARGIN - centre) - (box.right - box.left) / 2;
      assert.equal(sheet.meta.textAnchor === "middle", room >= 3, `${nameOf(card)}: ${room}`);
      const lowestWall = wallsBox(card, sheet).bottom;
      assert.ok(box.top > lowestWall && box.top < lowestWall + 10, `${nameOf(card)}: ${box.top - lowestWall}`);
    }
  });

  void test("the walls are 0.65 mm wide, thicker on the small cubes", () => {
    for (const card of CARDS) {
      const thick = levelById(card.level).name === 6 ? 0.9 : 1.3;
      assert.equal(layoutOf(card, true).wallWidth, card.shape === "szesciany" ? thick : 0.65, nameOf(card));
    }
  });

  void test("the maze shrinks by less than 1% to keep the ink out of the margin", () => {
    for (const card of CARDS) {
      const { scale } = layoutOf(card, true).grid;
      assert.ok(scale > 0.99 && scale <= 1, `${nameOf(card)}: ${scale}`);
    }
  });
});

void describe("wallLines", () => {
  void test("draws every closed side once and no open one", () => {
    for (const card of CARDS) {
      const sheet = layoutOf(card, true);
      const { sides } = cellGrid(card.level, card.shape);
      const lines = wallLines(card, sheet);
      assert.equal(lines.length, sides.length - card.open.length, nameOf(card));
      const drawn = new Set(lines.map(({ from, to }) => key(from) + key(to)));
      for (const side of card.open) {
        const { from, to } = sides[side].line;
        assert.ok(!drawn.has(key(toPage(from, sheet)) + key(toPage(to, sheet))), `${nameOf(card)} side ${side}`);
      }
    }
  });

  void test("the arcs of the circle keep their radius on the page", () => {
    const card = cardOf("lat5", "kolo");
    const sheet = layoutOf(card, true);
    const middle = toPage(cellGrid(card.level, card.shape).cells[card.exit].centre, sheet);
    const arcs = wallLines(card, sheet).filter((line) => line.kind === "arc");
    assert.ok(arcs.length > 0);
    for (const { from, to, radius } of arcs) {
      near(Math.hypot(from.x - middle.x, from.y - middle.y), radius);
      near(Math.hypot(to.x - middle.x, to.y - middle.y), radius);
    }
  });
});

void describe("faceCells", () => {
  void test("the three faces of the cubes cover equal areas, and the other shapes have none", () => {
    for (const card of CARDS) {
      const sheet = layoutOf(card, true);
      const [top, left, right] = (["top", "left", "right"] as const).map((face) => faceCells(card, sheet, face));
      const cubes = card.shape === "szesciany" || card.shape === "duzyszescian";
      assert.equal(top.length + left.length + right.length, cubes ? cardCells(card) : 0, nameOf(card));
      if (cubes) {
        assert.equal(left.length, right.length);
        near(area(left), area(right), nameOf(card));
        near(area(left), area(top), nameOf(card));
        const alley = cellGrid(card.level, card.shape).alley * sheet.grid.scale;
        // A rhombus of 60° whose sides are the alley apart.
        near(area(left) / left.length, (2 * alley * alley) / Math.sqrt(3), nameOf(card));
      }
    }
  });

  void test("every corner of a shaded face is a corner of the walls", () => {
    for (const card of CARDS) {
      const sheet = layoutOf(card, true);
      const ends = cellGrid(card.level, card.shape).sides.flatMap(({ line }) =>
        [line.from, line.to].map((point) => toPage(point, sheet)),
      );
      for (const face of ["top", "left", "right"] as const) {
        for (const corner of faceCells(card, sheet, face).flat()) {
          assert.ok(
            ends.some((end) => Math.hypot(end.x - corner.x, end.y - corner.y) < 0.01),
            `${nameOf(card)} ${face}: ${key(corner)}`,
          );
        }
      }
    }
  });

  void test("the left face of the big cube lies left of the axis and the right one right of it", () => {
    const card = cardOf("lat5", "duzyszescian");
    const sheet = layoutOf(card, true);
    for (const corner of faceCells(card, sheet, "left").flat()) {
      assert.ok(corner.x <= PAGE_WIDTH / 2 + EPSILON);
    }
    for (const corner of faceCells(card, sheet, "right").flat()) {
      assert.ok(corner.x >= PAGE_WIDTH / 2 - EPSILON);
    }
  });
});

function layoutOf(card: ShapedMaze, characterSelected: boolean, language: LanguageId = "pl"): ShapedSheetLayout {
  return layoutShapedSheet({
    card,
    characterSelected,
    startText: t(language, "sheet.label.start"),
    finishText: t(language, "sheet.label.finish"),
  });
}

function cardOf(level: LevelId, shape: GridShapeId): ShapedMaze {
  const card = CARDS.find((candidate) => candidate.level === level && candidate.shape === shape);
  assert.ok(card);
  return card;
}

function cardCells(card: ShapedMaze): number {
  return cellGrid(card.level, card.shape).cells.length;
}

function nameOf(card: ShapedMaze): string {
  return `${card.shape} ${card.level}`;
}

function key({ x, y }: GridPoint): string {
  return `${x.toFixed(3)},${y.toFixed(3)};`;
}

function toPage({ x, y }: GridPoint, { grid }: ShapedSheetLayout): GridPoint {
  return { x: grid.x + grid.scale * x, y: grid.y + grid.scale * y };
}

/** Points along the middle of a wall, at most 0.5 mm apart. */
function pointsOf(line: SideLine, middle: GridPoint): GridPoint[] {
  const { from, to } = line;
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 0.4);
  return Array.from({ length: steps + 1 }, (_, step) => {
    const x = from.x + ((to.x - from.x) * step) / steps;
    const y = from.y + ((to.y - from.y) * step) / steps;
    if (line.kind === "line") {
      return { x, y };
    }
    // The point of the chord pushed out to the circle.
    const out = line.radius / Math.hypot(x - middle.x, y - middle.y);
    return { x: middle.x + (x - middle.x) * out, y: middle.y + (y - middle.y) * out };
  });
}

const pointCache = new Map<string, GridPoint[]>();

/** Kept for each card and place of its grid: the same walls are read by many tests and languages. */
function wallPoints(card: ShapedMaze, sheet: ShapedSheetLayout): GridPoint[] {
  const place = `${nameOf(card)} ${card.exit} ${JSON.stringify(sheet.grid)}`;
  let points = pointCache.get(place);
  if (points === undefined) {
    // Only the circle has arcs, and its finish is its middle.
    const middle = toPage(cellGrid(card.level, card.shape).cells[card.exit].centre, sheet);
    points = wallLines(card, sheet).flatMap((line) => pointsOf(line, middle));
    pointCache.set(place, points);
  }
  return points;
}

/** The box around the ink of all the walls. */
function wallsBox(card: ShapedMaze, sheet: ShapedSheetLayout): Box {
  const half = sheet.wallWidth / 2;
  const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  for (const { x, y } of wallPoints(card, sheet)) {
    box.left = Math.min(box.left, x - half);
    box.top = Math.min(box.top, y - half);
    box.right = Math.max(box.right, x + half);
    box.bottom = Math.max(box.bottom, y + half);
  }
  return box;
}

function insideMargins(box: Box, name: string): void {
  assert.ok(
    box.left >= MARGIN - EPSILON &&
      box.top >= MARGIN - EPSILON &&
      box.right <= PAGE_WIDTH - MARGIN + EPSILON &&
      box.bottom <= PAGE_HEIGHT - MARGIN + EPSILON,
    `${name}: ${JSON.stringify(box)}`,
  );
}

/** Whether the ink of a wall reaches into the box; a wall that only touches its edge does not. */
function wallsTouch(card: ShapedMaze, sheet: ShapedSheetLayout, box: Box): boolean {
  return wallPoints(card, sheet).some(({ x, y }) => {
    const dx = Math.max(box.left - x, 0, x - box.right);
    const dy = Math.max(box.top - y, 0, y - box.bottom);
    return Math.hypot(dx, dy) < sheet.wallWidth / 2 - EPSILON;
  });
}

function boxOf({ x, y, text, size, textAnchor }: ShapedLabel): Box {
  const width = estimatedTextWidth(text, size);
  const left = x - { start: 0, middle: width / 2, end: width }[textAnchor];
  return { left, top: y - size / 2, right: left + width, bottom: y + size / 2 };
}

function markBox({ mark }: ShapedSheetLayout): Box {
  assert.ok(mark !== null);
  return { left: mark.x, top: mark.y, right: mark.x + mark.width, bottom: mark.y + mark.height };
}

function area(cells: readonly GridPoint[][]): number {
  return cells.reduce((sum, corners) => {
    const twice = corners.reduce((total, corner, index) => {
      const next = corners[(index + 1) % corners.length];
      return total + corner.x * next.y - next.x * corner.y;
    }, 0);
    return sum + Math.abs(twice) / 2;
  }, 0);
}

function near(actual: number, expected: number, message?: string): void {
  assert.ok(Math.abs(actual - expected) < 0.001, `${message ?? ""}: ${actual} vs ${expected}`);
}
