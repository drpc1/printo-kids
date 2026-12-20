// Provenance: math-crossword-on-screen (S-70, phase 3; PRD US-52, NFR "Karty na ekranie")
// The Krzyżówka matematyczna game view fits every screen without scrolling on Poziom 2 and Poziom 7: the board, the
// digit keypad, ✓ and the back arrow stay inside the window and apart; a key is at least 52 px wide and 56 px tall
// (52 px sideways, where the keypad is a 3 × 4 grid beside the board) and ✓ at least 56 px. Where a cell is smaller
// than 40 px on screen (the 360 px phone on Poziom 7, upright and sideways), a tap on an empty field zooms the board to
// a cell of about 48 px; the magnifier button goes back to the whole board without covering the keypad or ✓, and a
// check zooms out too. Where a cell is at least 40 px (the tablet), a tap does not zoom. Runs on every CI project
// (desktop, phone-360, pixel-7, tablet-768). The game rules themselves are in math-crossword-on-screen.spec.ts. With a
// Polish voice (a stand-in, speech-mock.ts) the speaker stands beside the back arrow and, like it, stays inside the
// window and off the board, the keypad and ✓; a tap on it keeps the zoomed board and the selected field
// (gh683-glosnik-polecenia).
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech, SPEAKER } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD NFR: 56 px for ✓; the keypad's keys are 52 px wide on a 360 px phone (six in a row) and 52 px tall sideways. */
const MIN_TAP = 56;
const MIN_KEY = 52;
/** US-52: a cell smaller than this on screen zooms on a tap; the zoom makes it about 48 px. */
const ZOOM_BELOW = 40;
const ZOOMED_AT_LEAST = 44;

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
  return page.getByRole("dialog", { name: "Krzyżówka matematyczna na ekranie" });
}

function zoomScale(page: Page): Promise<number> {
  return game(page)
    .locator("[data-board-zoom]")
    .evaluate((element) => Number(element.getAttribute("data-board-zoom")));
}

/** The side of an empty field's cell on screen, px. */
async function cellPx(page: Page, id: string): Promise<number> {
  return (await box(game(page).locator(`[data-blank="${id}"] rect`).first())).width;
}

async function openGame(page: Page, level: number): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/math-crossword");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page.getByRole("button", { name: new RegExp(`^Poziom ${level}\\b`) }).click();
  await expect(page.getByRole("button", { name: `Poziom: ${level}` })).toBeVisible();
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Krzyżówka matematyczna" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

/** A tap on a touch screen, a click elsewhere. */
async function tap(locator: Locator, testInfo: TestInfo): Promise<void> {
  if (testInfo.project.use.hasTouch === true) {
    await locator.tap();
  } else {
    await locator.click();
  }
}

/** The empty field nearest the middle of the board in reading order. */
async function middleBlank(page: Page): Promise<string> {
  const ids = await game(page)
    .locator("[data-blank]")
    .evaluateAll((blanks) => blanks.map((element) => element.getAttribute("data-blank") ?? ""));
  return ids[Math.floor(ids.length / 2)];
}

