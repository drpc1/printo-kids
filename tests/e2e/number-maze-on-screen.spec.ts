// Provenance: number-maze-on-screen (S-69, phase 2; PRD US-51, FR-062)
// The "Labirynt liczbowy" game view: "Rozwiąż na ekranie" opens the shown card on the whole screen and the child leads
// the path (droga dziecka) from the start. A tap on a free cell next to the end of the path extends it, a cell not next
// to it does nothing, an earlier cell of the path cuts the path back to it; a tap that misses near the end of the path
// still extends it (stuknięcie z zapasem). A finger (here the mouse) put down on the path leads it over the cells it
// moves onto and cuts it when it moves back. ✓ waits for the goal; a wrong path frames its first cell off the card's
// path and turns the rest burgundy without showing the right path, a cut before that cell takes the marks off, a right
// path shows the praise and "Nowa karta". The keyboard leads the path with the arrows. The arrow leaves at once on the
// bare start and asks "Gra trwa. Wyjść?" during a game. The view has no text but "Start" and "Meta" on the board and
// the leave dialog. Layout on phones and tablets is phase 3 (number-maze-on-screen-layout.spec.ts).
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

const SHEET = "Labirynt liczbowy";

async function generate(page: Page): Promise<void> {
  await page.goto("/number-maze");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: SHEET })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Labirynt liczbowy na ekranie" });
}

function board(page: Page): Locator {
  return game(page).locator("svg[data-path]");
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function cell(page: Page, index: number): Locator {
  return game(page).locator(`[data-cell="${index}"]`);
}

async function expectPath(page: Page, path: readonly number[]): Promise<void> {
  await expect(board(page)).toHaveAttribute("data-path", path.join(","));
}

/** The card's one path from the start to the goal, read from the board. The view never shows it. */
async function readAnswer(page: Page): Promise<number[]> {
  return ((await board(page).getAttribute("data-answer")) ?? "").split(",").map(Number);
}

/** Columns and rows of the grid, from where the cells stand on the screen. */
async function gridSize(page: Page): Promise<{ cols: number; rows: number }> {
  const tops = await game(page)
    .locator("[data-cell]")
    .evaluateAll((cells) => cells.map((field) => Math.round(field.getBoundingClientRect().top)));
  const cols = tops.filter((top) => top === tops[0]).length;
  return { cols, rows: tops.length / cols };
}

/** A point on the screen in cell units of the board: the centre of cell (c, r) is (c + 0.5, r + 0.5). */
async function screenPoint(page: Page, col: number, row: number): Promise<{ x: number; y: number }> {
  const box = await cell(page, 0).boundingBox();
  expect(box).not.toBeNull();
  return { x: (box?.x ?? 0) + col * (box?.width ?? 0), y: (box?.y ?? 0) + row * (box?.height ?? 0) };
}

async function cellCentre(page: Page, index: number, cols: number): Promise<{ x: number; y: number }> {
  return screenPoint(page, (index % cols) + 0.5, Math.floor(index / cols) + 0.5);
}

async function tapAll(page: Page, cells: readonly number[]): Promise<void> {
  for (const index of cells) {
    await cell(page, index).click();
  }
}

/** Along the top row, then down the last column: a path to the goal shorter than the card's path. */
function shortcut(cols: number, rows: number): number[] {
  const top = Array.from({ length: cols }, (_, col) => col);
  const side = Array.from({ length: rows - 1 }, (_, row) => (row + 1) * cols + cols - 1);
  return [...top, ...side];
}

test("the number maze page has Rozwiąż na ekranie only once a card is shown", async ({ page }) => {
  await page.goto("/number-maze");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toBeEnabled();
});

test("the view covers the page, has no text, and shows the numbers of the card with the path on the start", async ({
  page,
}) => {
  await generate(page);
  const key = await cardKey(page);
  const numbers = await page.locator(`svg[aria-label='${SHEET}'] [data-number]`).allTextContents();
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  expect(
    await game(page)
      .locator("[data-cell]")
      .evaluateAll((cells) => cells.map((field) => (field.getAttribute("aria-label") ?? "").split(",")[0])),
  ).toEqual(numbers);
  // A screen reader tells cells with the same number apart by where they stand.
  await expect(cell(page, 0)).toHaveAttribute("aria-label", `${numbers[0]}, rząd 1, kolumna 1`);
  await expect(board(page)).toHaveAttribute("data-card-key", key);
  await expect(game(page).locator("[data-label]")).toHaveText(["Start", "Meta"]);
  await expectPath(page, [0]);
  await expect(cell(page, 0)).toHaveAttribute("aria-pressed", "true");
  await expect(cell(page, 1)).toHaveAttribute("aria-pressed", "false");
  await expect(game(page).locator("[data-path-end]")).toHaveCount(1);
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
});

test("a tap next to the end extends the path, a cell not next to it does nothing, an earlier cell cuts", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const { cols } = await gridSize(page);

  await cell(page, 1).click();
  await expectPath(page, [0, 1]);
  await expect(cell(page, 1)).toHaveAttribute("data-on-path");
  // Two cells away from the end: out of the slack too.
  await cell(page, 3).click();
  await expectPath(page, [0, 1]);
  // The end of the path itself does nothing.
  await cell(page, 1).click();
  await expectPath(page, [0, 1]);
  await tapAll(page, [2, 2 + cols]);
  await expectPath(page, [0, 1, 2, 2 + cols]);

  await cell(page, 1).click();
  await expectPath(page, [0, 1]);
  await expect(cell(page, 2)).not.toHaveAttribute("data-on-path");
  await cell(page, 0).click();
  await expectPath(page, [0]);
});

