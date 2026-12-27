// Provenance: clock-read-on-screen (S-78, phase 2; PRD US-53, Business Logic "Karty na ekranie")
// The game view of "Zegar" (Odczytaj) fits every screen without scrolling, with and without "24 h": the large dial, the
// part of the day, the fields, the small dials, every key, ✓ and the back arrow stay inside the window and apart, so the
// keypad never covers the dial. The arrows keep clear of the dial, upright well away from it (trial 2026-12-26); on a
// computer everything stands in one compact block in the middle. Tap sizes as in the PRD, and a dial large enough to read single minutes on a phone. Runs
// on every CI project and, on phone-360, also sideways (with and without the browser's bars) and on a short phone. The
// game rules are in clock-read-on-screen.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { LANGUAGES } from "../../src/i18n/languages.ts";
import { t } from "../../src/i18n/t.ts";
import { partOfDayKey } from "../../src/lib/clock/card.ts";
import { CLOCK_HOURS_24 } from "../../src/lib/clock/levels.ts";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** PRD US-53: a key and a small dial of at least 52 px (48 on the smallest phones sideways), a field and ✓ of 56 px. */
const MIN_SMALL_TAP = 52;
const MIN_TINY_TAP = 48;
const MIN_TAP = 56;
const MIN_ARROW = 44;
/** The dial's circle in its `viewBox`, which leaves room for the rim (`ClockReadPlayBoard`). */
const DIAL_CIRCLE = 30 / 31.5;
/** The least room between an arrow and the dial's circle: upright the arrows stand at the edges of the screen. */
const ARROW_GAP = { upright: 20, wide: 5 } as const;

async function box(locator: Locator): Promise<Box> {
  const found = await locator.boundingBox();
  if (found === null) {
    throw new Error("element has no box");
  }
  return found;
}

/** Whether two boxes share more than a rounding error. */
function overlaps(a: Box, b: Box): boolean {
  const slack = 0.5;
  return (
    a.x + slack < b.x + b.width &&
    b.x + slack < a.x + a.width &&
    a.y + slack < b.y + b.height &&
    b.y + slack < a.y + a.height
  );
}

function game(page: Page): Locator {
  return page.locator("[data-clock-read-play]");
}

async function openGame(page: Page, level: string, h24: boolean): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/clock");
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

async function expectFits(page: Page, minDial: number, h24: boolean, minSmallTap = MIN_SMALL_TAP): Promise<void> {
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const where = `${width}×${height}`;
  const view = await game(page).evaluate((element) => ({
    down: element.scrollHeight - element.clientHeight,
    aside: element.scrollWidth - element.clientWidth,
  }));
  expect(view, `${where}: no scroll in the view`).toEqual({ down: 0, aside: 0 });

  const parts: [string, Box][] = [];
  const add = async (name: string, locator: Locator, count: number, min: number): Promise<void> => {
    // One question to the page for all of them: a busy computer answers each one slowly.
    const boxes = await locator.evaluateAll((elements) =>
      elements.map((element) => {
        const { x, y, width: w, height: h } = element.getBoundingClientRect();
        return { x, y, width: w, height: h };
      }),
    );
    expect(boxes, `${where}: ${name}`).toHaveLength(count);
    for (const [index, found] of boxes.entries()) {
      expect(Math.min(found.width, found.height), `${where}: size of ${name} ${index}`).toBeGreaterThanOrEqual(
        min - 0.5,
      );
      parts.push([`${name} ${index}`, found]);
    }
  };
  await add("small dial", game(page).locator("[data-dial-thumb]"), 6, minSmallTap);
  await add("dial", game(page).locator("svg[data-dial]"), 1, minDial);
  await add("part of the day", game(page).locator("[data-speak-word]"), h24 ? 1 : 0, 36);
  await add("arrow", game(page).locator("[data-turn]"), 2, MIN_ARROW);
  await add("field", game(page).locator("[data-field]"), 2, MIN_TAP);
  await add("key", game(page).locator("[data-digit-keypad] button"), 12, minSmallTap);
  await add("✓", game(page).getByRole("button", { name: "Sprawdź" }), 1, MIN_TAP);
  await add("exit", game(page).getByRole("button", { name: "Wyjdź" }), 1, 0);

  // Sideways the keypad and ✓ lie over the board's cell: a tap in the middle of a button has to reach that button.
  const covered = await game(page)
    .locator("button")
    .evaluateAll((buttons) =>
      buttons
        .filter((button) => {
          const { x, y, width: w, height: h } = button.getBoundingClientRect();
          return !button.contains(document.elementFromPoint(x + w / 2, y + h / 2));
        })
        .map((button) => button.getAttribute("aria-label")),
    );
  expect(covered, `${where}: buttons under something else`).toEqual([]);

  // Hundreds of pairs: one list of faults, since a separate `expect` for each takes seconds on a busy computer.
  const faults: string[] = [];
  const dial = parts.find(([name]) => name === "dial 0")?.[1];
  const centre = ({ x, y, width: w, height: h }: Box): [number, number] => [x + w / 2, y + h / 2];
  for (const [index, [name, part]] of parts.entries()) {
    if (part.x < -0.5 || part.y < -0.5 || part.x + part.width > width + 0.5 || part.y + part.height > height + 0.5) {
      faults.push(`${name} outside the window: ${JSON.stringify(part)}`);
    }
    for (const [other, otherPart] of parts.slice(index + 1)) {
      if (name === "dial 0" && other.startsWith("arrow") && dial !== undefined) {
        // The arrows use the free corners of the dial's square, so the circles are compared.
        const [x, y] = centre(dial);
        const [arrowX, arrowY] = centre(otherPart);
        const gap = Math.hypot(arrowX - x, arrowY - y) - (dial.width / 2) * DIAL_CIRCLE - otherPart.width / 2;
        if (gap < ARROW_GAP[width > height ? "wide" : "upright"]) {
          faults.push(`${other} ${gap.toFixed(1)} px from the dial`);
        }
      } else if (overlaps(part, otherPart)) {
        faults.push(`${name} over ${other}`);
      }
    }
  }
  expect(faults, where).toEqual([]);
  await expectSpeakerClear(game(page), where, parts);
}

