// Provenance: sequences-on-screen (S-64, phase 2; PRD US-47, FR-057)
// The Sekwencje game view: "Rozwiąż na ekranie" opens the shown card on the whole screen, the child puts a shape from
// the palette into the empty fields (shape then fields as a stamp, or field then shape; the eraser clears), on Poziom 4
// the card's numbers stand in the same palette (every answer and four others, the same for every field, put in like
// shapes; GitHub 636), ✓ checks the card against the answers, a wrong check marks the wrong fields, a right one shows the praise and
// "Nowa karta". The arrow leaves at once on an empty or solved card and asks "Gra trwa. Wyjść?" during a game; Back does
// the same. The view has no text but the leave dialog. Layout on phones and tablets is phase 3.
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

const SHAPE_NAMES: Record<string, string> = {
  kolo: "Koło",
  kwadrat: "Kwadrat",
  trojkat: "Trójkąt",
  gwiazdka: "Gwiazdka",
  serce: "Serce",
  krzyzyk: "Krzyżyk",
  strzalka: "Strzałka",
  romb: "Romb",
  ksiezyc: "Księżyc",
  kropla: "Kropla",
};

interface Field {
  id: string;
  answer: string;
}

async function generate(page: Page, level?: string): Promise<void> {
  await page.goto("/sequences");
  if (level !== undefined) {
    await page.getByRole("button", { name: /^Poziom:/ }).click();
    await page.getByRole("button", { name: new RegExp(`^${level}\\b`) }).click();
    await expect(page.getByRole("button", { name: `Poziom: ${level.replace("Poziom ", "")}` })).toBeVisible();
  }
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Sekwencje" })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Sekwencje na ekranie" });
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function field(page: Page, id: string): Locator {
  return game(page).locator(`[data-field="${id}"]`);
}

function shape(page: Page, name: string): Locator {
  return game(page).locator("[data-palette]").getByRole("button", { name: SHAPE_NAMES[name], exact: true });
}

function eraser(page: Page): Locator {
  return game(page).getByRole("button", { name: "Gumka" });
}

/** The palette button of a number of the card (Poziom 4). */
function numberButton(page: Page, value: string): Locator {
  return game(page).locator("[data-palette]").getByRole("button", { name: value, exact: true });
}

/** The numbers on the palette, left to right. */
async function readNumbers(page: Page): Promise<number[]> {
  const labels = await game(page)
    .locator("[data-palette] button")
    .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label") ?? ""));
  return labels.filter((label) => /^\d+$/.test(label)).map(Number);
}

/** The empty fields in reading order with their answers, read from the board. The view never shows them. */
async function readFields(page: Page): Promise<Field[]> {
  return game(page)
    .locator("[data-field]")
    .evaluateAll((fields) =>
      fields.map((element) => ({
        id: element.getAttribute("data-field") ?? "",
        answer: element.getAttribute("data-answer") ?? "",
      })),
    );
}

/** The palette's shapes, left to right. */
async function readPalette(page: Page): Promise<string[]> {
  const labels = await game(page)
    .locator("[data-palette] button")
    .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label") ?? ""));
  return labels.flatMap((label) => Object.keys(SHAPE_NAMES).filter((key) => SHAPE_NAMES[key] === label));
}

function isNumber(answer: string): boolean {
  return /^\d+$/.test(answer);
}

/** Puts an element into one field, field then element; `wrong` puts another element of the same kind instead. */
async function put(page: Page, target: Field, palette: readonly string[], wrong = false): Promise<void> {
  // A filled field hands the selection to the next empty one, which a second tap would take off.
  if ((await field(page, target.id).getAttribute("aria-current")) !== "true") {
    await field(page, target.id).click();
  }
  if (isNumber(target.answer)) {
    const numbers = (await readNumbers(page)).map(String);
    const value = wrong ? (numbers.find((number) => number !== target.answer) ?? "") : target.answer;
    await numberButton(page, value).click();
    return;
  }
  const name = wrong ? (palette.find((candidate) => candidate !== target.answer) ?? "") : target.answer;
  await shape(page, name).click();
}

test("Rozwiąż na ekranie waits for a card", async ({ page }) => {
  await page.goto("/sequences");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toBeEnabled();
});

