// Provenance: number-maze-on-screen (S-69, phase 3; PRD US-51, Business Logic "Karty na ekranie")
// The game view of "Labirynt liczbowy" fits every screen without scrolling at every level (Poziom 1-6): every cell, ✓
// and the back arrow stay inside the window, ✓ and the arrow stay off the cells, and a cell is at least 32 px. US-51
// takes a smaller cell than the 56 px tap field of other cards, with the tap with slack and the leading finger instead;
// 32 px is a floor against regressions, measured near 34 px at 780×360 with the "Start"/"Meta" bands. If the bands
// push a cell below it, make the bands smaller, not the floor. Runs on every CI project (desktop, phone-360, pixel-7,
// tablet-768) and, on phone-360, also with the phone turned sideways. The game rules are in number-maze-on-screen.spec.ts.
// With a Polish voice (a stand-in, speech-mock.ts) the speaker stands beside the back arrow and, like it, stays inside
// the window and off the cells, the "Start" and "Meta" labels and ✓ (gh683-glosnik-polecenia).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The smallest cell the board may draw (US-51, mockup-decisions.md). */
const MIN_CELL = 32;
const LEVELS = [
  { label: "Poziom 1", cells: 25 },
  { label: "Poziom 2", cells: 30 },
  { label: "Poziom 3", cells: 42 },
  { label: "Poziom 4", cells: 72 },
  { label: "Poziom 5", cells: 42 },
  { label: "Poziom 6", cells: 56 },
] as const;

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

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Labirynt liczbowy na ekranie" });
}

async function openGame(page: Page, level: string): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/number-maze");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page.getByRole("button", { name: new RegExp(`^${level}(?=\\s|$)`) }).click();
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Labirynt liczbowy" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

async function expectFits(page: Page, level: string, cells: number): Promise<void> {
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const view = await page.locator("[data-number-maze-play]").evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(view.scrollHeight, "no vertical scroll in the view").toBeLessThanOrEqual(view.clientHeight);
  expect(view.scrollWidth, "no sideways scroll in the view").toBeLessThanOrEqual(view.clientWidth);
  expect(view.clientHeight).toBeLessThanOrEqual(height);
  expect(view.clientWidth).toBeLessThanOrEqual(width);

  const fields = game(page).locator("[data-cell]");
  await expect(fields).toHaveCount(cells);
  const cellBoxes = await Promise.all((await fields.all()).map(box));
  const check = await box(game(page).getByRole("button", { name: "Sprawdź" }));
  const exit = await box(game(page).getByRole("button", { name: "Wyjdź" }));

  const label = `${level} at ${width}×${height}`;
  for (const [name, part] of [["check", check] as const, ["exit", exit] as const]) {
    expect(inside(part, width, height), `${label}: ${name} inside the window`).toBe(true);
  }
  for (const [i, cell] of cellBoxes.entries()) {
    expect(inside(cell, width, height), `${label}: cell ${i} inside the window`).toBe(true);
    expect(cell.width, `${label}: cell ${i} width`).toBeGreaterThanOrEqual(MIN_CELL - 0.5);
    expect(cell.height, `${label}: cell ${i} height`).toBeGreaterThanOrEqual(MIN_CELL - 0.5);
    expect(overlaps(check, cell), `${label}: ✓ over cell ${i}`).toBe(false);
    expect(overlaps(exit, cell), `${label}: arrow over cell ${i}`).toBe(false);
  }
  const labels = await Promise.all((await game(page).locator("[data-label]").all()).map(box));
  expect(labels, `${label}: the Start and Meta labels`).toHaveLength(2);
  await expectSpeakerClear(game(page), label, [
    ["✓", check],
    ["the exit", exit],
    ...labels.map((band, i) => [i === 0 ? "Start" : "Meta", band] as const),
    ...cellBoxes.map((cell, i) => [`cell ${i}`, cell] as const),
  ]);
}

for (const { label, cells } of LEVELS) {
  test(`the game view fits the screen at ${label}`, async ({ page }) => {
    await openGame(page, label);
    await expectFits(page, label, cells);
  });

  test(`the game view fits a phone turned sideways at ${label}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
    await page.setViewportSize({ width: 780, height: 360 });
    await openGame(page, label);
    await expectFits(page, label, cells);
  });
}
