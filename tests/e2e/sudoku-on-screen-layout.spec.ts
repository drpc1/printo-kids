// Provenance: sudoku-on-screen (S-56, phase 3; PRD US-43, Business Logic "Karty na ekranie")
// The game view fits every screen without scrolling: board, palette, ✓ and the back arrow stay inside the window and
// apart, a 9×9 cell is at least ~38 px (also on a 360 px phone), a 4×4 cell at least ~85 px on a phone held upright,
// and a palette button at least 56 px. Runs on every CI project (desktop, phone-360, pixel-7, tablet-768) and, on
// phone-360, also with the phone turned sideways. The game rules themselves are in sudoku-on-screen.spec.ts. With a
// Polish voice (a stand-in, speech-mock.ts) the speaker stands beside the back arrow and, like it, stays inside the
// window and off the board, the palette and ✓ (gh683-glosnik-polecenia).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech, TOOL_SELECTOR } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD US-43: about 38 px for a 9×9 cell and 85 px for a 4×4 cell on a phone; a palette button at least 56 px. */
const MIN_CELL_9 = 38;
const MIN_CELL_4_PHONE = 85;
const MIN_TOOL = 56;

interface Board {
  size: "4×4" | "6×6" | "9×9";
  digits: boolean;
}
const BOARDS: Board[] = [
  { size: "4×4", digits: false },
  { size: "6×6", digits: false },
  { size: "9×9", digits: false },
  { size: "9×9", digits: true },
];

async function box(locator: Locator): Promise<Box> {
  const found = await locator.boundingBox();
  if (found === null) {
    throw new Error("element has no box");
  }
  return found;
}

function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

function inside(inner: Box, width: number, height: number): boolean {
  return (
    inner.x >= -0.5 && inner.y >= -0.5 && inner.x + inner.width <= width + 0.5 && inner.y + inner.height <= height + 0.5
  );
}

