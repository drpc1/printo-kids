// Provenance: count-on-screen (S-80, phase 2; PRD US-56, Business Logic "Karty na ekranie")
// The game view of "Policz" fits every screen without scrolling, at every "Odpowiedź" and on the mixed levels: the
// pictures, the strip, the answer, every key, ✓ and the back arrow stay inside the window and apart, and what the child
// answers with is at least 52 px. The pictures may be smaller (marking them is only a help), but each stays inside the
// field. Turning the phone keeps the dots, whole and apart. Runs on every CI project and, on phone-360, also on a short
// phone and sideways. The game itself is in count-on-screen.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectSpeakerClear, LOCAL_POLISH, mockSpeech } from "./speech-mock";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MIN_TAP = 52;
const MIN_ARROW = 44;

const VARIANTS = [
  { level: "poziom1", answerMode: "kropki" },
  { level: "poziom2", answerMode: "kropki" },
  { level: "poziom1", answerMode: "zakresl" },
  { level: "poziom2", answerMode: "wpisz" },
  { level: "poziom3", answerMode: "wpisz" },
  { level: "poziom4", answerMode: "wpisz" },
] as const;

const TURNED = [
  { width: 360, height: 640 },
  { width: 740, height: 360 },
  { width: 740, height: 310 },
] as const;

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
  return page.locator("[data-count-play]");
}

async function openGame(page: Page, settings: (typeof VARIANTS)[number]): Promise<void> {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.addInitScript((policz) => {
    localStorage.setItem("printo-kids:last-used", JSON.stringify({ character: "none", cards: { policz } }));
  }, settings);
  await page.goto("/count");
  await page.getByRole("button", { name: "Generuj" }).click();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

async function expectFits(page: Page, { level, answerMode }: (typeof VARIANTS)[number]): Promise<void> {
  const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const where = `${width}×${height}`;
  const view = await game(page).evaluate((element) => ({
    down: element.scrollHeight - element.clientHeight,
    aside: element.scrollWidth - element.clientWidth,
  }));
  expect(view, `${where}: no scroll in the view`).toEqual({ down: 0, aside: 0 });

  const parts: [string, Box][] = [];
  const add = async (name: string, locator: Locator, count: number, min: number): Promise<void> => {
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
  const mixed = level === "poziom3" || level === "poziom4";
  const typed = answerMode === "wpisz";
  await add("group", game(page).locator("[data-group]"), level === "poziom4" ? 3 : 4, MIN_TAP);
  await add("picture field", game(page).locator("[data-picture-field]"), 1, 140);
  await add("arrow", game(page).locator("[data-turn]"), mixed ? 0 : 2, MIN_ARROW);
  await add("dots field", game(page).locator("[data-dots-field]"), answerMode === "kropki" ? 1 : 0, 130);
  await add("number", game(page).locator("[data-choice]"), answerMode === "zakresl" ? 3 : 0, MIN_TAP);
  await add("number field", game(page).locator("[data-number-field]"), typed && !mixed ? 1 : 0, MIN_TAP);
  await add("key", game(page).locator("[data-digit-keypad] button"), typed ? 12 : 0, MIN_TAP);
  await add("✓", game(page).getByRole("button", { name: "Sprawdź" }), 1, MIN_TAP);
  await add("exit", game(page).getByRole("button", { name: "Wyjdź" }), 1, 0);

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

  // Every picture lies in the field, and a tap in its middle reaches it and not a neighbour.
  const missed = await game(page)
    .locator("[data-mark]")
    .evaluateAll((pictures) =>
      pictures
        .filter((picture) => {
          const { x, y, right, bottom } = picture.getBoundingClientRect();
          const field = picture.parentElement?.getBoundingClientRect() ?? new DOMRect();
          const inside =
            x >= field.x - 0.5 && y >= field.y - 0.5 && right <= field.right + 0.5 && bottom <= field.bottom + 0.5;
          return !inside || document.elementFromPoint((x + right) / 2, (y + bottom) / 2) !== picture;
        })
        .map((picture) => picture.getAttribute("data-mark")),
    );
  expect(missed, `${where}: pictures out of the field or under another one`).toEqual([]);
}

for (const variant of VARIANTS) {
  const label = `${variant.level} ${variant.answerMode}`;
  test(`the game view fits the screen at ${label}`, async ({ page }) => {
    await openGame(page, variant);
    await expectFits(page, variant);
  });

  test(`the game view fits a short phone and one turned sideways at ${label}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone-360", "these sizes are checked on the 360 px phone");
    await openGame(page, variant);
    for (const size of TURNED) {
      await page.setViewportSize(size);
      await expectFits(page, variant);
    }
  });
}

test("turning the phone keeps the dots, whole and apart", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "turning is checked on the 360 px phone");
  await openGame(page, VARIANTS[1]);
  const field = game(page).locator("[data-dots-field]");
  const dots = game(page).locator("[data-dot]");
  // Pressed from a keyboard the field takes the first free place, so the dots stand as close as they may.
  await field.focus();
  for (let press = 1; press <= 10; press += 1) {
    await page.keyboard.press("Enter");
    await expect(dots).toHaveCount(press);
  }
  for (const size of [
    { width: 740, height: 360 },
    { width: 360, height: 780 },
  ]) {
    await page.setViewportSize(size);
    await expect(dots).toHaveCount(10);
    const boxes = await dots.evaluateAll((circles) =>
      circles.map((circle) => {
        const { x, y, width } = circle.getBoundingClientRect();
        return { x: x + width / 2, y: y + width / 2, width };
      }),
    );
    const box = await field.boundingBox();
    if (box === null) {
      throw new Error("no dots field");
    }
    for (const [index, dot] of boxes.entries()) {
      expect(dot.x - dot.width / 2).toBeGreaterThanOrEqual(box.x);
      expect(dot.x + dot.width / 2).toBeLessThanOrEqual(box.x + box.width);
      for (const other of boxes.slice(index + 1)) {
        expect(Math.hypot(dot.x - other.x, dot.y - other.y)).toBeGreaterThan(dot.width);
      }
    }
  }
});

test("Nowa karta stays on the screen of a phone turned sideways, and the character cheers on the pictures", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sideways is checked on the 360 px phone");
  await page.setViewportSize({ width: 740, height: 310 });
  await openGame(page, VARIANTS[5]);
  const kinds = await game(page)
    .locator("[data-mark]")
    .evaluateAll((pictures) => pictures.map((picture) => (picture.getAttribute("data-mark") ?? "").split("-")[0]));
  for (const kind of ["0", "1", "2"]) {
    await page.keyboard.type(String(kinds.filter((other) => other === kind).length));
    await page.keyboard.press("Enter");
  }
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();
  await expect(async () => {
    const found = await next.boundingBox();
    const praise = await game(page).locator("[data-praise]").boundingBox();
    const field = await game(page).locator("[data-picture-field]").boundingBox();
    if (found === null || praise === null || field === null) {
      throw new Error("a part has no box");
    }
    expect(found.y + found.height).toBeLessThanOrEqual(310);
    expect(praise.x).toBeGreaterThanOrEqual(field.x - 1);
    expect(praise.x + praise.width).toBeLessThanOrEqual(field.x + field.width + 1);
  }).toPass({ timeout: 5000 });
});
