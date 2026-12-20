// Provenance: coding-on-screen (S-68, phase 4; PRD US-50, Business Logic "Karty na ekranie")
// The "Kodowanie" game view fits every screen without scrolling at every level (Poziom 1-4) in both modes: every
// field, palette button, ✓ and the back arrow stay inside the window and off the grid (and the controls off the
// fields), and the sizes keep the plan's floors (decision 2026-12-16): a palette button of Poziomy 1-3 at least 56 px
// like every card, a palette button of Poziom 4 (two palettes, numbers 1-9 and arrows) at least 44 px, a field at least
// 44 px, and a grid cell at least 24 px (in Zapisz the child does not tap the grid). In Wykonaj the fields are only
// read and the child leads a finger over the grid (GitHub 657), so a field may be 32 px and a grid cell must be at
// least 32 px. On Poziom 4 Zapisz the test draws
// cards until one has at least 9 fields, where the mockup ran off a phone turned sideways. Runs on every CI project
// (desktop, phone-360, pixel-7, tablet-768) and, on phone-360, also with the phone turned sideways. The game rules are
// in coding-on-screen.spec.ts. With a Polish voice (a stand-in, speech-mock.ts) the speaker stands beside the back
// arrow and, like it, stays inside the window and off the grid, the fields, the palette and ✓ (gh683-glosnik-polecenia).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { LOCAL_POLISH, mockSpeech, SPEAKER } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Level {
  label: string;
  /** The level's name on the bar after "Poziom:". */
  bar: string;
  /** Grid size in cells. */
  cols: number;
  /** The smallest palette button. */
  minTool: number;
}

const MIN_FIELD = 44;
/** The plan's exception (2026-12-17): a Poziom 4 card with this many fields or more may have fields of 40 px on a phone. */
const CROWDED_FIELDS = 15;
const MIN_CROWDED_FIELD = 40;
const MIN_CELL = 24;
/** Wykonaj: the fields are only read (smaller), the grid cell is led over with a finger (bigger). */
const MIN_FOLLOW_FIELD = 32;
const MIN_FOLLOW_CELL = 32;
const LEVELS: readonly Level[] = [
  { label: "Poziom 1", bar: "1", cols: 5, minTool: 56 },
  { label: "Poziom 2", bar: "2", cols: 6, minTool: 56 },
  { label: "Poziom 3", bar: "3", cols: 8, minTool: 56 },
  { label: "Poziom 4", bar: "4", cols: 10, minTool: 44 },
];
const MODES = ["Zapisz", "Wykonaj"] as const;
/** Poziom 4 Zapisz: a card with at least this many fields ran off the screen in the mockup. */
const MANY_FIELDS = 9;
/** About 4 in 10 cards of Poziom 4 have 9 fields or more, so 30 draws all miss once in some 10 million runs. */
const MAX_DRAWS = 30;

async function box(locator: Locator): Promise<Box> {
  const found = await locator.boundingBox();
  if (found === null) {
    throw new Error("element has no box");
  }
  return found;
}

/**
 * The drawn size of SVG shapes on screen without their stroke (a bounding box of an SVG shape includes it): the
 * geometry box scaled by the shape's screen transform.
 */
async function drawnSizes(locator: Locator): Promise<{ width: number; height: number }[]> {
  return locator.evaluateAll((elements) =>
    elements.map((element) => {
      const shape = element as SVGGraphicsElement;
      const geometry = shape.getBBox();
      const screen = shape.getScreenCTM();
      return { width: geometry.width * (screen?.a ?? 0), height: geometry.height * (screen?.d ?? 0) };
    }),
  );
}

function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

function inside(inner: Box, width: number, height: number): boolean {
  return (
    inner.x >= -0.5 && inner.y >= -0.5 && inner.x + inner.width <= width + 0.5 && inner.y + inner.height <= height + 0.5
  );
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Kodowanie na ekranie" });
}

