// Provenance: odd-one-out-on-screen (S-62, phase 2; PRD US-45, FR-055)
// The "Który nie pasuje" game view: "Rozwiąż na ekranie" opens the shown card on the whole screen, the child taps one
// picture per row (another tap in the row moves the ring, the same tap takes it off), ✓ checks the card against the
// answers, a wrong check outlines the wrong rows, a right one shows the praise and "Nowa karta". The arrow leaves at
// once on an empty or solved card and asks "Gra trwa. Wyjść?" during a game; Back does the same. The view has no text
// but the leave dialog. Layout on phones and tablets is phase 3 (odd-one-out-on-screen-layout.spec.ts).
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

async function generate(page: Page): Promise<void> {
  await page.goto("/odd-one-out");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Który nie pasuje" })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Który nie pasuje na ekranie" });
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

/** The answers of the rows, read from the board. The view never shows them. */
async function readAnswers(page: Page): Promise<number[]> {
  return game(page)
    .locator("[data-row]")
    .evaluateAll((rows) => rows.map((row) => Number(row.getAttribute("data-answer"))));
}

/** The number of pictures per row. */
async function rowLength(page: Page): Promise<number> {
  return game(page).locator('[data-picture-field^="0-"]').count();
}

/** Picks `picks[row]` in every row. */
async function pickAll(page: Page, picks: readonly number[]): Promise<void> {
  for (const [row, col] of picks.entries()) {
    await field(page, row, col).click();
  }
}

/** A wrong pick for a row: the first picture that is not the answer. */
function other(answer: number): number {
  return answer === 0 ? 1 : 0;
}

test("only the odd-one-out page has Rozwiąż na ekranie, and only once a card is shown", async ({ page }) => {
  await page.goto("/odd-one-out");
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
  const rows = await page.locator("svg[aria-label='Który nie pasuje'] [data-row]").count();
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

test("picking, moving and taking off, a wrong check outlines wrong rows only, a right check praises", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answers = await readAnswers(page);
  const check = game(page).getByRole("button", { name: "Sprawdź" });
  const target = answers[0] === 0 ? 1 : 0;

  // A tap picks and rings the picture; another tap in the row moves the ring; the same tap takes it off.
  await field(page, 0, target).click();
  await expect(rowOf(page, 0)).toHaveAttribute("data-pick", String(target));
  await expect(game(page).locator("[data-ring]")).toHaveCount(1);
  await field(page, 0, answers[0]).click();
  await expect(rowOf(page, 0)).toHaveAttribute("data-pick", String(answers[0]));
  await expect(game(page).locator("[data-ring]")).toHaveCount(1);
  await field(page, 0, answers[0]).click();
  await expect(rowOf(page, 0)).not.toHaveAttribute("data-pick");
  await expect(game(page).locator("[data-ring]")).toHaveCount(0);

  // ✓ waits for every row; rows 1 and 3 get a wrong picture.
  const wrongRows = [1, 3].filter((row) => row < answers.length);
  await pickAll(
    page,
    answers.map((answer, row) => (wrongRows.includes(row) ? other(answer) : answer)),
  );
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

  // Fixing one row removes its mark only.
  await field(page, wrongRows[0], answers[wrongRows[0]]).click();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(wrongRows.length - 1);
  await expect(check).toBeEnabled();
  for (const row of wrongRows.slice(1)) {
    await field(page, row, answers[row]).click();
  }
  await expect(game(page).locator("[data-wrong]")).toHaveCount(0);
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();

  // A solved card takes no more taps.
  await field(page, 0, other(answers[0])).click({ force: true });
  await expect(rowOf(page, 0)).toHaveAttribute("data-pick", String(answers[0]));

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-row][data-pick]")).toHaveCount(0);
});

test("the eraser takes a row's pick off whichever picture is tapped and stays picked until tapped again", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const eraser = game(page).getByRole("button", { name: "Gumka" });
  await expect(eraser).toHaveAttribute("aria-pressed", "false");

  await pickAll(page, [0, 0]);
  await expect(rowOf(page, 0)).toHaveAttribute("data-pick", "0");
  await eraser.click();
  await expect(eraser).toHaveAttribute("aria-pressed", "true");
  // The tapped picture need not be the picked one; a row without a pick stays empty.
  await field(page, 0, 1).click();
  await expect(rowOf(page, 0)).not.toHaveAttribute("data-pick");
  await field(page, 1, 1).click();
  await expect(rowOf(page, 1)).not.toHaveAttribute("data-pick");
  await expect(game(page).locator("[data-ring]")).toHaveCount(0);
  await expect(eraser).toHaveAttribute("aria-pressed", "true");

  // Put down, a tap picks again.
  await eraser.click();
  await field(page, 0, 1).click();
  await expect(rowOf(page, 0)).toHaveAttribute("data-pick", "1");
});

test("the keyboard: arrows move, 1-N pick, Backspace takes off, Enter checks and then lays out a new card", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answers = await readAnswers(page);
  const length = await rowLength(page);
  expect(length).toBeGreaterThanOrEqual(4);

  await game(page).press("ArrowDown");
  for (let row = 0; row < answers.length; row += 1) {
    if (row > 0) await game(page).press("ArrowDown");
    await game(page).press(String(answers[row] + 1));
    await expect(rowOf(page, row)).toHaveAttribute("data-pick", String(answers[row]));
  }
  await game(page).press("Backspace");
  await expect(rowOf(page, answers.length - 1)).not.toHaveAttribute("data-pick");
  await game(page).press("Enter");
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await game(page).press(String(answers[answers.length - 1] + 1));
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
  await expect(page).toHaveURL(/\/odd-one-out$/);

  await openGame(page);
  await field(page, 2, 1).click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);
  await expect(rowOf(page, 2)).toHaveAttribute("data-pick", "1");

  await page.goBack();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(storage);

  // No dead history entry: the next Back leaves the page.
  await page.goBack();
  await expect(page).not.toHaveURL(/\/odd-one-out$/);
});

test("a solved card leaves without asking", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await pickAll(page, await readAnswers(page));
  await game(page).getByRole("button", { name: "Sprawdź" }).click();
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
});

test("the game shows the card of the page: after Kolory changes the card, the view has the new one", async ({
  page,
}) => {
  await generate(page);
  const first = await cardKey(page);
  await page.getByRole("switch", { name: "Kolory" }).click();
  await expect.poll(() => cardKey(page)).not.toBe(first);
  const second = await cardKey(page);
  await openGame(page);
  await expect(game(page).locator("[data-card-key]")).toHaveAttribute("data-card-key", second);
});

test("the game view does not print; the card does", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-odd-one-out-play]")).toBeHidden();
  await expect(page.locator('svg[aria-label="Który nie pasuje"]')).toBeVisible();
});