async function openBoard(page: Page, board: Board): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/sudoku");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Sudoku" })).toBeVisible();
  if (board.size !== "4×4") {
    await page.getByRole("button", { name: /^Rozmiar:/ }).click();
    await page.getByRole("button", { name: board.size, exact: true }).click();
    await expect(page.getByRole("button", { name: `Rozmiar: ${board.size}` })).toBeVisible();
  }
  if (board.digits) {
    await page.getByRole("button", { name: "Cyfry", exact: true }).click();
    await expect(page.getByRole("button", { name: "Cyfry", exact: true })).toHaveAttribute("aria-pressed", "true");
  }
  await expect(page.getByRole("img", { name: "Sudoku" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(page.getByRole("dialog", { name: "Sudoku na ekranie" })).toBeVisible();
}

async function expectFits(page: Page, board: Board, upright: boolean): Promise<void> {
  const game = page.getByRole("dialog", { name: "Sudoku na ekranie" });
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  // The page beneath is scroll-locked; the view itself must not scroll and must not be larger than the window.
  const view = await page.locator("[data-sudoku-play]").evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(view.scrollHeight, "no vertical scroll in the view").toBeLessThanOrEqual(view.clientHeight);
  expect(view.scrollWidth, "no sideways scroll in the view").toBeLessThanOrEqual(view.clientWidth);
  expect(view.clientHeight).toBeLessThanOrEqual(height);
  expect(view.clientWidth).toBeLessThanOrEqual(width);

  const cells = game.locator("[data-cell]");
  const n = Number(board.size[0]);
  await expect(cells).toHaveCount(n * n);
  const first = await box(cells.first().locator("rect").first());
  const last = await box(cells.last().locator("rect").first());
  const boardBox: Box = {
    x: first.x,
    y: first.y,
    width: last.x + last.width - first.x,
    height: last.y + last.height - first.y,
  };
  const tools = game.locator(TOOL_SELECTOR);
  const toolBoxes = await Promise.all((await tools.all()).map(box));
  expect(toolBoxes).toHaveLength(n + 1);
  const check = await box(game.getByRole("button", { name: "Sprawdź" }));
  const exit = await box(game.getByRole("button", { name: "Wyjdź" }));

  const label = `${board.size}${board.digits ? " cyfry" : ""} at ${width}×${height}`;
  await expectSpeakerClear(game, label, [
    ["the board", boardBox],
    ["✓", check],
    ["the exit", exit],
    ...toolBoxes.map((t, i) => [`tool ${i}`, t] as const),
  ]);
  for (const [name, part] of [
    ["board", boardBox],
    ["check", check],
    ["exit", exit],
    ...toolBoxes.map((t, i) => [`tool ${i}`, t] as const),
  ] as const) {
    expect(inside(part, width, height), `${label}: ${name} inside the window`).toBe(true);
  }
  for (const [i, tool] of toolBoxes.entries()) {
    expect(tool.width, `${label}: tool ${i} width`).toBeGreaterThanOrEqual(MIN_TOOL - 0.5);
    expect(tool.height, `${label}: tool ${i} height`).toBeGreaterThanOrEqual(MIN_TOOL - 0.5);
    expect(overlaps(tool, boardBox), `${label}: tool ${i} over the board`).toBe(false);
    expect(overlaps(tool, check), `${label}: tool ${i} over ✓`).toBe(false);
    expect(overlaps(tool, exit), `${label}: tool ${i} under the arrow`).toBe(false);
  }
  expect(overlaps(check, boardBox), `${label}: ✓ over the board`).toBe(false);
  expect(overlaps(exit, boardBox), `${label}: arrow over the board`).toBe(false);

  if (n === 9) {
    expect(first.width, `${label}: 9×9 cell`).toBeGreaterThanOrEqual(MIN_CELL_9);
  }
  if (n === 4 && upright && width < 768) {
    expect(first.width, `${label}: 4×4 cell on a phone`).toBeGreaterThanOrEqual(MIN_CELL_4_PHONE);
  }
}

for (const board of BOARDS) {
  test(`the game view fits the screen: ${board.size}${board.digits ? " with digits" : ""}`, async ({ page }) => {
    await openBoard(page, board);
    await expectFits(page, board, true);
  });
}

test("the game view fits a phone turned sideways", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 780, height: 360 });
  for (const board of BOARDS) {
    await openBoard(page, board);
    await expectFits(page, board, false);
  }
});

test("the praise never covers Nowa plansza", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "chromium", "touch screens only");
  await openBoard(page, { size: "4×4", digits: false });
  const game = page.getByRole("dialog", { name: "Sudoku na ekranie" });
  const givens = await game
    .locator("[data-cell]")
    .evaluateAll((cells) =>
      cells.map((cell) => (cell.hasAttribute("data-given") ? Number(cell.getAttribute("data-given")) : null)),
    );
  const solution = solve4(givens);
  for (const [index, value] of givens.entries()) {
    if (value !== null) continue;
    await game.locator(`[data-cell="${index}"]`).click();
    await game.locator(`button[data-symbol="${solution[index]}"]`).click();
  }
  await game.getByRole("button", { name: "Sprawdź" }).click();
  const next = game.getByRole("button", { name: "Nowa plansza" });
  await expect(next).toBeVisible();
  await next.click({ trial: true });
});

function solve4(givens: readonly (number | null)[]): number[] {
  const cells = givens.map((value) => value ?? -1);
  const fits = (index: number, value: number): boolean => {
    const row = Math.floor(index / 4);
    const column = index % 4;
    const top = row - (row % 2);
    const left = column - (column % 2);
    for (let i = 0; i < 4; i += 1) {
      if (cells[row * 4 + i] === value || cells[i * 4 + column] === value) return false;
      if (cells[(top + Math.floor(i / 2)) * 4 + left + (i % 2)] === value) return false;
    }
    return true;
  };
  const fill = (index: number): boolean => {
    if (index === 16) return true;
    if (cells[index] !== -1) return fill(index + 1);
    for (let value = 0; value < 4; value += 1) {
      if (fits(index, value)) {
        cells[index] = value;
        if (fill(index + 1)) return true;
        cells[index] = -1;
      }
    }
    return false;
  };
  expect(fill(0)).toBe(true);
  return cells;
}
