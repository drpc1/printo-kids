// Provenance: compare-on-screen (S-61, phase 3; PRD US-44, Business Logic "Karty na ekranie")
// The game view of "Kto ma więcej" fits every screen without scrolling: the five rows, the three sign buttons, ✓ and
// the back arrow stay inside the window and apart, a sign field and a sign button are at least 56 px. Runs on every CI
// project (desktop, phone-360, pixel-7, tablet-768) and, on phone-360, also with the phone turned sideways. The game
// rules themselves are in money-on-screen.spec.ts. With a Polish voice (a stand-in, speech-mock.ts) the speaker stands
// beside the back arrow and, like it, stays inside the window and off the rows, the sign buttons and ✓
// (gh683-glosnik-polecenia).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech, TOOL_SELECTOR } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD US-44: a tap target of at least 56 px for the sign field and the sign buttons. */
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

async function openGame(page: Page): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/money");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Kto ma więcej" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(page.getByRole("dialog", { name: "Kto ma więcej na ekranie" })).toBeVisible();
}

async function expectFits(page: Page): Promise<void> {
  const game = page.getByRole("dialog", { name: "Kto ma więcej na ekranie" });
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const view = await page.locator("[data-money-play]").evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(view.scrollHeight, "no vertical scroll in the view").toBeLessThanOrEqual(view.clientHeight);
  expect(view.scrollWidth, "no sideways scroll in the view").toBeLessThanOrEqual(view.clientWidth);
  expect(view.clientHeight).toBeLessThanOrEqual(height);
  expect(view.clientWidth).toBeLessThanOrEqual(width);

  const fields = game.locator("[data-sign-field]");
  await expect(fields).toHaveCount(5);
  const fieldBoxes = await Promise.all((await fields.all()).map(box));
  const rows = game.locator("[data-row]");
  const rowBoxes = await Promise.all((await rows.all()).map(box));
  const tools = game.locator(TOOL_SELECTOR);
  const toolBoxes = await Promise.all((await tools.all()).map(box));
  expect(toolBoxes).toHaveLength(4);
  const check = await box(game.getByRole("button", { name: "Sprawdź" }));
  const exit = await box(game.getByRole("button", { name: "Wyjdź" }));

  const label = `at ${width}×${height}`;
  const parts: (readonly [string, Box])[] = [
    ["check", check],
    ["exit", exit],
    ...rowBoxes.map((r, i) => [`row ${i}`, r] as const),
    ...toolBoxes.map((t, i) => [`tool ${i}`, t] as const),
  ];
  for (const [name, part] of parts) {
    expect(inside(part, width, height), `${label}: ${name} inside the window`).toBe(true);
  }
  await expectSpeakerClear(game, label, parts);
  for (const [i, field] of fieldBoxes.entries()) {
    expect(field.width, `${label}: sign field ${i} width`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(field.height, `${label}: sign field ${i} height`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
  }
  for (const [i, tool] of toolBoxes.entries()) {
    expect(tool.width, `${label}: tool ${i} width`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(tool.height, `${label}: tool ${i} height`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(overlaps(tool, check), `${label}: tool ${i} over ✓`).toBe(false);
    expect(overlaps(tool, exit), `${label}: tool ${i} under the arrow`).toBe(false);
    for (const [r, row] of rowBoxes.entries()) {
      expect(overlaps(tool, row), `${label}: tool ${i} over row ${r}`).toBe(false);
    }
  }
  for (const [r, row] of rowBoxes.entries()) {
    expect(overlaps(check, row), `${label}: ✓ over row ${r}`).toBe(false);
    expect(overlaps(exit, row), `${label}: arrow over row ${r}`).toBe(false);
  }
}

test("the game view fits the screen", async ({ page }) => {
  await openGame(page);
  await expectFits(page);
});

test("the game view fits a phone turned sideways", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 780, height: 360 });
  await openGame(page);
  await expectFits(page);
});