async function choose(page: Page, bar: string, option: string, shown: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${shown}` })).toBeVisible();
}

/** Opens the game of a card of the level and mode; on Poziom 4 Zapisz of a card with many fields. */
async function openGame(page: Page, level: Level, mode: (typeof MODES)[number]): Promise<number> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/coding");
  await choose(page, "Poziom", level.label, level.bar);
  await choose(page, "Tryb", mode, mode);
  const many = level.cols === 10 && mode === "Zapisz";
  const boxes = page.locator("svg[aria-label='Kodowanie'] g[data-answer-box]");
  let fields = 0;
  for (let draw = 0; draw < MAX_DRAWS; draw += 1) {
    await page.getByRole("button", { name: "Generuj" }).click();
    await expect(page.getByRole("img", { name: "Kodowanie" })).toBeVisible();
    await expect(boxes.first()).toBeAttached();
    fields = await boxes.count();
    if (!many || fields >= MANY_FIELDS) {
      break;
    }
  }
  if (many) {
    expect(fields, `a Poziom 4 card with at least ${MANY_FIELDS} fields in ${MAX_DRAWS} draws`).toBeGreaterThanOrEqual(
      MANY_FIELDS,
    );
  }
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
  return fields;
}

async function expectFits(page: Page, level: Level, mode: string, fieldCount: number): Promise<void> {
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const view = await page.locator("[data-coding-play]").evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(view.scrollHeight, "no vertical scroll in the view").toBeLessThanOrEqual(view.clientHeight);
  expect(view.scrollWidth, "no sideways scroll in the view").toBeLessThanOrEqual(view.clientWidth);
  expect(view.clientHeight).toBeLessThanOrEqual(height);
  expect(view.clientWidth).toBeLessThanOrEqual(width);

  const label = `${level.label} ${mode} at ${width}×${height}`;
  const gridFrame = game(page).locator("[data-grid]");
  const grid = await box(gridFrame);
  const [gridSize] = await drawnSizes(gridFrame);
  const cell = gridSize.width / level.cols;
  const minCell = mode === "Wykonaj" ? MIN_FOLLOW_CELL : MIN_CELL;
  expect(cell, `${label}: grid cell`).toBeGreaterThanOrEqual(minCell - 0.5);
  expect(inside(grid, width, height), `${label}: grid inside the window`).toBe(true);

  const fields = game(page).locator("[data-field]");
  await expect(fields).toHaveCount(fieldCount);
  const fieldBoxes = await Promise.all((await fields.all()).map(box));
  // With no field selected yet, a field's shapes are its box and what it holds.
  const fieldSizes = await drawnSizes(fields);
  const tools = game(page).locator(`button[aria-pressed]:not([aria-label='${SPEAKER}'])`);
  await expect(tools).toHaveCount(mode === "Zapisz" ? (level.cols === 10 ? 14 : 5) : 0);
  const toolBoxes = await Promise.all((await tools.all()).map(box));
  const check = await box(game(page).getByRole("button", { name: "Sprawdź" }));
  const exit = await box(game(page).getByRole("button", { name: "Wyjdź" }));
  const speaker = await box(game(page).getByRole("button", { name: SPEAKER }));
  expect(overlaps(speaker, exit), `${label}: speaker over the exit`).toBe(false);
  expect(overlaps(speaker, check), `${label}: speaker over ✓`).toBe(false);
  for (const [i, tool] of toolBoxes.entries()) {
    expect(overlaps(speaker, tool), `${label}: speaker over palette button ${i}`).toBe(false);
  }

  const minField = mode === "Wykonaj" ? MIN_FOLLOW_FIELD : fieldCount >= CROWDED_FIELDS ? MIN_CROWDED_FIELD : MIN_FIELD;
  for (const [i, field] of fieldBoxes.entries()) {
    expect(inside(field, width, height), `${label}: field ${i} inside the window`).toBe(true);
    expect(fieldSizes[i].height, `${label}: field ${i} height`).toBeGreaterThanOrEqual(minField - 0.5);
    expect(fieldSizes[i].width, `${label}: field ${i} width`).toBeGreaterThanOrEqual(minField - 0.5);
    expect(overlaps(field, grid), `${label}: field ${i} over the grid`).toBe(false);
  }
  const controls = [
    ...toolBoxes.map((tool, i) => [`palette button ${i}`, tool] as const),
    ["check", check] as const,
    ["exit", exit] as const,
    ["speaker", speaker] as const,
  ];
  for (const [name, part] of controls) {
    expect(inside(part, width, height), `${label}: ${name} inside the window`).toBe(true);
    expect(overlaps(part, grid), `${label}: ${name} over the grid`).toBe(false);
    for (const [i, field] of fieldBoxes.entries()) {
      expect(overlaps(part, field), `${label}: ${name} over field ${i}`).toBe(false);
    }
  }
  for (const [i, tool] of toolBoxes.entries()) {
    expect(tool.width, `${label}: palette button ${i} width`).toBeGreaterThanOrEqual(level.minTool - 0.5);
    expect(tool.height, `${label}: palette button ${i} height`).toBeGreaterThanOrEqual(level.minTool - 0.5);
  }
  // The measured sizes go into the report, for the staging check on a real phone.
  const smallestField = Math.min(...fieldSizes.map((field) => field.height));
  const smallestTool = toolBoxes.length > 0 ? Math.min(...toolBoxes.map((tool) => tool.width)).toFixed(1) : "-";
  test.info().annotations.push({
    type: "sizes",
    description: `${label}: ${fieldCount} fields ${smallestField.toFixed(1)} px, cell ${cell.toFixed(1)} px, palette ${smallestTool} px`,
  });
}

for (const level of LEVELS) {
  for (const mode of MODES) {
    test(`the game view fits the screen at ${level.label} ${mode}`, async ({ page }) => {
      const fields = await openGame(page, level, mode);
      // The board lays itself out again after each measure (media query, aspect, its own box): retry until it settles.
      await expect(() => expectFits(page, level, mode, fields)).toPass({ timeout: 5000 });
    });

    test(`the game view fits a phone turned sideways at ${level.label} ${mode}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
      await page.setViewportSize({ width: 780, height: 360 });
      const fields = await openGame(page, level, mode);
      await expect(() => expectFits(page, level, mode, fields)).toPass({ timeout: 5000 });
    });
  }
}
