// Provenance: compare-on-screen (S-61, phase 2; PRD US-44, FR-054)
// The "Kto ma więcej" game view: "Rozwiąż na ekranie" opens the shown card on the whole screen, the child puts a sign
// between the piles of each row (sign then rows as a stamp, or row then sign; the same sign again clears), ✓ checks
// the card against the answers, a wrong check outlines the wrong rows, a right one shows the praise and "Nowa karta".
// The arrow leaves at once on an empty or solved card and asks "Gra trwa. Wyjść?" during a game; Back does the same.
// The view has no text but the leave dialog. Layout on phones and tablets is phase 3 (money-on-screen-layout.spec.ts).
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

type Answer = "left" | "right" | "equal";
/** The palette order, left to right: "<", "=", ">". */
const PALETTE: readonly Answer[] = ["right", "equal", "left"];

async function generate(page: Page): Promise<void> {
  await page.goto("/money");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Kto ma więcej" })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Kto ma więcej na ekranie" });
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function field(page: Page, row: number): Locator {
  return game(page).locator(`[data-sign-field="${row}"]`);
}

function sign(page: Page, answer: Answer): Locator {
  return game(page).locator(`button[data-symbol="${PALETTE.indexOf(answer)}"]`);
}

function rowOf(page: Page, row: number): Locator {
  return game(page).locator(`[data-row="${row}"]`);
}

/** The answers of the rows, read from the board. The view never shows them. */
async function readAnswers(page: Page): Promise<Answer[]> {
  return game(page)
    .locator("[data-row]")
    .evaluateAll((rows) => rows.map((row) => row.getAttribute("data-answer") as Answer));
}

/** The wrong answer for a row: any sign but the right one. */
function other(answer: Answer): Answer {
  return PALETTE.find((candidate) => candidate !== answer) ?? "equal";
}

/** Fills every row with the right sign by stamp, one sign after another; `wrongRows` get a wrong one instead. */
async function fillByStamp(page: Page, answers: readonly Answer[], wrongRows: readonly number[] = []): Promise<void> {
  const target = answers.map((answer, row) => (wrongRows.includes(row) ? other(answer) : answer));
  for (const answer of PALETTE) {
    const rows = target.flatMap((value, row) => (value === answer ? [row] : []));
    if (rows.length === 0) continue;
    await sign(page, answer).click();
    for (const row of rows) {
      await field(page, row).click();
    }
    await sign(page, answer).click();
  }
}

test("only the money page has Rozwiąż na ekranie, and only once a card is shown", async ({ page }) => {
  await page.goto("/money");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toBeEnabled();

  await page.goto("/symmetry");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Drukuj" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
});

test("the view covers the page, has no text, and shows the same five rows", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  await expect(game(page).locator("[data-row]")).toHaveCount(5);
  await expect(game(page).locator("[data-pile]")).toHaveCount(10);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeDisabled();
  // Piles show numbers as SVG text; the view has no readable text of its own (the title is screen-reader only).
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

test("the eraser is a stamp that clears every tapped row, or the selected row once", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const answers = await readAnswers(page);
  const eraser = game(page).getByRole("button", { name: "Gumka" });
  await expect(eraser).toHaveAttribute("aria-pressed", "false");

  // Sign, then rows; then the eraser stamp clears the tapped rows and stays picked.
  await sign(page, answers[0]).click();
  await field(page, 0).click();
  await field(page, 1).click();
  await expect(rowOf(page, 0)).toHaveAttribute("data-sign", answers[0]);
  await eraser.click();
  await expect(eraser).toHaveAttribute("aria-pressed", "true");
  await expect(sign(page, answers[0])).toHaveAttribute("aria-pressed", "false");
  await field(page, 0).click();
  await field(page, 1).click();
  await expect(rowOf(page, 0)).not.toHaveAttribute("data-sign");
  await expect(rowOf(page, 1)).not.toHaveAttribute("data-sign");
  await expect(eraser).toHaveAttribute("aria-pressed", "true");
  await eraser.click();
  await expect(eraser).toHaveAttribute("aria-pressed", "false");

  // Row, then the eraser: the selected row is cleared once and the eraser is not left picked.
  await sign(page, answers[2]).click();
  await field(page, 2).click();
  await sign(page, answers[2]).click();
  await field(page, 2).click();
  await eraser.click();
  await expect(rowOf(page, 2)).not.toHaveAttribute("data-sign");
  await expect(eraser).toHaveAttribute("aria-pressed", "false");
});