async function expectFits(page: Page): Promise<void> {
  const view = game(page);
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const scroll = await page.locator("[data-math-crossword-play]").evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(scroll.scrollHeight, "no vertical scroll in the view").toBeLessThanOrEqual(scroll.clientHeight);
  expect(scroll.scrollWidth, "no sideways scroll in the view").toBeLessThanOrEqual(scroll.clientWidth);
  expect(scroll.clientHeight).toBeLessThanOrEqual(height);
  expect(scroll.clientWidth).toBeLessThanOrEqual(width);

  const board = await box(view.locator("[data-board-zoom]"));
  const keys = await Promise.all((await view.locator("[data-digit-keypad] button").all()).map(box));
  expect(keys).toHaveLength(12);
  const check = await box(view.getByRole("button", { name: "Sprawdź" }));
  const exit = await box(view.getByRole("button", { name: "Wyjdź" }));
  const sideways = width > height;

  const label = `at ${width}×${height}`;
  const parts: (readonly [string, Box])[] = [
    ["board", board],
    ["check", check],
    ["exit", exit],
    ...keys.map((k, i) => [`key ${i}`, k] as const),
  ];
  for (const [name, part] of parts) {
    expect(inside(part, width, height), `${label}: ${name} inside the window`).toBe(true);
  }
  await expectSpeakerClear(view, label, parts);
  for (const [i, key] of keys.entries()) {
    expect(key.width, `${label}: key ${i} width`).toBeGreaterThanOrEqual(MIN_KEY - 0.5);
    expect(key.height, `${label}: key ${i} height`).toBeGreaterThanOrEqual((sideways ? MIN_KEY : MIN_TAP) - 0.5);
    expect(overlaps(key, board), `${label}: key ${i} over the board`).toBe(false);
    expect(overlaps(key, check), `${label}: key ${i} over ✓`).toBe(false);
    expect(overlaps(key, exit), `${label}: key ${i} under the arrow`).toBe(false);
  }
  expect(check.width, `${label}: ✓ width`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
  expect(check.height, `${label}: ✓ height`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
  expect(overlaps(check, board), `${label}: ✓ over the board`).toBe(false);
  expect(overlaps(exit, board), `${label}: arrow over the board`).toBe(false);

  // Upright: two rows of six; sideways: a 3 × 4 grid beside the board.
  const rows = new Set(keys.map((key) => Math.round(key.y))).size;
  expect(rows, `${label}: keypad rows`).toBe(sideways ? 4 : 2);
}

/**
 * Taps the middle empty field: where its cell is under 40 px the board zooms to about 48 px with the field in sight and
 * the magnifier button apart from the keypad and ✓; the button goes back to the whole board. Elsewhere nothing zooms.
 */
async function expectZoomRule(page: Page, testInfo: TestInfo): Promise<boolean> {
  const view = game(page);
  const id = await middleBlank(page);
  const before = await cellPx(page, id);
  await tap(view.locator(`[data-blank="${id}"]`), testInfo);
  await expect(view.locator(`[data-blank="${id}"]`)).toHaveAttribute("data-selected", "true");
  if (before >= ZOOM_BELOW) {
    await expect.poll(() => zoomScale(page)).toBe(1);
    await expect(view.getByRole("button", { name: "Cała plansza" })).toHaveCount(0);
    return false;
  }
  await expect.poll(() => zoomScale(page)).toBeGreaterThan(1);
  await expect.poll(() => cellPx(page, id)).toBeGreaterThanOrEqual(ZOOMED_AT_LEAST);
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const field = await box(view.locator(`[data-blank="${id}"] rect`).first());
  expect(inside(field, width, height), "the tapped field stays in sight").toBe(true);
  const whole = view.getByRole("button", { name: "Cała plansza" });
  await expect(whole).toBeVisible();
  const magnifier = await box(whole);
  expect(magnifier.width).toBeGreaterThanOrEqual(44);
  expect(inside(magnifier, width, height)).toBe(true);
  for (const key of await view.locator("[data-digit-keypad] button").all()) {
    expect(overlaps(magnifier, await box(key)), "magnifier over a key").toBe(false);
  }
  expect(overlaps(magnifier, await box(view.getByRole("button", { name: "Sprawdź" }))), "magnifier over ✓").toBe(false);
  // Reading the instruction is no tap on the board: the zoom and the selected field stay.
  const speaker = view.getByRole("button", { name: SPEAKER });
  expect(overlaps(magnifier, await box(speaker)), "magnifier under the speaker").toBe(false);
  const scale = await zoomScale(page);
  await tap(speaker, testInfo);
  await expect(speaker).toHaveAttribute("aria-pressed", "true");
  expect(await zoomScale(page), "the zoom after the speaker").toBe(scale);
  await expect(whole).toBeVisible();
  await expect(view.locator(`[data-blank="${id}"]`)).toHaveAttribute("data-selected", "true");

  await tap(whole, testInfo);
  await expect.poll(() => zoomScale(page)).toBe(1);
  await expect(whole).toHaveCount(0);
  await expect(view.locator(`[data-blank="${id}"]`)).toHaveAttribute("data-selected", "true");
  return true;
}

for (const level of [2, 7]) {
  test(`the game view on Poziom ${level} fits the screen`, async ({ page }) => {
    await openGame(page, level);
    await expectFits(page);
  });
}

test("the game view on Poziom 7 fits a phone turned sideways", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 780, height: 360 });
  await openGame(page, 7);
  await expectFits(page);
});

