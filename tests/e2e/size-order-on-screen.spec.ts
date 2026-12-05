// Provenance: size-order-on-screen (S-63, phase 2; PRD US-46, FR-056)
// The "Od najmniejszego" game view: "Rozwiąż na ekranie" opens the shown card on the whole screen, the child taps the
// pictures of a row from the smallest (each tap gives the next place, shown as dots; a tap on a placed picture takes it
// off with every higher place), ✓ checks the card against the answers, a wrong check outlines the wrong rows, a right
// one shows the praise and "Nowa karta". The arrow leaves at once on an empty or solved card and asks "Gra trwa.
// Wyjść?" during a game; Back does the same. The view has no text but the leave dialog. Layout on phones and tablets
// is phase 3 (size-order-on-screen-layout.spec.ts).
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

const SHEET = "Od najmniejszego";

async function generate(page: Page): Promise<void> {
  await page.goto("/size-order");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: SHEET })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Od najmniejszego na ekranie" });
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function field(page: Page, row: number, col: number): Locator {
  return game(page).locator(`[data-picture-field="${row}-${col}"]`);
}

function rowOf(page: Page, row: number): Locator {
  return game(page).locator(`[data-row="${row}"]`);
}

/** The right place of every picture, per row, read from the board. The view never shows it. */
async function readAnswers(page: Page): Promise<number[][]> {
  return game(page)
    .locator("[data-row]")
    .evaluateAll((rows) =>
      rows.map((row) =>
        Array.from(row.querySelectorAll("[data-picture-field]")).map((cell) =>
          Number(cell.getAttribute("data-answer")),
        ),
      ),
    );
}

/** The columns of a row in the order of its right places: the smallest first. */
function rightOrder(answer: readonly number[]): number[] {
  return answer
    .map((place, col) => ({ place, col }))
    .sort((a, b) => a.place - b.place)
    .map(({ col }) => col);
}

async function tapRow(page: Page, row: number, order: readonly number[]): Promise<void> {
  for (const col of order) {
    await field(page, row, col).click();
  }
}

/** Gives every row its right places; rows in `swap` get their first two taps swapped (a wrong row). */
async function fillAll(
  page: Page,
  answers: readonly (readonly number[])[],
  swap: readonly number[] = [],
): Promise<void> {
  for (const [row, answer] of answers.entries()) {
    const order = rightOrder(answer);
    if (swap.includes(row)) {
      [order[0], order[1]] = [order[1], order[0]];
    }
    await tapRow(page, row, order);
  }
}

test("only the size-order page has Rozwiąż na ekranie, and only once a card is shown", async ({ page }) => {
  await page.goto("/size-order");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toBeEnabled();

  await page.goto("/symmetry");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Drukuj" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
});