test("both fill orders, clearing, a wrong check outlines wrong rows only, a right check praises", async ({ page }) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answers = await readAnswers(page);
  const check = game(page).getByRole("button", { name: "Sprawdź" });

  // Row, then sign: the sign goes into the selected row once; the same sign on the selected row again clears it.
  await field(page, 0).click();
  await sign(page, answers[0]).click();
  await expect(rowOf(page, 0)).toHaveAttribute("data-sign", answers[0]);
  await expect(game(page).locator('button[aria-pressed="true"]')).toHaveCount(0);
  await field(page, 0).click();
  await sign(page, answers[0]).click();
  await expect(rowOf(page, 0)).not.toHaveAttribute("data-sign");

  // Sign, then rows (stamp): a second tap on a stamped row clears it; the stamp keeps working.
  await sign(page, answers[0]).click();
  await expect(sign(page, answers[0])).toHaveAttribute("aria-pressed", "true");
  await field(page, 0).click();
  await expect(rowOf(page, 0)).toHaveAttribute("data-sign", answers[0]);
  await field(page, 0).click();
  await expect(rowOf(page, 0)).not.toHaveAttribute("data-sign");
  await sign(page, answers[0]).click();
  await expect(sign(page, answers[0])).toHaveAttribute("aria-pressed", "false");

  // Fill all rows, row 1 and row 3 wrong: ✓ is on only when every row has a sign.
  await fillByStamp(page, answers, [1, 3]);
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(2);
  await expect(rowOf(page, 1)).toHaveAttribute("data-wrong", "true");
  await expect(rowOf(page, 3).locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(rowOf(page, 0).locator("[data-wrong-mark]")).toHaveCount(0);
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  // Fixing one row removes its mark only.
  await field(page, 1).click();
  await sign(page, answers[1]).click();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(1);
  await expect(check).toBeEnabled();
  await field(page, 3).click();
  await sign(page, answers[3]).click();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(0);
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();
  // A solved card takes no more edits.
  await expect(sign(page, "equal")).toBeDisabled();

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-row][data-sign]")).toHaveCount(0);
});

test("the keyboard: arrows pick a row, 1-3 put < = >, Backspace clears, Enter checks and then lays out a new card", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answers = await readAnswers(page);

  await game(page).press("ArrowDown");
  for (let row = 0; row < answers.length; row += 1) {
    if (row > 0) await game(page).press("ArrowDown");
    await game(page).press(String(PALETTE.indexOf(answers[row]) + 1));
    await expect(rowOf(page, row)).toHaveAttribute("data-sign", answers[row]);
  }
  await game(page).press("Backspace");
  await expect(rowOf(page, answers.length - 1)).not.toHaveAttribute("data-sign");
  await game(page).press("Enter");
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await game(page).press(String(PALETTE.indexOf(answers[answers.length - 1]) + 1));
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
  await expect(page).toHaveURL(/\/money$/);

  await openGame(page);
  await field(page, 2).click();
  await sign(page, "equal").click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);
  await expect(rowOf(page, 2)).toHaveAttribute("data-sign", "equal");

  await page.goBack();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(storage);

  // No dead history entry: the next Back leaves the money page.
  await page.goBack();
  await expect(page).not.toHaveURL(/\/money$/);
});

test("a solved card leaves without asking", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const answers = await readAnswers(page);
  await fillByStamp(page, answers);
  await game(page).getByRole("button", { name: "Sprawdź" }).click();
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
});

test("the game view does not print; the card does", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-money-play]")).toBeHidden();
  await expect(page.locator('svg[aria-label="Kto ma więcej"]')).toBeVisible();
});