/** After ✓ the shared shell puts "Nowa karta" in its place: it has to stay on the screen too. */
async function solve(page: Page): Promise<void> {
  const times = await game(page)
    .locator("[data-dial-thumb]")
    .evaluateAll((dials) => dials.map((dial) => dial.getAttribute("data-answer") ?? ""));
  for (const time of times) {
    const [hours, minutes] = time.split(":");
    await page.keyboard.type(hours);
    await page.keyboard.press("Enter");
    await page.keyboard.type(minutes);
    await page.keyboard.press("Enter");
  }
  await page.keyboard.press("Enter");
}

/** The least dial on the phones of the plan; on the other screens the phone's upright value holds. */
const UPRIGHT_DIAL = 300;
const TURNED = [
  { name: "sideways", width: 780, height: 360, dial: 340, tap: MIN_SMALL_TAP },
  { name: "sideways under the browser's bars", width: 740, height: 310, dial: 290, tap: MIN_SMALL_TAP },
  { name: "a small phone sideways", width: 667, height: 331, dial: 255, tap: MIN_TINY_TAP },
  { name: "the smallest phone sideways", width: 568, height: 320, dial: 160, tap: MIN_TINY_TAP },
  { name: "short", width: 360, height: 640, dial: 160, tap: MIN_SMALL_TAP },
] as const;

for (const level of ["Poziom 1", "Poziom 5"]) {
  for (const h24 of [false, true]) {
    const label = `${level}${h24 ? " with 24 h" : ""}`;
    test(`the game view fits the screen at ${label}`, async ({ page }) => {
      await openGame(page, level, h24);
      await expectFits(page, UPRIGHT_DIAL, h24);
    });

    test(`the game view fits a phone turned sideways and a short one at ${label}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "phone-360", "these sizes are checked on the 360 px phone");
      await openGame(page, level, h24);
      for (const { width, height, dial, tap } of TURNED) {
        await page.setViewportSize({ width, height });
        await expectFits(page, dial, h24, tap);
      }
    });
  }
}

test("on a computer the view is one compact block in the middle of the screen", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "computer sizes are checked once");
  await openGame(page, "Poziom 5", true);
  for (const { width, height, dial } of [
    { width: 1920, height: 887, dial: 550 },
    { width: 1366, height: 650, dial: 550 },
    { width: 1024, height: 768, dial: 440 },
  ]) {
    await page.setViewportSize({ width, height });
    await expectFits(page, dial, true);
    const where = `${width}×${height}`;
    const exit = await box(game(page).getByRole("button", { name: "Wyjdź" }));
    const face = await box(game(page).locator("svg[data-dial]"));
    const keypad = await box(game(page).locator("[data-digit-keypad]"));
    expect(face.x - (exit.x + exit.width), `${where}: the exit arrow is right by the dial`).toBeLessThanOrEqual(40);
    expect(keypad.x - (face.x + face.width), `${where}: the panel is right by the dial`).toBeLessThanOrEqual(40);
    const right = width - (keypad.x + keypad.width);
    expect(Math.abs(exit.x - right), `${where}: the block is in the middle`).toBeLessThanOrEqual(2);
  }
});

test("Nowa karta stays on the screen of a phone turned sideways", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 740, height: 310 });
  await openGame(page, "Poziom 5", true);
  await solve(page);
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();
  await expect(async () => {
    const found = await box(next);
    expect(found.y + found.height).toBeLessThanOrEqual(310);
    expect((await box(game(page).locator("[data-digit-keypad]"))).y).toBeGreaterThanOrEqual(0);
    // The character cheers on the dial and leaves the fields on view.
    const praise = await box(game(page).locator("[data-praise]"));
    expect(overlaps(praise, await box(game(page).locator("[data-answer-fields]")))).toBe(false);
    expect(overlaps(praise, await box(game(page).locator("svg[data-dial]")))).toBe(true);
  }).toPass({ timeout: 5000 });
});

test("the part of the day fits the board in every language", async ({ page }) => {
  await openGame(page, "Poziom 5", true);
  const keys = [...new Set(CLOCK_HOURS_24.map(partOfDayKey))];
  const words = LANGUAGES.flatMap(({ id }) => keys.map((key) => t(id, key)));
  const room = await box(game(page).locator("[data-card-key]"));
  const button = game(page).locator("[data-speak-word]");
  for (const word of words) {
    await game(page)
      .locator("[data-part-of-day]")
      .evaluate((element, text) => {
        element.textContent = text;
      }, word);
    const found = await box(button);
    expect(found.x, word).toBeGreaterThanOrEqual(room.x);
    expect(found.x + found.width, word).toBeLessThanOrEqual(room.x + room.width);
  }
});