test("the view covers the page, has no text, and shows the same rows as the card", async ({ page }) => {
  await generate(page);
  const key = await cardKey(page);
  const rows = await page.locator(`svg[aria-label='${SHEET}'] [data-row]`).count();
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  await expect(game(page).locator("[data-row]")).toHaveCount(rows);
  await expect(game(page).locator("[data-card-key]")).toHaveAttribute("data-card-key", key);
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

test("taps give places as dots, a tap on a placed picture takes it off with the higher ones", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const answers = await readAnswers(page);
  const order = rightOrder(answers[0]);

  await field(page, 0, order[0]).click();
  await expect(field(page, 0, order[0])).toHaveAttribute("data-place", "1");
  await expect(field(page, 0, order[0]).locator("[data-dots] circle")).toHaveCount(1);
  await field(page, 0, order[1]).click();
  await field(page, 0, order[2]).click();
  await expect(field(page, 0, order[2])).toHaveAttribute("data-place", "3");
  await expect(field(page, 0, order[2]).locator("[data-dots] circle")).toHaveCount(3);

  // Taking off place 2 takes place 3 with it; place 1 stays.
  await field(page, 0, order[1]).click();
  await expect(field(page, 0, order[0])).toHaveAttribute("data-place", "1");
  await expect(field(page, 0, order[1])).not.toHaveAttribute("data-place");
  await expect(field(page, 0, order[2])).not.toHaveAttribute("data-place");
  await expect(rowOf(page, 0).locator("[data-dots]")).toHaveCount(1);
  // The next tap gives place 2 again.
  await field(page, 0, order[2]).click();
  await expect(field(page, 0, order[2])).toHaveAttribute("data-place", "2");
  // Other rows are untouched.
  await expect(rowOf(page, 1).locator("[data-dots]")).toHaveCount(0);
});

test("a wrong check outlines the wrong rows only, a right check praises", async ({ page }) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answers = await readAnswers(page);
  const check = game(page).getByRole("button", { name: "Sprawdź" });
  const wrongRows = [1, 3].filter((row) => row < answers.length);
  const swapped = (row: number): number[] => {
    const order = rightOrder(answers[row]);
    [order[0], order[1]] = [order[1], order[0]];
    return order;
  };

  // ✓ waits for every picture of every row: row 0 is left one picture short.
  for (const [row, answer] of answers.entries()) {
    const order = wrongRows.includes(row) ? swapped(row) : rightOrder(answer);
    await tapRow(page, row, row === 0 ? order.slice(0, -1) : order);
  }
  await expect(check).toBeDisabled();
  await tapRow(page, 0, rightOrder(answers[0]).slice(-1));
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(wrongRows.length);
  for (const row of wrongRows) {
    await expect(rowOf(page, row)).toHaveAttribute("data-wrong", "true");
    await expect(rowOf(page, row).locator("[data-wrong-mark]")).toHaveCount(1);
  }
  await expect(rowOf(page, 0).locator("[data-wrong-mark]")).toHaveCount(0);
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  // Fixing a row (the first tap takes the whole row off, then it is filled in the right order) removes its mark only.
  for (const [index, row] of wrongRows.entries()) {
    await field(page, row, swapped(row)[0]).click();
    await expect(game(page).locator("[data-wrong]")).toHaveCount(wrongRows.length - index - 1);
    await tapRow(page, row, rightOrder(answers[row]));
  }
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();

  // A solved card takes no more taps.
  const smallest = field(page, 0, rightOrder(answers[0])[0]);
  await smallest.click({ force: true });
  await expect(smallest).toHaveAttribute("data-place", "1");

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-picture-field][data-place]")).toHaveCount(0);
});

test("the keyboard: arrows move, Space taps, Backspace takes off, Enter checks and then lays out a new card", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answers = await readAnswers(page);

  // The first arrow puts the cursor on the first picture; walk every row and tap its pictures in the right order.
  await game(page).press("ArrowDown");
  let at = 0;
  for (const [row, answer] of answers.entries()) {
    if (row > 0) {
      await game(page).press("ArrowDown");
    }
    for (const col of rightOrder(answer)) {
      while (at < col) {
        await game(page).press("ArrowRight");
        at += 1;
      }
      while (at > col) {
        await game(page).press("ArrowLeft");
        at -= 1;
      }
      await game(page).press(" ");
    }
  }
  const last = answers.length - 1;
  const lastCol = rightOrder(answers[last]).at(-1) ?? 0;
  await expect(field(page, last, lastCol)).toHaveAttribute("data-place", String(answers[last].length));
  await game(page).press("Backspace");
  await expect(field(page, last, lastCol)).not.toHaveAttribute("data-place");
  await game(page).press("Enter");
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await game(page).press(" ");
  await game(page).press("Enter");
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  // Enter on a solved card lays out the next one.
  await game(page).press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeVisible();
});

test("leaving: the arrow leaves an empty card at once; during a game the arrow and Back ask first; Esc never leaves", async ({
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

  // Back on an empty card leaves at once.
  await openGame(page);
  await page.goBack();
  await expect(game(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/size-order$/);

  await openGame(page);
  await field(page, 2, 1).click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);
  await expect(field(page, 2, 1)).toHaveAttribute("data-place", "1");

  await page.goBack();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(storage);

  // No dead history entry: the next Back leaves the page.
  await page.goBack();
  await expect(page).not.toHaveURL(/\/size-order$/);
});

test("a solved card leaves without asking", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await fillAll(page, await readAnswers(page));
  await game(page).getByRole("button", { name: "Sprawdź" }).click();
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
});

test("the game shows the card of the page; Kolory keeps the card and colors the pictures of the view", async ({
  page,
}) => {
  await generate(page);
  const first = await cardKey(page);
  await page.getByRole("switch", { name: "Kolory" }).click();
  // Kolory does not lay out a new card on this page.
  expect(await cardKey(page)).toBe(first);
  await openGame(page);
  await expect(game(page).locator("[data-card-key]")).toHaveAttribute("data-card-key", first);
  await expect(game(page).locator("[fill^='var(--symmetry-'], [stroke^='var(--symmetry-']").first()).toBeAttached();
});

test("the game view does not print; the card does", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-size-order-play]")).toBeHidden();
  await expect(page.locator(`svg[aria-label="${SHEET}"]`)).toBeVisible();
});