test("a tap that misses near the end of the path takes the nearest free cell next to the end", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await cell(page, 1).click();

  // In the cell diagonal to the end (1), nearer to cell 2 than to the cell below the end.
  const point = await screenPoint(page, 2.2, 1.1);
  await page.mouse.click(point.x, point.y);
  await expectPath(page, [0, 1, 2]);
});

test("the mouse put down on the path leads it over the cells it moves onto and cuts it when it moves back", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const { cols, rows } = await gridSize(page);
  const moveTo = async (index: number): Promise<void> => {
    const point = await cellCentre(page, index, cols);
    await page.mouse.move(point.x, point.y, { steps: 4 });
  };

  await moveTo(0);
  await page.mouse.down();
  await moveTo(1);
  await moveTo(2);
  await moveTo(2 + cols);
  await expectPath(page, [0, 1, 2, 2 + cols]);
  await moveTo(2);
  await expectPath(page, [0, 1, 2]);
  await page.mouse.up();

  // Put down on a cell the path cannot take, the mouse leads nothing.
  await moveTo((rows - 1) * cols);
  await page.mouse.down();
  await moveTo(3);
  await page.mouse.up();
  await expectPath(page, [0, 1, 2]);

  // Put down on an earlier cell of the path, it cuts there and leads on.
  await moveTo(1);
  await page.mouse.down();
  await expectPath(page, [0, 1]);
  await moveTo(1 + cols);
  await page.mouse.up();
  await expectPath(page, [0, 1, 1 + cols]);

  // Put down on a free cell next to the end, it extends the path and leads on; a jump over a cell in one move
  // (a fast finger) still takes the cell between.
  await moveTo(2 + cols);
  await page.mouse.down();
  await expectPath(page, [0, 1, 1 + cols, 2 + cols]);
  const far = await cellCentre(page, 4 + cols, cols);
  await page.mouse.move(far.x, far.y, { steps: 1 });
  await page.mouse.up();
  await expectPath(page, [0, 1, 1 + cols, 2 + cols, 3 + cols, 4 + cols]);
});

test("✓ waits for the goal, a wrong path frames its first wrong cell and turns burgundy, a right path praises", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const { cols, rows } = await gridSize(page);
  const answer = await readAnswer(page);
  const check = game(page).getByRole("button", { name: "Sprawdź" });

  // The shortcut along the top row and the right column is wrong only while every level's path is longer than the
  // shortest way to the goal; a level change that breaks this fails here, not silently.
  expect(answer.length).toBeGreaterThan(cols + rows - 1);
  const wrong = shortcut(cols, rows);
  const firstWrong = wrong.findIndex((index, position) => index !== answer[position]);
  expect(firstWrong).toBeGreaterThan(0);
  await tapAll(page, wrong.slice(1, -1));
  await expect(check).toBeDisabled();
  await cell(page, wrong[wrong.length - 1]).click();
  await expect(game(page).locator("[data-path-end]")).toHaveCount(0);
  await expect(check).toBeEnabled();
  await check.click();

  // The first cell off the card's path is framed, the path from it on is burgundy; the right path is not shown.
  await expect(game(page).locator("[data-cell][data-wrong]")).toHaveCount(1);
  await expect(cell(page, wrong[firstWrong])).toHaveAttribute("data-wrong");
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(game(page).locator("[data-wrong-tail]")).toHaveAttribute("stroke", "var(--destructive)");
  await expectPath(page, wrong);
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  // A cut before the wrong cell takes the frame and the burgundy off.
  await cell(page, wrong[firstWrong - 1]).click();
  await expect(game(page).locator("[data-cell][data-wrong]")).toHaveCount(0);
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(0);
  await expect(game(page).locator("[data-wrong-tail]")).toHaveCount(0);
  await expectPath(page, answer.slice(0, firstWrong));

  await tapAll(page, answer.slice(firstWrong));
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();

  // A solved card takes no more taps.
  await cell(page, answer[answer.length - 2]).click({ force: true });
  await expectPath(page, answer);

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expectPath(page, [0]);
});

test("the keyboard: arrows lead and cut the path, Backspace cuts, Enter checks and then lays out a new card", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const { cols } = await gridSize(page);
  const answer = await readAnswer(page);

  await game(page).press("ArrowRight");
  await expectPath(page, [0, 1]);
  await game(page).press("ArrowDown");
  await expectPath(page, [0, 1, 1 + cols]);
  // Back onto the cell before the end: the last cell is cut off.
  await game(page).press("ArrowUp");
  await expectPath(page, [0, 1]);
  await game(page).press("Backspace");
  await expectPath(page, [0]);
  // The start stays; off the board nothing happens; Enter before the goal does nothing.
  await game(page).press("Backspace");
  await game(page).press("ArrowUp");
  await game(page).press("Enter");
  await expectPath(page, [0]);
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  const keys: Record<number, string> = { 1: "ArrowRight", [-1]: "ArrowLeft", [cols]: "ArrowDown", [-cols]: "ArrowUp" };
  for (let position = 1; position < answer.length; position += 1) {
    await game(page).press(keys[answer[position] - answer[position - 1]]);
  }
  await expectPath(page, answer);
  await game(page).press("Enter");
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  // Enter on a solved card lays out the next one.
  await game(page).press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeVisible();
  await expectPath(page, [0]);
});

test("leaving: the arrow leaves the bare start at once; during a game the arrow and Back ask first", async ({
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
  await cell(page, 1).click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);
  await expectPath(page, [0, 1]);

  await page.goBack();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(storage);

  // Drukuj works after leaving.
  await expect(page.getByRole("button", { name: "Drukuj" })).toBeEnabled();
});

test("the game view does not print; the card does", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-number-maze-play]")).toBeHidden();
  await expect(page.locator(`svg[aria-label="${SHEET}"]`)).toBeVisible();
});
