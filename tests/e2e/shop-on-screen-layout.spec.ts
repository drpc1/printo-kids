// Provenance: shop-on-screen (S-84, phase 1; PRD US-62, Business Logic "Karty na ekranie")
// The game view of "Sklepik" fits every screen without scrolling at every level: the tap fields (each half row: a good
// or a pile with its dot), ✓, the eraser and the back arrow stay inside the window and apart, a tap field is at least
// 56 px, and every price stays inside its tag. On an upright screen the tag
// stands under the good, on a wide one (`play-wide`) beside it, and turning the phone keeps the lines. Runs on every CI project (desktop, phone-360, pixel-7, tablet-768) and,
// on phone-360, also on 360 × 640 and with the phone turned sideways (640 × 360 and 780 × 360). The flow is shop-on-screen.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { PLAY_WIDE } from "../../src/hooks/usePlayWide";
import { expectSpeakerClear, LOCAL_BRITISH, LOCAL_POLISH, mockSpeech, TOOL_SELECTOR } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD US-62: a tap field of at least 56 px. */
const MIN_TAP = 56;
const LEVELS = ["Poziom 1", "Poziom 2", "Poziom 3", "Poziom 4"] as const;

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
  return page.getByRole("dialog", { name: "Sklepik na ekranie" });
}

async function openGame(page: Page, level: string): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/shop");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page.getByRole("button", { name: new RegExp(`^${level}(?=\\s|$)`) }).click();
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Sklepik" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

/** The prices that reach out of their tags. */
function pricesOutside(view: Locator): Promise<string[]> {
  return view.locator("[data-price]").evaluateAll((prices) =>
    prices.flatMap((price) => {
      const tag = price.previousElementSibling?.getBoundingClientRect();
      const text = price.getBoundingClientRect();
      // The text box is taller than the digits, so only its sides are held to the tag.
      const fits = tag !== undefined && text.left >= tag.left && text.right <= tag.right;
      return fits ? [] : [price.textContent];
    }),
  );
}

/** Where the tag of every good stands: under its drawing or beside it. */
function tagPlaces(view: Locator): Promise<string[]> {
  return view.locator("[data-tag]").evaluateAll((tags) =>
    tags.map((tag) => {
      const picture = tag.previousElementSibling?.getBoundingClientRect();
      const box = tag.getBoundingClientRect();
      if (picture === undefined) return "no drawing";
      // The stroke of the tag reaches past its box by about a pixel.
      if (box.top >= picture.bottom - 2) return "under";
      return box.left >= picture.right - 2 ? "beside" : "over";
    }),
  );
}

async function expectTagPlaces(page: Page, label: string): Promise<void> {
  const wide = await page.evaluate((query) => window.matchMedia(query).matches, PLAY_WIDE);
  await expect
    .poll(async () => [...new Set(await tagPlaces(game(page)))], { message: label })
    .toEqual([wide ? "beside" : "under"]);
}

/** Both ends of every line stand on the dots of its good and its pile. */
async function expectLinesOnDots(page: Page, label: string): Promise<void> {
  const misses = await game(page)
    .locator("[data-line]")
    .evaluateAll((lines) =>
      lines.flatMap((line) => {
        const good = line.getAttribute("data-line") ?? "";
        const svg = line.closest("svg");
        const pile = svg?.querySelector(`[data-dot="good-${good}"]`)?.getAttribute("data-link") ?? "";
        const from = svg?.querySelector(`[data-dot-mark="good-${good}"]`);
        const to = svg?.querySelector(`[data-dot-mark="pile-${pile}"]`);
        const same = (end: string, dot: Element | null | undefined) =>
          ["x", "y"].every((axis) => dot?.getAttribute(`c${axis}`) === line.getAttribute(`${axis}${end}`));
        return same("1", from) && same("2", to) ? [] : [good];
      }),
    );
  expect(misses, `${label}: lines off their dots`).toEqual([]);
}

