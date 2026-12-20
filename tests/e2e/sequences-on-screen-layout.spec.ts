// Provenance: sequences-on-screen (S-64, phase 3; PRD US-47, NFR "Karty na ekranie")
// The Sekwencje game view on Poziom 4 (eight fields, seven rows, the numbers in the palette) fits every screen without
// scrolling: the board, the palette with its numbers, ✓ and the back arrow stay inside the window and apart. A palette
// button is at least 44 px and not larger than a field of the board (answers and fields feel alike), ✓ is at least 56 px; an empty field's tap area is at least as tall and as wide as a field. Runs
// on every CI project (desktop, phone-360, pixel-7, tablet-768) and, on phone-360, also with the phone turned sideways.
// The game rules themselves are in sequences-on-screen.spec.ts. With a Polish voice (a stand-in, speech-mock.ts) the
// speaker stands beside the back arrow and, like it, stays inside the window and off the board, the palette, the
// eraser and ✓, also sideways where the palette reaches down to 104 px above the bottom (gh683-glosnik-polecenia).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD US-47 (decision 2026-12-19): a palette button (shapes and numbers) is at least 44 px, ✓ at least 56 px. */
const MIN_BUTTON = 44;
const MIN_CHECK = 56;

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

/** Opens a level (Poziom 4 by default) on screen. */
async function openGame(page: Page, level = 4): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/sequences");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page.getByRole("button", { name: new RegExp(`^Poziom ${level}\\b`) }).click();
  await expect(page.getByRole("button", { name: `Poziom: ${level}` })).toBeVisible();
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Sekwencje" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();

  // Poziom 4 always has mixed rows, so a field whose answer is a number exists and its numbers are on the palette.
  const numbers = await game(page)
    .locator("[data-palette] button")
    .evaluateAll((buttons) => buttons.filter((button) => /^\d+$/.test(button.getAttribute("aria-label") ?? "")).length);
  if (level === 4) {
    expect(numbers).toBeGreaterThan(0);
  }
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

  // The palette stands on its own panel: a background that is not the page's, so the answers are told apart from the board.
  const panel = await view.locator("[data-palette]").evaluate((element) => ({
    panel: getComputedStyle(element).backgroundColor,
    page: getComputedStyle(element.closest("[data-sequence-play]") ?? document.body).backgroundColor,
  }));
  expect(panel.panel, "the palette has a panel").not.toBe("rgba(0, 0, 0, 0)");
  expect(panel.panel, "the panel differs from the page").not.toBe(panel.page);
  // The buttons fit inside the panel: sideways its columns follow the number of buttons (three columns stuck from the
  // first render ran 18 buttons past the panel onto the eraser and ✓, 2026-12-20).
  const spill = await view
    .locator("[data-palette]")
    .evaluate((element) => ({ scrollHeight: element.scrollHeight, clientHeight: element.clientHeight }));
  expect(spill.scrollHeight, "the palette's buttons fit its panel").toBeLessThanOrEqual(spill.clientHeight);

  const board = await box(view.locator("svg[data-card-key]"));
  const tools = await Promise.all((await view.locator("[data-palette] button:visible").all()).map(box));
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
  // Sideways the eraser stands next to ✓, out of the palette.
  const eraser = await box(view.locator("button[aria-label='Gumka']:visible"));
  await expectSpeakerClear(view, label, [...parts, ["the eraser", eraser]]);
  // The board takes the screen: as wide as the window in portrait, as tall as it sideways (a tiny board slipped through
  // once, 2026-12-19), and its fields are not much smaller than the palette's buttons.
  expect(
    Math.max(board.width / (width - 12), board.height / (height - 12)),
    `${label}: board fills the screen`,
  ).toBeGreaterThan(0.9);
  expect(given.width, `${label}: a field is close to a button`).toBeGreaterThanOrEqual(0.75 * tools[0].width);
  for (const [i, tool] of tools.entries()) {
    expect(tool.width, `${label}: button ${i} width`).toBeGreaterThanOrEqual(MIN_BUTTON - 0.5);
    expect(tool.height, `${label}: button ${i} height`).toBeGreaterThanOrEqual(MIN_BUTTON - 0.5);
    expect(tool.width, `${label}: button ${i} is not larger than a field`).toBeLessThanOrEqual(
      Math.max(MIN_BUTTON, given.width) + 1,
    );
  }
  expect(check.width, `${label}: ✓ width`).toBeGreaterThanOrEqual(MIN_CHECK - 0.5);
  expect(check.height, `${label}: ✓ height`).toBeGreaterThanOrEqual(MIN_CHECK - 0.5);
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

test("the game view on Poziom 4 fits the screen with the numbers in the palette", async ({ page }) => {
  await openGame(page);
  await expectFits(page);
});

test("the game view on Poziom 4 fits a phone turned sideways", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 780, height: 360 });
  await openGame(page);
  await expectFits(page);
});

test("the game view on Poziom 4 fits a wide phone turned sideways", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 915, height: 412 });
  await openGame(page);
  await expectFits(page);
});

test("the game view on a short level fits a narrow phone turned sideways", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 667, height: 375 });
  await openGame(page, 3);
  await expectFits(page);
});

test("on a large screen (a browser zoomed out) the palette buttons grow with the fields", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "a large desktop screen is checked on the desktop project");
  await page.setViewportSize({ width: 2560, height: 1183 });
  await openGame(page);
  await expectFits(page);
  const view = game(page);
  const button = await box(view.locator("[data-palette] button:visible").first());
  const field = await box(view.locator("[data-given-field]").first());
  // A button is at most 128 px; below that it is as large as a field (a fixed 80 px cap left it at 60 % of one).
  expect(button.width, "a button is close to a field").toBeGreaterThanOrEqual(0.9 * Math.min(field.width, 128));
});