test("the view covers the page, has no text, and shows the card's rows with the palette", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  const fields = await readFields(page);
  expect(fields.length).toBeGreaterThan(0);
  // Given fields are drawn, not tappable; only empty fields are buttons on the board.
  await expect(game(page).locator("[data-given-field]").first()).toBeAttached();
  await expect(game(page).locator('[data-given-field][role="button"]')).toHaveCount(0);
  // Poziom 2 has shapes only: the palette is the card's shapes and the eraser, and no numbers.
  const palette = await readPalette(page);
  expect(palette.length).toBeGreaterThanOrEqual(2);
  for (const target of fields) {
    expect(palette).toContain(target.answer);
  }
  await expect(eraser(page)).toBeVisible();
  expect(await readNumbers(page)).toEqual([]);
  await expect(game(page).locator('[data-palette] button:not([aria-label="Sprawdź"])')).toHaveCount(palette.length + 1);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeDisabled();
  expect(
    await game(page).evaluate((view) =>
      Array.from(view.querySelectorAll("*"))
        .filter((element) => !element.closest("svg") && !element.classList.contains("sr-only"))
        .flatMap((element) => Array.from(element.childNodes))
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? "")
        .join("")
        .trim(),
    ),
  ).toBe("");
  // The empty fields have no "?" on screen.
  expect(
    await game(page)
      .locator("[data-field] text")
      .evaluateAll((texts) => texts.map((text) => text.textContent)),
  ).not.toContain("?");
});

test("stamp, field then shape, the eraser, a wrong check marks the wrong field, a right check praises", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const fields = await readFields(page);
  const palette = await readPalette(page);
  const first = fields[0];
  const check = game(page).getByRole("button", { name: "Sprawdź" });

  // The game opens with the first empty field selected. Field, then shape: the shape goes in once and the selection
  // moves on to the next empty field.
  await expect(field(page, first.id)).toHaveAttribute("aria-current", "true");
  await shape(page, first.answer).click();
  await expect(field(page, first.id)).toHaveAttribute("data-entry", first.answer);
  if (fields.length > 1) {
    await expect(field(page, fields[1].id)).toHaveAttribute("aria-current", "true");
    await expect(game(page).locator('[aria-current="true"]')).toHaveCount(1);
    // Tapping the selected field takes the selection off, so the next palette tap is a stamp.
    await field(page, fields[1].id).click();
  }
  await expect(game(page).locator('[aria-current="true"]')).toHaveCount(0);

  // The eraser stamp clears; a second tap on the eraser turns the stamp off.
  await eraser(page).click();
  await expect(eraser(page)).toHaveAttribute("aria-pressed", "true");
  await field(page, first.id).click();
  await expect(field(page, first.id)).not.toHaveAttribute("data-entry");
  await eraser(page).click();
  await expect(eraser(page)).toHaveAttribute("aria-pressed", "false");

  // Shape, then fields (stamp): the stamp fills every tapped field; the same shape on it again clears it.
  await shape(page, first.answer).click();
  await field(page, first.id).click();
  await expect(field(page, first.id)).toHaveAttribute("data-entry", first.answer);
  await field(page, first.id).click();
  await expect(field(page, first.id)).not.toHaveAttribute("data-entry");
  await shape(page, first.answer).click();

  // Fill all, the first field wrong: ✓ waits for the last field.
  for (const [index, target] of fields.entries()) {
    if (index === fields.length - 1) {
      await expect(check).toBeDisabled();
    }
    await put(page, target, palette, index === 0);
  }
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-field][data-wrong]")).toHaveCount(1);
  await expect(field(page, first.id).locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  // Fixing the field removes its mark; a right check praises.
  await put(page, first, palette);
  await expect(game(page).locator("[data-wrong]")).toHaveCount(0);
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();
  // In portrait the eraser stays in the palette, disabled; sideways it stood next to ✓ and leaves with it.
  for (const left of await eraser(page).all()) {
    await expect(left).toBeDisabled();
  }

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-field][data-entry]")).toHaveCount(0);
});

