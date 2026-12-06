// Provenance: sudoku-on-screen (S-56, phase 2; PRD US-43, FR-053)
// The sudoku game view: "Rozwiąż na ekranie" opens the shown card on the whole screen, the child fills it with the
// palette (stamp or cell then symbol, keyboard on a computer), ✓ checks it against the one solution, a wrong check
// marks the wrong cells, a right one shows the praise and "Nowa plansza" (a new page card). The arrow leaves at once on
// an empty or solved board and asks "Gra trwa. Wyjść?" during a game; Back does the same. Esc never leaves, the view
// never prints and the game saves nothing. Layout on phones and tablets is phase 3 (sudoku-on-screen-layout.spec.ts).
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

async function generate(page: Page): Promise<void> {
  await page.goto("/sudoku");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Sudoku" })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Sudoku na ekranie" });
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function cell(page: Page, index: number): Locator {
  return game(page).locator(`[data-cell="${index}"]`);
}

function palette(page: Page, symbol: number): Locator {
  return game(page).locator(`button[data-symbol="${symbol}"]`);
}

/** The givens (symbol or null) read from the board, row by row. */
async function readGivens(page: Page): Promise<(number | null)[]> {
  return game(page)
    .locator("[data-cell]")
    .evaluateAll((cells) =>
      cells.map((element) => {
        const given = element.getAttribute("data-given");
        return given === null ? null : Number(given);
      }),
    );
}

/** Solves a 4×4 board (2×2 blocks) from its givens. The generator promises one solution. */
function solve4(givens: readonly (number | null)[]): number[] {
  const cells = givens.map((value) => value ?? -1);
  const fits = (index: number, value: number): boolean => {
    const row = Math.floor(index / 4);
    const column = index % 4;
    for (let i = 0; i < 4; i += 1) {
      if (cells[row * 4 + i] === value || cells[i * 4 + column] === value) return false;
    }
    const top = row - (row % 2);
    const left = column - (column % 2);
    for (let r = top; r < top + 2; r += 1) {
      for (let c = left; c < left + 2; c += 1) {
        if (cells[r * 4 + c] === value) return false;
      }
    }
    return true;
  };
  const fill = (index: number): boolean => {
    if (index === 16) return true;
    if (cells[index] !== -1) return fill(index + 1);
    for (let value = 0; value < 4; value += 1) {
      if (fits(index, value)) {
        cells[index] = value;
        if (fill(index + 1)) return true;
        cells[index] = -1;
      }
    }
    return false;
  };
  expect(fill(0)).toBe(true);
  return cells;
}

/**
 * Fills every blank with the solution by stamp. `swap` puts the symbols of two blanks the wrong way round: a used-up
 * symbol cannot be picked, so a full board always holds each symbol a row's worth of times and a wrong one is a swap.
 */
async function fillByStamp(
  page: Page,
  swap: readonly [number, number] | null = null,
): Promise<{ solution: number[]; blanks: number[] }> {
  const givens = await readGivens(page);
  const solution = solve4(givens);
  const blanks = givens.flatMap((value, index) => (value === null ? [index] : []));
  for (let symbol = 0; symbol < 4; symbol += 1) {
    const targets = blanks.filter(
      (index) => (!swap?.includes(index) ? solution[index] : solution[swap[swap[0] === index ? 1 : 0]]) === symbol,
    );
    if (targets.length === 0) continue;
    await palette(page, symbol).click();
    for (const index of targets) {
      await cell(page, index).click();
    }
    // A symbol used up by the last cell switches its own stamp off and its button off with it.
    if ((await palette(page, symbol).getAttribute("aria-pressed")) === "true") {
      await palette(page, symbol).click();
    }
  }
  return { solution, blanks };
}

test("only the sudoku page has Rozwiąż na ekranie, and only once a card is shown", async ({ page }) => {
  await page.goto("/sudoku");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toBeEnabled();

  await page.goto("/symmetry");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Drukuj" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
});