test("Poziom 7: a tap on a small cell zooms, the magnifier goes back; a large cell does not zoom", async ({
  page,
}, testInfo) => {
  await openGame(page, 7);
  const zoomed = await expectZoomRule(page, testInfo);
  if (testInfo.project.name === "phone-360") {
    expect(zoomed, "the 360 px phone zooms Poziom 7").toBe(true);
  }
  if (testInfo.project.name === "tablet-768") {
    expect(zoomed, "the tablet does not zoom").toBe(false);
  }
});

test("Poziom 7 on a phone turned sideways zooms too", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 780, height: 360 });
  await openGame(page, 7);
  expect(await expectZoomRule(page, testInfo)).toBe(true);
});

test("a check zooms out to the whole board, so every wrong field is in sight", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "zoom happens on the 360 px phone");
  await openGame(page, 7);
  const view = game(page);
  const count = await view.locator("[data-blank]").count();
  // Every field gets 999: no answer on the card is above 100, so the check is wrong everywhere.
  for (let index = 0; index < count; index += 1) {
    await view.press("ArrowRight");
    for (const digit of "999") await view.press(digit);
  }
  await view.press("Enter");
  const id = await middleBlank(page);
  await tap(view.locator(`[data-blank="${id}"]`), testInfo);
  await expect.poll(() => zoomScale(page)).toBeGreaterThan(1);
  await tap(view.getByRole("button", { name: "Gotowe" }), testInfo);
  await tap(view.getByRole("button", { name: "Sprawdź" }), testInfo);
  await expect(view.locator("[data-blank][data-wrong]")).toHaveCount(count);
  await expect.poll(() => zoomScale(page)).toBe(1);
  await expect(view.getByRole("button", { name: "Cała plansza" })).toHaveCount(0);
});

test("a finger that pans the zoomed board selects no field", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "zoom happens on the 360 px phone");
  await openGame(page, 7);
  const view = game(page);
  const id = await middleBlank(page);
  await tap(view.locator(`[data-blank="${id}"]`), testInfo);
  await expect.poll(() => zoomScale(page)).toBeGreaterThan(1);
  const layer = view.locator("[data-board-zoom] > div");
  const before = await layer.evaluate((element) => element.style.transform);
  // A drag that starts on the selected field: the board moves, the field stays selected, no other field is picked.
  const board = await box(view.locator("[data-board-zoom]"));
  const start = { x: board.x + board.width / 2, y: board.y + board.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  // Toward the side the board can still move to: a shift of 0 means the board touches that edge.
  const [shiftX, shiftY] = (/translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(before) ?? ["", "0", "0"])
    .slice(1)
    .map(Number);
  await page.mouse.move(start.x + (shiftX < -1 ? 40 : -40), start.y + (shiftY < -1 ? 60 : -60), { steps: 6 });
  await page.mouse.up();
  await expect.poll(() => layer.evaluate((element) => element.style.transform)).not.toBe(before);
  await expect(view.locator("[data-selected]")).toHaveCount(1);
  await expect(view.locator(`[data-blank="${id}"]`)).toHaveAttribute("data-selected", "true");
});