test("Poziom 4: the card's numbers stand in the palette, the same for every field; a number goes in like a shape", async ({
  page,
}) => {
  await generate(page, "Poziom 4");
  await openGame(page);
  const fields = await readFields(page);
  const palette = await readPalette(page);
  const numberFields = fields.filter((target) => isNumber(target.answer));
  expect(numberFields.length).toBeGreaterThan(1);
  const answers = new Set(numberFields.map((target) => Number(target.answer)));

  // The numbers are there before any field is selected: ascending, within 1–20, every answer once and four others.
  const numbers = await readNumbers(page);
  expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
  expect(new Set(numbers).size).toBe(numbers.length);
  expect(numbers).toHaveLength(Math.min(20, answers.size + 4));
  for (const value of numbers) {
    expect(value).toBeGreaterThanOrEqual(1);
    expect(value).toBeLessThanOrEqual(20);
  }
  for (const answer of answers) {
    expect(numbers).toContain(answer);
  }
  // The same list whichever field is selected, and numbers stand after the shapes and before the eraser.
  await field(page, numberFields[0].id).click();
  expect(await readNumbers(page)).toEqual(numbers);
  const shapeField = fields.find((target) => !isNumber(target.answer));
  if (shapeField !== undefined) {
    await field(page, shapeField.id).click();
    expect(await readNumbers(page)).toEqual(numbers);
  }
  const order = (
    await game(page)
      .locator("[data-palette] button")
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label") ?? ""))
  ).filter((label) => label !== "Sprawdź");
  expect(order.at(-1)).toBe("Gumka");
  expect(order.slice(palette.length, -1)).toEqual(numbers.map(String));
  await field(page, shapeField?.id ?? numberFields[0].id).click();

  // Field, then number: it goes in once and the selection moves on to the next empty field.
  const [first, second] = numberFields;
  await field(page, first.id).click();
  await numberButton(page, first.answer).click();
  await expect(field(page, first.id)).toHaveAttribute("data-entry", first.answer);
  const selected = game(page).locator('[aria-current="true"]');
  await expect(selected).toHaveCount(1);
  await expect(field(page, first.id)).not.toHaveAttribute("aria-current", "true");
  // Tapping the selected field takes the selection off, so the next palette tap is a stamp.
  await selected.click();
  await expect(selected).toHaveCount(0);

  // Stamp: the number fills every tapped field (also a field whose answer is a shape); the same number clears it.
  await numberButton(page, second.answer).click();
  await expect(numberButton(page, second.answer)).toHaveAttribute("aria-pressed", "true");
  await field(page, second.id).click();
  await expect(field(page, second.id)).toHaveAttribute("data-entry", second.answer);
  await field(page, second.id).click();
  await expect(field(page, second.id)).not.toHaveAttribute("data-entry");
  await numberButton(page, second.answer).click();
  await expect(numberButton(page, second.answer)).toHaveAttribute("aria-pressed", "false");

  // A shape stamp goes into a number field too, like a slip on paper.
  await shape(page, palette[0]).click();
  await field(page, first.id).click();
  await expect(field(page, first.id)).toHaveAttribute("data-entry", palette[0]);
  await shape(page, palette[0]).click();

  for (const target of fields) {
    await put(page, target, palette);
  }
  await game(page).getByRole("button", { name: "Sprawdź" }).click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
});

/**
 * Digits 1–9 put the Nth palette shape into the selected field; a tenth shape has no digit, so it goes in from the
 * palette, which unselects the field, and the field is selected again as a digit would leave it.
 */
async function typeShape(page: Page, target: Field, palette: readonly string[]): Promise<void> {
  const position = palette.indexOf(target.answer) + 1;
  if (position >= 1 && position <= 9) {
    await game(page).press(String(position));
  } else {
    await shape(page, target.answer).click();
    await field(page, target.id).click();
  }
}

test("the keyboard: arrows pick a field, digits put the Nth shape, Backspace clears, Enter checks and then lays out a new card", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const fields = await readFields(page);
  const palette = await readPalette(page);

  // The first empty field is selected from the start, so the digits go there without an arrow.
  await expect(field(page, fields[0].id)).toHaveAttribute("aria-current", "true");
  for (const [index, target] of fields.entries()) {
    if (index > 0) await game(page).press("ArrowRight");
    await typeShape(page, target, palette);
    await expect(field(page, target.id)).toHaveAttribute("data-entry", target.answer);
  }
  const last = fields[fields.length - 1];
  await game(page).press("Backspace");
  await expect(field(page, last.id)).not.toHaveAttribute("data-entry");
  await game(page).press("Enter");
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await typeShape(page, last, palette);
  await game(page).press("Enter");
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  await game(page).press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeVisible();
});

test("leaving: the arrow leaves an empty card at once; during a game the arrow and Back ask first", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  const storage = await page.evaluate(() => Object.keys(localStorage).sort());

  await openGame(page);
  await game(page).press("Escape");
  await expect(game(page)).toBeVisible();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);

  await openGame(page);
  const fields = await readFields(page);
  await put(page, fields[0], await readPalette(page));
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);
  await expect(field(page, fields[0].id)).toHaveAttribute("data-entry", fields[0].answer);

  await page.goBack();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(storage);

  await page.goBack();
  await expect(page).not.toHaveURL(/\/sequences$/);
});

test("the game view does not print; the card does, unchanged with its question marks", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-sequence-play]")).toBeHidden();
  const sheet = page.locator('svg[aria-label="Sekwencje"]');
  await expect(sheet).toBeVisible();
  expect(
    await sheet.locator("text").evaluateAll((texts) => texts.some((text) => text.textContent.trim() === "?")),
  ).toBe(true);
});