test("the game view covers the page, keeps given cells, marks a wrong check and praises a right one", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  await expect(game(page).getByRole("group", { name: "Plansza" })).toBeVisible();

  const givens = await readGivens(page);
  const given = givens.findIndex((value) => value !== null);
  const givenSymbol = givens[given] ?? 0;
  // A symbol the card already shows a row's worth of cannot be picked; stamp one that can.
  const other = game(page).locator("button[data-symbol]:not([disabled])").first();
  await other.click();
  await cell(page, given).click();
  await expect(cell(page, given)).toHaveAttribute("data-symbol", String(givenSymbol));
  await other.click();

  const check = game(page).getByRole("button", { name: "Sprawdź" });
  await expect(check).toBeDisabled();
  const blanks = givens.flatMap((value, index) => (value === null ? [index] : []));
  const solution0 = solve4(givens);
  const wrongCell = blanks[0];
  const partner = blanks.find((index) => solution0[index] !== solution0[wrongCell]);
  expect(partner).toBeDefined();
  const swapWith = partner ?? wrongCell;
  const { solution } = await fillByStamp(page, [wrongCell, swapWith]);
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(2);
  await expect(cell(page, wrongCell)).toHaveAttribute("data-wrong", "true");
  await expect(cell(page, wrongCell).locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(cell(page, wrongCell).locator("[data-wrong-mark]")).toHaveAttribute("stroke", "var(--destructive)");
  await expect(cell(page, wrongCell).locator("[data-wrong-mark]")).not.toHaveAttribute("stroke-dasharray", /.*/);
  await expect(check).toBeDisabled();

  // The symbol this cell needs sits in the partner cell, so the partner is cleared first.
  await cell(page, swapWith).click();
  await game(page).getByRole("button", { name: /gumka/i }).click();
  await cell(page, wrongCell).click();
  await palette(page, solution[wrongCell]).click();
  await cell(page, swapWith).click();
  await palette(page, solution[swapWith]).click();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(0);
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa plansza" });
  await expect(next).toBeVisible();

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-cell][data-symbol]:not([data-given])")).toHaveCount(0);
});

test("cell then symbol and the keyboard fill cells; Enter checks a full board", async ({ page }) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const givens = await readGivens(page);
  const solution = solve4(givens);
  const blanks = givens.flatMap((value, index) => (value === null ? [index] : []));

  await cell(page, blanks[0]).click();
  await palette(page, solution[blanks[0]]).click();
  await expect(cell(page, blanks[0])).toHaveAttribute("data-symbol", String(solution[blanks[0]]));
  await expect(game(page).locator('button[aria-pressed="true"]')).toHaveCount(0);

  // The digits 1–4 follow the palette order.
  const order = await game(page)
    .locator("button[data-symbol]")
    .evaluateAll((buttons) => buttons.map((button) => Number(button.getAttribute("data-symbol"))));
  await game(page).press("ArrowDown");
  let at = 0;
  for (const index of blanks.slice(1)) {
    // Down to the row, then across: arrows never wrap a row.
    for (let row = Math.floor(at / 4); row < Math.floor(index / 4); row += 1) {
      await game(page).press("ArrowDown");
    }
    const step = index % 4 > at % 4 ? "ArrowRight" : "ArrowLeft";
    for (let moves = Math.abs((index % 4) - (at % 4)); moves > 0; moves -= 1) {
      await game(page).press(step);
    }
    at = index;
    await game(page).press(String(order.indexOf(solution[index]) + 1));
  }
  const last = blanks[blanks.length - 1];
  await game(page).press("Backspace");
  await expect(cell(page, last)).not.toHaveAttribute("data-symbol");
  await game(page).press(String(order.indexOf(solution[last]) + 1));
  await game(page).press("Enter");
  await expect(game(page).getByRole("button", { name: "Nowa plansza" })).toBeVisible();
  // Enter on a solved board lays out the next one.
  await game(page).press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeVisible();
});

test("leaving: the arrow leaves an empty board at once; during a game the arrow and Back ask first; Esc never leaves", async ({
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

  // Back on an empty board leaves at once.
  await openGame(page);
  await page.goBack();
  await expect(game(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/sudoku$/);

  await openGame(page);
  const blank = (await readGivens(page)).findIndex((value) => value === null);
  await cell(page, blank).click();
  const pick = game(page).locator("button[data-symbol]:not([disabled])").first();
  const picked = await pick.getAttribute("data-symbol");
  await pick.click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);
  await expect(cell(page, blank)).toHaveAttribute("data-symbol", picked ?? "");

  await page.goBack();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(storage);

  // No dead history entry: the next Back leaves the sudoku page.
  await page.goBack();
  await expect(page).not.toHaveURL(/\/sudoku$/);
});

test("a solved board leaves without asking", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await fillByStamp(page);
  await game(page).getByRole("button", { name: "Sprawdź" }).click();
  await expect(game(page).getByRole("button", { name: "Nowa plansza" })).toBeVisible();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
});

test("the game view does not print; the card does", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-sudoku-play]")).toBeHidden();
  await expect(page.locator("[data-card-key]")).toBeVisible();
});
