// Provenance: clock-connect-on-screen (S-67, phase 2; PRD US-49, Business Logic "Karty na ekranie")
// The game view of "Zegar" (Połącz) fits every screen without scrolling at every level, with and without "24 h": the tap
// fields (each half row: a dial or a digital clock with its dot), ✓ and the back arrow stay inside the window and apart,
// and a tap field is at least 56 px. Runs on every CI project (desktop, phone-360, pixel-7, tablet-768) and, on
// phone-360, also with the phone turned sideways. The game rules are in clock-on-screen.spec.ts. With a Polish voice (a
// stand-in, speech-mock.ts) the speaker stands beside the back arrow and, like it, stays inside the window and off the
// tap fields, the eraser and ✓ (gh683-glosnik-polecenia).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech, TOOL_SELECTOR } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD US-49: a tap field of at least 56 px. */
const MIN_TAP = 56;
const LEVELS = ["Poziom 1", "Poziom 2", "Poziom 3", "Poziom 4", "Poziom 5"] as const;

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
  return page.getByRole("dialog", { name: "Zegar na ekranie" });
}

async function choose(page: Page, bar: string, option: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${option}` })).toBeVisible();
}

async function openGame(page: Page, level: string, h24: boolean): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/clock");
  await choose(page, "Tryb", "Połącz");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page.getByRole("button", { name: new RegExp(`^${level}(?=\\s|$)`) }).click();
  if (h24) {
    await page.getByRole("switch", { name: "24 h" }).click();
  }
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Zegar" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

async function expectFits(page: Page, label: string): Promise<void> {
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const view = await page.locator("[data-clock-play]").evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(view.scrollHeight, "no vertical scroll in the view").toBeLessThanOrEqual(view.clientHeight);
  expect(view.scrollWidth, "no sideways scroll in the view").toBeLessThanOrEqual(view.clientWidth);
  expect(view.clientHeight).toBeLessThanOrEqual(height);
  expect(view.clientWidth).toBeLessThanOrEqual(width);

  const fields = game(page).locator("[data-dot]");
  await expect(fields).toHaveCount(10);
  const fieldBoxes = await Promise.all((await fields.all()).map(box));
  const check = await box(game(page).getByRole("button", { name: "Sprawdź" }));
  const exit = await box(game(page).getByRole("button", { name: "Wyjdź" }));

  const where = `${label} at ${width}×${height}`;
  for (const [name, part] of [["check", check] as const, ["exit", exit] as const]) {
    expect(inside(part, width, height), `${where}: ${name} inside the window`).toBe(true);
  }
  for (const [i, field] of fieldBoxes.entries()) {
    expect(inside(field, width, height), `${where}: tap field ${i} inside the window`).toBe(true);
    expect(field.width, `${where}: tap field ${i} width`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(field.height, `${where}: tap field ${i} height`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(overlaps(check, field), `${where}: ✓ over tap field ${i}`).toBe(false);
    expect(overlaps(exit, field), `${where}: arrow over tap field ${i}`).toBe(false);
  }
  const tools = await Promise.all((await game(page).locator(TOOL_SELECTOR).all()).map(box));
  expect(tools, `${where}: the eraser is the one tool`).toHaveLength(1);
  await expectSpeakerClear(game(page), where, [
    ["✓", check],
    ["the exit", exit],
    ["the eraser", tools[0]],
    ...fieldBoxes.map((field, i) => [`tap field ${i}`, field] as const),
  ]);
}

for (const level of LEVELS) {
  for (const h24 of [false, true]) {
    const label = `${level}${h24 ? " with 24 h" : ""}`;
    test(`the game view fits the screen at ${label}`, async ({ page }) => {
      await openGame(page, level, h24);
      await expectFits(page, label);
    });
  }

  test(`the game view fits a phone turned sideways at ${level}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
    await page.setViewportSize({ width: 780, height: 360 });
    await openGame(page, level, true);
    await expectFits(page, `${level} sideways`);
  });
}
