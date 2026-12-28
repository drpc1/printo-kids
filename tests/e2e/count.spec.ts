// Provenance: count-card (S-79, US-54, US-55, FR-067, FR-068)
// The parent's path through "Policz": Generuj on the four levels, "Odpowiedź" and Kolory keep the same pictures in the
// same places, a level lays out new ones, "Odpowiedź" leaves the bar on the mixed levels and comes back, and the bar is
// remembered after a reload. The rules of the card and its millimetres are checked in src/lib/count.
import { expect, test, type Locator, type Page } from "@playwright/test";

const SHEET = "Policz";

function sheetOf(page: Page): Locator {
  return page.getByRole("img", { name: SHEET });
}

async function open(page: Page): Promise<Locator> {
  await page.goto("/count");
  await page.getByRole("button", { name: "Generuj" }).click();
  const sheet = sheetOf(page);
  await expect(sheet).toBeVisible();
  return sheet;
}

async function choose(page: Page, bar: string, option: string, shown: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${shown}` })).toBeVisible();
}

/** Where every picture lies: the drawing and the transform of its field, in drawing order. */
async function places(sheet: Locator): Promise<string[]> {
  return sheet
    .locator("[data-picture] [data-drawing]")
    .evaluateAll((drawings) =>
      drawings.map(
        (drawing) => `${drawing.getAttribute("data-drawing")} ${drawing.firstElementChild?.getAttribute("transform")}`,
      ),
    );
}

/** How many pictures of each kind lie on the sheet, in the order of the card. */
async function counts(sheet: Locator): Promise<number[]> {
  const groups = await sheet
    .locator("[data-picture]")
    .evaluateAll((pictures) => pictures.map((picture) => Number(picture.getAttribute("data-picture"))));
  return [...new Set(groups)].map((group) => groups.filter((other) => other === group).length);
}

test("the four levels draw their rows or their mixed field", async ({ page }) => {
  const sheet = await open(page);
  const levels = [
    { level: "1", kinds: 4, min: 2, max: 5, keys: 0 },
    { level: "2", kinds: 4, min: 6, max: 10, keys: 0 },
    { level: "3", kinds: 4, min: 4, max: 10, keys: 4 },
    { level: "4", kinds: 3, min: 11, max: 20, keys: 3 },
  ];
  for (const { level, kinds, min, max, keys } of levels) {
    if (level !== "1") {
      await choose(page, "Poziom", `Poziom ${level}`, level);
    }
    await expect(sheet.locator("[data-answer-box]")).toHaveCount(kinds);
    await expect(sheet.locator("[data-key-picture]")).toHaveCount(keys);
    const drawn = await counts(sheet);
    expect(drawn, `Poziom ${level}`).toHaveLength(kinds);
    expect(new Set(drawn).size, `Poziom ${level}: no number twice`).toBe(kinds);
    for (const count of drawn) {
      expect(count).toBeGreaterThanOrEqual(min);
      expect(count).toBeLessThanOrEqual(max);
    }
  }
});

test("Odpowiedź and Kolory keep the same pictures in the same places", async ({ page }) => {
  const sheet = await open(page);
  const before = await places(sheet);
  await expect(sheet).toContainText("Narysuj tyle kropek");

  await choose(page, "Odpowiedź", "Zakreśl liczbę", "Zakreśl liczbę");
  await expect(sheet.locator("[data-choice]")).toHaveCount(12);
  // Exactly one of the three numbers of a row is the number of its pictures.
  const drawn = await counts(sheet);
  for (const [row, count] of drawn.entries()) {
    const numbers = await sheet.locator(`[data-choice="${row}"]`).allTextContents();
    expect(numbers.filter((number) => Number(number) === count)).toHaveLength(1);
  }
  expect(await places(sheet)).toEqual(before);

  await choose(page, "Odpowiedź", "Wpisz liczbę", "Wpisz liczbę");
  await expect(sheet.locator("[data-choice]")).toHaveCount(0);
  expect(await places(sheet)).toEqual(before);

  // Colors off: every picture is the black shadow of its drawing; on: the drawing itself.
  const shadows = sheet.locator("[data-picture] [data-shadow]");
  await expect(shadows).toHaveCount(before.length);
  await page.getByRole("switch", { name: "Kolory" }).click();
  await expect(shadows).toHaveCount(0);
  expect(await places(sheet)).toEqual(before);
});

test("a level change draws new pictures, and Odpowiedź leaves the bar on the mixed levels", async ({ page }) => {
  const sheet = await open(page);
  await choose(page, "Odpowiedź", "Zakreśl liczbę", "Zakreśl liczbę");
  const before = await places(sheet);

  await choose(page, "Poziom", "Poziom 3", "3");
  expect(await places(sheet)).not.toEqual(before);
  await expect(page.getByRole("button", { name: /^Odpowiedź:/ })).toHaveCount(0);
  await expect(sheet).toContainText("obrazków każdego rodzaju");
  await expect(sheet.locator("[data-choice]")).toHaveCount(0);

  await choose(page, "Poziom", "Poziom 1", "1");
  await expect(page.getByRole("button", { name: "Odpowiedź: Zakreśl liczbę" })).toBeVisible();
  await expect(sheet.locator("[data-choice]")).toHaveCount(12);
});

test("the bar comes back after a reload", async ({ page }) => {
  await open(page);
  await choose(page, "Poziom", "Poziom 2", "2");
  await choose(page, "Odpowiedź", "Wpisz liczbę", "Wpisz liczbę");
  await page.getByRole("switch", { name: "Kolory" }).click();

  await page.reload();
  await expect(page.getByRole("button", { name: "Poziom: 2" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Odpowiedź: Wpisz liczbę" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Kolory" })).toBeChecked();
});
