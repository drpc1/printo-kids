// Provenance: shadows-on-screen (S-65, phase 3; PRD US-48, Business Logic "Karty na ekranie")
// The game view of "Cienie" fits every screen without scrolling at every level (4, 5, 6 and 6 pairs): the tap fields
// (each half row: a picture or a shadow with its dot), ✓ and the back arrow stay inside the window and apart, and a tap
// field is at least 56 px. Runs on every CI project (desktop, phone-360, pixel-7, tablet-768) and, on phone-360, also
// with the phone turned sideways, where 6 pairs are the tightest case. The game rules are in shadows-on-screen.spec.ts.
// With a Polish voice (a stand-in, speech-mock.ts) the speaker stands beside the back arrow and, like it, stays inside
// the window and off the tap fields, the eraser and ✓ (gh683-glosnik-polecenia).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech, TOOL_SELECTOR } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD US-48: a tap field of at least 56 px. */
const MIN_TAP = 56;
const LEVELS = [
  { label: "Poziom 1", pairs: 4 },
  { label: "Poziom 2", pairs: 5 },
  { label: "Poziom 3", pairs: 6 },
  { label: "Poziom 4", pairs: 6 },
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
  return page.getByRole("dialog", { name: "Cienie na ekranie" });
}

async function openGame(page: Page, level: string): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/shadows");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page.getByRole("button", { name: new RegExp(`^${level}(?=\\s|$)`) }).click();
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Cienie" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

async function expectFits(page: Page, level: string, pairs: number): Promise<void> {
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const view = await page.locator("[data-shadows-play]").evaluate((element) => ({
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
  await expect(fields).toHaveCount(2 * pairs);
  const fieldBoxes = await Promise.all((await fields.all()).map(box));
  const check = await box(game(page).getByRole("button", { name: "Sprawdź" }));
  const exit = await box(game(page).getByRole("button", { name: "Wyjdź" }));

  const label = `${level} at ${width}×${height}`;
  for (const [name, part] of [["check", check] as const, ["exit", exit] as const]) {
    expect(inside(part, width, height), `${label}: ${name} inside the window`).toBe(true);
  }
  for (const [i, field] of fieldBoxes.entries()) {
    expect(inside(field, width, height), `${label}: tap field ${i} inside the window`).toBe(true);
    expect(field.width, `${label}: tap field ${i} width`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(field.height, `${label}: tap field ${i} height`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(overlaps(check, field), `${label}: ✓ over tap field ${i}`).toBe(false);
    expect(overlaps(exit, field), `${label}: arrow over tap field ${i}`).toBe(false);
  }
  const tools = await Promise.all((await game(page).locator(TOOL_SELECTOR).all()).map(box));
  expect(tools, `${label}: the eraser is the one tool`).toHaveLength(1);
  await expectSpeakerClear(game(page), label, [
    ["✓", check],
    ["the exit", exit],
    ["the eraser", tools[0]],
    ...fieldBoxes.map((field, i) => [`tap field ${i}`, field] as const),
  ]);
}

for (const { label, pairs } of LEVELS) {
  test(`the game view fits the screen at ${label}`, async ({ page }) => {
    await openGame(page, label);
    await expectFits(page, label, pairs);
  });

  test(`the game view fits a phone turned sideways at ${label}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
    await page.setViewportSize({ width: 780, height: 360 });
    await openGame(page, label);
    await expectFits(page, label, pairs);
  });
}
