// Provenance: sequences-on-screen (S-64, phase 3; PRD US-47, NFR "Karty na ekranie")
// The Sekwencje game view on Poziom 4 (eight fields, seven rows, the number strip shown) fits every screen without
// scrolling: the board, the palette, the number strip, ✓ and the back arrow stay inside the window and apart. A palette
// or strip button and ✓ are at least 56 px; an empty field's tap area is at least as tall and as wide as a field. Runs
// on every CI project (desktop, phone-360, pixel-7, tablet-768) and, on phone-360, also with the phone turned sideways.
// The game rules themselves are in sequences-on-screen.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD NFR (2026-12-04): 56 px for the palette, the number strip and ✓. */
const MIN_TAP = 56;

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
  return page.getByRole("dialog", { name: "Sekwencje na ekranie" });
}

/** Opens Poziom 4 on screen and selects its first number field, so the number strip is shown. */
async function openGame(page: Page): Promise<void> {
  await page.goto("/sequences");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page.getByRole("button", { name: /^Poziom 4\b/ }).click();
  await expect(page.getByRole("button", { name: "Poziom: 4" })).toBeVisible();
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Sekwencje" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();

  // Poziom 4 always has mixed rows, so a field whose answer is a number exists.
  const ids = await game(page)
    .locator("[data-field]")
    .evaluateAll((fields) =>
      fields
        .filter((element) => /^\d+$/.test(element.getAttribute("data-answer") ?? ""))
        .map((element) => element.getAttribute("data-field") ?? ""),
    );
  expect(ids.length).toBeGreaterThan(0);
  await game(page).locator(`[data-field="${ids[0]}"]`).click();
  await expect(game(page).locator("[data-number-strip]")).toBeVisible();
}

async function expectFits(page: Page): Promise<void> {
  const view = game(page);
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const scroll = await page.locator("[data-sequence-play]").evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(scroll.scrollHeight, "no vertical scroll in the view").toBeLessThanOrEqual(scroll.clientHeight);
  expect(scroll.scrollWidth, "no sideways scroll in the view").toBeLessThanOrEqual(scroll.clientWidth);
  expect(scroll.clientHeight).toBeLessThanOrEqual(height);
  expect(scroll.clientWidth).toBeLessThanOrEqual(width);

  const board = await box(view.locator("svg[data-card-key]"));
  const tools = await Promise.all(
    (await view.locator("[data-palette] button, [data-number-strip] button").all()).map(box),
  );
  const check = await box(view.getByRole("button", { name: "Sprawdź" }));
  const exit = await box(view.getByRole("button", { name: "Wyjdź" }));
  const given = await box(view.locator("[data-given-field]").first());
  const empties = await Promise.all((await view.locator("[data-field]").all()).map(box));

  const label = `at ${width}×${height}`;
  const parts: (readonly [string, Box])[] = [
    ["board", board],
    ["check", check],
    ["exit", exit],
    ...tools.map((t, i) => [`tool ${i}`, t] as const),
  ];
  for (const [name, part] of parts) {
    expect(inside(part, width, height), `${label}: ${name} inside the window`).toBe(true);
  }
  for (const [i, tool] of [...tools, check].entries()) {
    expect(tool.width, `${label}: button ${i} width`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(tool.height, `${label}: button ${i} height`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
  }
  for (const [i, tool] of tools.entries()) {
    expect(overlaps(tool, board), `${label}: tool ${i} over the board`).toBe(false);
    expect(overlaps(tool, check), `${label}: tool ${i} over ✓`).toBe(false);
    expect(overlaps(tool, exit), `${label}: tool ${i} under the arrow`).toBe(false);
  }
  expect(overlaps(check, board), `${label}: ✓ over the board`).toBe(false);
  expect(overlaps(exit, board), `${label}: arrow over the board`).toBe(false);
  for (const [i, empty] of empties.entries()) {
    expect(empty.height, `${label}: empty field ${i} tap height`).toBeGreaterThanOrEqual(given.height - 0.5);
    expect(empty.width, `${label}: empty field ${i} tap width`).toBeGreaterThanOrEqual(given.width - 0.5);
  }
}

test("the game view on Poziom 4 fits the screen with the number strip shown", async ({ page }) => {
  await openGame(page);
  await expectFits(page);
});

test("the game view on Poziom 4 fits a phone turned sideways", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 780, height: 360 });
  await openGame(page);
  await expectFits(page);
});