async function expectFits(page: Page, label: string): Promise<void> {
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const view = await page.locator("[data-shop-play]").evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(view.scrollHeight, "no vertical scroll in the view").toBeLessThanOrEqual(view.clientHeight);
  expect(view.scrollWidth, "no sideways scroll in the view").toBeLessThanOrEqual(view.clientWidth);
  expect(view.clientHeight).toBeLessThanOrEqual(height);
  expect(view.clientWidth).toBeLessThanOrEqual(width);

  const where = `${label} at ${width}×${height}`;
  await expectTagPlaces(page, where);
  const fields = game(page).locator("[data-dot]");
  const pairs = await game(page).locator('[data-dot^="good-"]').count();
  await expect(fields).toHaveCount(2 * pairs);
  const fieldBoxes = await Promise.all((await fields.all()).map(box));
  const check = await box(game(page).getByRole("button", { name: "Sprawdź" }));
  const exit = await box(game(page).getByRole("button", { name: "Wyjdź" }));

  for (const [name, part] of [["check", check] as const, ["exit", exit] as const]) {
    expect(inside(part, width, height), `${where}: ${name} inside the window`).toBe(true);
  }
  for (const [i, field] of fieldBoxes.entries()) {
    expect(inside(field, width, height), `${where}: tap field ${i} inside the window`).toBe(true);
    expect(field.width, `${where}: tap field ${i} width`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(field.height, `${where}: tap field ${i} height`).toBeGreaterThanOrEqual(MIN_TAP - 0.5);
    expect(overlaps(check, field), `${where}: ✓ over tap field ${i}`).toBe(false);
    expect(overlaps(exit, field), `${where}: arrow over tap field ${i}`).toBe(false);
    for (const [j, other] of fieldBoxes.entries()) {
      // Fields of one column touch; half a pixel of rounding is no overlap.
      const inner = { x: other.x + 0.5, y: other.y + 0.5, width: other.width - 1, height: other.height - 1 };
      if (j > i) expect(overlaps(field, inner), `${where}: tap fields ${i} and ${j}`).toBe(false);
    }
  }
  expect(await pricesOutside(game(page)), `${where}: prices outside their tags`).toEqual([]);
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
  test(`the game view fits the screen at ${level}`, async ({ page }) => {
    await openGame(page, level);
    await expectFits(page, level);
  });

  for (const [name, viewport] of [
    ["upright", { width: 360, height: 640 }],
    ["sideways", { width: 640, height: 360 }],
    ["sideways, long", { width: 780, height: 360 }],
  ] as const) {
    test(`the game view fits a small phone held ${name} at ${level}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "phone-360", "checked once, on the 360 px phone");
      await page.setViewportSize(viewport);
      await openGame(page, level);
      await expectFits(page, `${level} ${name}`);
    });
  }
}

for (const level of LEVELS) {
  test(`✓ has room beside the board on a 4:3 tablet held sideways at ${level}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "tablet-768", "checked once, on the tablet");
    await page.setViewportSize({ width: 1024, height: 768 });
    await openGame(page, level);
    await expectFits(page, `${level} on a tablet`);
    const piles = await Promise.all((await game(page).locator('[data-dot^="pile-"]').all()).map(box));
    const pilesEnd = Math.max(...piles.map((pile) => pile.x + pile.width));
    for (const name of ["Sprawdź", "Gumka"]) {
      const button = await box(game(page).getByRole("button", { name }));
      expect(button.x - pilesEnd, `${name}: room on the side of the piles`).toBeGreaterThanOrEqual(8);
      expect(1024 - button.x - button.width, `${name}: room on the side of the edge`).toBeGreaterThanOrEqual(6);
    }
  });
}

test("turning the phone keeps the lines and moves the tags", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "checked once, on the 360 px phone");
  await page.setViewportSize({ width: 360, height: 640 });
  await openGame(page, "Poziom 3");
  await game(page).locator('[data-dot="good-0"]').click();
  await game(page).locator('[data-dot="pile-2"]').click();
  await expectTagPlaces(page, "upright");
  await expectLinesOnDots(page, "upright");

  await page.setViewportSize({ width: 640, height: 360 });
  await expectTagPlaces(page, "sideways");
  await expect(game(page).locator('[data-dot="good-0"]')).toHaveAttribute("data-link", "2");
  await expect(game(page).locator("[data-line]")).toHaveCount(1);
  await expectLinesOnDots(page, "sideways");

  // The eraser takes the line off with a tap a finger's width beside its middle, in the turned layout too.
  await game(page).getByRole("button", { name: "Gumka" }).click();
  const line = await box(game(page).locator('[data-line="0"]'));
  await page.mouse.click(line.x + line.width / 2 + 12, line.y + line.height / 2);
  await expect(game(page).locator("[data-line]")).toHaveCount(0);
});

test("dollar prices stay inside their tags in English", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "the smallest screen");
  await mockSpeech(page, [LOCAL_BRITISH]);
  await page.goto("/en/shop");
  await page.getByRole("button", { name: /^Currency:/ }).click();
  await page.getByRole("button", { name: /^dollars(?=\s|$)/i }).click();
  await page.getByRole("button", { name: /^Level:/ }).click();
  await page.getByRole("button", { name: /^Level 4(?=\s|$)/ }).click();
  await page.getByRole("button", { name: "Generate", exact: true }).click();
  await page.getByRole("button", { name: "Solve on screen", exact: true }).click();
  const view = page.getByRole("dialog", { name: "Little Shop on screen", exact: true });
  await expect(view.locator("[data-price]").first()).toHaveText(/^\$\d+$/);
  expect(await pricesOutside(view)).toEqual([]);
});
