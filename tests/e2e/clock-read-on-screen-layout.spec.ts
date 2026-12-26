// Provenance: clock-read-on-screen (S-78, phase 2; PRD US-53, Business Logic "Karty na ekranie")
// The game view of "Zegar" (Odczytaj) fits every screen without scrolling, with and without "24 h": the large dial, the
// part of the day, the fields, the small dials, every key, ✓ and the back arrow stay inside the window and apart, so the
// keypad never covers the dial. Tap sizes as in the PRD, and a dial large enough to read single minutes on a phone. Runs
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

/** PRD US-53: a key and a small dial of at least 52 px, any other tap field of at least 56 px. */
const MIN_SMALL_TAP = 52;
const MIN_TAP = 56;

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

async function expectFits(page: Page, minDial: number, h24: boolean): Promise<void> {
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
  await add("small dial", game(page).locator("[data-dial-thumb]"), 6, MIN_SMALL_TAP);
  await add("dial", game(page).locator("svg[data-dial]"), 1, minDial);
  await add("part of the day", game(page).locator("[data-part-of-day]"), h24 ? 1 : 0, 0);
  await add("field", game(page).locator("[data-field]"), 2, MIN_TAP);
  await add("key", game(page).locator("[data-digit-keypad] button"), 12, MIN_SMALL_TAP);
  await add("✓", game(page).getByRole("button", { name: "Sprawdź" }), 1, MIN_TAP);
  await add("exit", game(page).getByRole("button", { name: "Wyjdź" }), 1, 0);

  // Hundreds of pairs: one list of faults, since a separate `expect` for each takes seconds on a busy computer.
  const faults: string[] = [];
  for (const [index, [name, part]] of parts.entries()) {
    if (part.x < -0.5 || part.y < -0.5 || part.x + part.width > width + 0.5 || part.y + part.height > height + 0.5) {
      faults.push(`${name} outside the window: ${JSON.stringify(part)}`);
    }
    for (const [other, otherPart] of parts.slice(index + 1)) {
      if (overlaps(part, otherPart)) {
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
  { name: "sideways", width: 780, height: 360, dial: 220 },
  { name: "sideways under the browser's bars", width: 740, height: 310, dial: 170 },
  { name: "short", width: 360, height: 640, dial: 170 },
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
      for (const { width, height, dial } of TURNED) {
        await page.setViewportSize({ width, height });
        // The board follows the controls column after the resize.
        await expect(async () => {
          await expectFits(page, dial, h24);
        }).toPass({ timeout: 5000 });
      }
    });
  }
}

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
  }).toPass({ timeout: 5000 });
});

test("the part of the day fits the board in every language", async ({ page }) => {
  await openGame(page, "Poziom 5", true);
  const keys = [...new Set(CLOCK_HOURS_24.map(partOfDayKey))];
  const words = LANGUAGES.flatMap(({ id }) => keys.map((key) => t(id, key)));
  const room = await box(game(page).locator("[data-card-key]"));
  for (const word of words) {
    await game(page)
      .locator("[data-part-of-day]")
      .evaluate((element, text) => {
        element.textContent = text;
      }, word);
    const found = await box(game(page).locator("[data-part-of-day]"));
    expect(found.x, word).toBeGreaterThanOrEqual(room.x);
    expect(found.x + found.width, word).toBeLessThanOrEqual(room.x + room.width);
  }
});
