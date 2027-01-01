// Provenance: character-speaks-instruction (S-30, US-21, FR-030)
// Protects the character beside the instruction on the five cards other than the maze: the Postać bar is there,
// "Bez postaci" leaves the plain sentence without an image, a catalog character is drawn in the sheet's SVG with the
// instruction in its bubble, and on every viewport the sheet fits the width and Generuj and Drukuj stay apart.
// It does not prove the printed page or the printed colors; the trial print in the plan does.
import { expect, test, type Page } from "@playwright/test";

interface CardCase {
  path: string;
  sheet: string | RegExp;
  sentence: string;
  /** Images of the character on the sheet: the speech band, and on the coding card also the start cell. */
  characterImages?: number;
}

const CARDS: CardCase[] = [
  { path: "/symmetry", sheet: "Symetria", sentence: "Dorysuj drugą połowę" },
  { path: "/sequences", sheet: "Sekwencje", sentence: "Co pasuje w puste pole?" },
  { path: "/sudoku", sheet: "Sudoku", sentence: "Uzupełnij puste pola." },
  { path: "/nonogram", sheet: /^Nonogram/, sentence: "Zamaluj kratki według liczb." },
  { path: "/dictation", sheet: "Dyktando graficzne", sentence: "Rysuj po liniach kratki" },
  { path: "/money", sheet: "Kto ma więcej", sentence: "Gdzie jest więcej pieniędzy?" },
  { path: "/odd-one-out", sheet: "Który nie pasuje", sentence: "Który nie pasuje?" },
  { path: "/copy-drawing", sheet: "Skopiuj obrazek", sentence: "Przerysuj obrazek na pustą kratkę." },
  // The sentence of the default level (Poziom 2); the other levels have their own.
  { path: "/patterns", sheet: "Szlaczki", sentence: "Prowadź ołówek po kropkach." },
  { path: "/math-crossword", sheet: "Krzyżówka matematyczna", sentence: "Uzupełnij krzyżówkę." },
  // The sentence of the default mode (Odczytaj); the other modes have their own.
  { path: "/clock", sheet: "Zegar", sentence: "Która godzina?" },
  // The sentence of the default mode (Zapisz) on the default level (Poziom 1); Wykonaj has its own.
  { path: "/coding", sheet: "Kodowanie", sentence: "Zapisz strzałkami najkrótszą drogę", characterImages: 2 },
  { path: "/size-order", sheet: "Od najmniejszego", sentence: "Ponumeruj od najmniejszego" },
  // The sentence of the default level (Poziom 1); Poziomy 5 and 6 count in twos and fives.
  { path: "/number-maze", sheet: "Labirynt liczbowy", sentence: "Idź po liczbach" },
  // The sentence of the default answer (Narysuj kropki) on the default level.
  { path: "/shop", sheet: "Sklepik", sentence: "Ile zapłacisz?" },
  { path: "/count", sheet: "Policz", sentence: "Narysuj tyle kropek" },
  { path: "/shadows", sheet: "Cienie", sentence: "Połącz każdy obrazek z jego cieniem." },
];

async function pickCharacter(page: Page, name: string): Promise<void> {
  await page.getByRole("button", { name: /^Postać:/ }).click();
  await page.getByRole("button", { name }).click();
}

for (const card of CARDS) {
  test(`${card.path}: Brak keeps the plain sentence, a character speaks it in a bubble`, async ({ page }) => {
    await page.goto(card.path);
    await pickCharacter(page, "Brak");
    await expect(page.getByRole("button", { name: "Postać: Brak" })).toBeVisible();
    await page.getByRole("button", { name: "Generuj" }).click();
    const sheet = page.getByRole("img", { name: card.sheet });
    await expect(sheet).toBeVisible();
    await expect(sheet.locator("image:not([data-picture] image)")).toHaveCount(0);
    await expect(sheet.locator("text", { hasText: card.sentence }).first()).toBeVisible();

    await pickCharacter(page, "Dinozaur");
    await expect(page.getByRole("button", { name: "Postać: Dinozaur" })).toBeVisible();
    await expect(sheet.locator('image[href="/characters/dinozaur.webp"]')).toHaveCount(card.characterImages ?? 1);
    await expect(sheet.locator("text", { hasText: card.sentence }).first()).toBeVisible();

    await pickCharacter(page, "Brak");
    await expect(sheet.locator("image:not([data-picture] image)")).toHaveCount(0);
  });

  test(`${card.path}: with a character the sheet fits the width and Generuj and Drukuj do not overlap`, async ({
    page,
  }) => {
    await page.goto(card.path);
    await pickCharacter(page, "Samochodzik");
    await page.getByRole("button", { name: "Generuj" }).click();
    const sheet = page.getByRole("img", { name: card.sheet });
    await expect(sheet.locator("image:not([data-picture] image)")).toHaveCount(card.characterImages ?? 1);

    const size = page.viewportSize();
    const box = await sheet.boundingBox();
    const generate = await page.getByRole("button", { name: "Generuj" }).boundingBox();
    const print = await page.getByRole("button", { name: "Drukuj" }).boundingBox();
    if (size === null || box === null || generate === null || print === null) {
      throw new Error("a box is missing");
    }

    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(size.width + 0.5);
    const apart =
      generate.x + generate.width <= print.x ||
      print.x + print.width <= generate.x ||
      generate.y + generate.height <= print.y ||
      print.y + print.height <= generate.y;
    expect(apart).toBe(true);
    const scroll = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
    }));
    expect(scroll.scroll).toBeLessThanOrEqual(scroll.inner);
  });
}
