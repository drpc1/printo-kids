// Provenance: odd-one-out-on-screen (S-62, phase 3; PRD US-45, Business Logic "Karty na ekranie")
// The game view of "Który nie pasuje" fits every screen without scrolling at every level (4×5, 5×5 and 6×6 pictures):
// the rows, ✓ and the back arrow stay inside the window and apart, and a picture field is at least 56 px. Runs on every
// CI project (desktop, phone-360, pixel-7, tablet-768) and, on phone-360, also with the phone turned sideways. The
// game rules themselves are in odd-one-out-on-screen.spec.ts. With a Polish voice (a stand-in, speech-mock.ts) the
// speaker stands beside the back arrow and, like it, stays inside the window and off the rows and ✓
// (gh683-glosnik-polecenia).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD US-45: a tap target of at least 56 px for a picture. */
const MIN_TAP = 56;
const LEVELS = ["łatwy", "średni", "trudny"] as const;
/** Rows of a card on each level (`rowCount` in src/lib/odd-one-out/levels.ts). */
const ROWS: Record<(typeof LEVELS)[number], number> = { łatwy: 5, średni: 5, trudny: 6 };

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

async function openGame(page: Page, level: string): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/odd-one-out");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page.getByRole("button", { name: new RegExp(`^${level}(?=\\s|$)`) }).click();
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Który nie pasuje" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(page.getByRole("dialog", { name: "Który nie pasuje na ekranie" })).toBeVisible();
}

async function expectFits(page: Page, level: (typeof LEVELS)[number]): Promise<void> {
  const game = page.getByRole("dialog", { name: "Który nie pasuje na ekranie" });
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const view = await page.locator("[data-odd-one-out-play]").evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(view.scrollHeight, "no vertical scroll in the view").toBeLessThanOrEqual(view.clientHeight);
  expect(view.scrollWidth, "no sideways scroll in the view").toBeLessThanOrEqual(view.clientWidth);
  expect(view.clientHeight).toBeLessThanOrEqual(height);
  expect(view.clientWidth).toBeLessThanOrEqual(width);

  const fields = game.locator("[data-picture-field]");
  const fieldBoxes = await Promise.all((await fields.all()).map(box));
  expect(fieldBoxes.length).toBeGreaterThanOrEqual(20);
  const rowBoxes = await Promise.all((await game.locator("[data-row]").all()).map(box));
  expect(rowBoxes, `${level}: rows on the board`).toHaveLength(ROWS[level]);
  const check = await box(game.getByRole("button", { name: "Sprawdź" }));
  const exit = await box(game.getByRole("button", { name: "Wyjdź" }));

  const label = `${level} at ${width}×${height}`;
  const parts: (readonly [string, Box])[] = [
    ["check", check],
    ["exit", exit],
    ...rowBoxes.map((r, i) => [`row ${i}`, r] as const),
  ];
  for (const [name, part] of parts) {
    expect(inside(part, width, height), `${label}: ${name} inside the window`).toBe(true);
  }
  await expectSpeakerClear(game, label, parts);
  for (const [i, field] of fieldBoxes.entries()) {
    expect(field.width, `${label}: picture field ${i} width`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(field.height, `${label}: picture field ${i} height`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
  }
  for (const [r, row] of rowBoxes.entries()) {
    expect(overlaps(check, row), `${label}: ✓ over row ${r}`).toBe(false);
    expect(overlaps(exit, row), `${label}: arrow over row ${r}`).toBe(false);
  }
}

for (const level of LEVELS) {
  test(`the game view fits the screen at level ${level}`, async ({ page }) => {
    await openGame(page, level);
    await expectFits(page, level);
  });

  test(`the game view fits a phone turned sideways at level ${level}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
    await page.setViewportSize({ width: 780, height: 360 });
    await openGame(page, level);
    await expectFits(page, level);
  });
}
