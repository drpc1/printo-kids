// Provenance: math-crossword-on-screen (S-70, phase 2; PRD US-52, FR-063)
// The Krzyżówka matematyczna game view: "Rozwiąż na ekranie" opens the shown card on the whole screen, the child taps an
// empty field and writes a number with the digit keypad (at most three digits; the first digit replaces the number of a
// field selected again; the backspace removes the last digit; "gotowe" ends the entry), ✓ checks the card against its
// one solution, a wrong check marks the wrong fields without the right number, a right one shows the praise and
// "Nowa karta". The computer keyboard works like the keypad (digits, Backspace, Enter, arrows). "Pokaż rozwiązanie" on
// the page does not reach the view. Layout and zoom on phones and tablets are phase 3.
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

interface Blank {
  id: string;
  answer: string;
}

async function generate(page: Page): Promise<void> {
  await page.goto("/math-crossword");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Krzyżówka matematyczna" })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Krzyżówka matematyczna na ekranie" });
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function blank(page: Page, id: string): Locator {
  return game(page).locator(`[data-blank="${id}"]`);
}

function key(page: Page, name: string): Locator {
  return game(page).locator("[data-digit-keypad]").getByRole("button", { name, exact: true });
}

/** The empty fields in reading order with their answers, read from the board. The view never shows the answers. */
async function readBlanks(page: Page): Promise<Blank[]> {
  return game(page)
    .locator("[data-blank]")
    .evaluateAll((blanks) =>
      blanks
        .map((element) => ({
          id: element.getAttribute("data-blank") ?? "",
          answer: element.getAttribute("data-answer") ?? "",
          order: Number(/^Pole (\d+):/.exec(element.getAttribute("aria-label") ?? "")?.[1] ?? 0),
        }))
        .sort((a, b) => a.order - b.order)
        .map(({ id, answer }) => ({ id, answer })),
    );
}

/** Taps the digits of `value` on the keypad. */
async function typeOnKeypad(page: Page, value: string): Promise<void> {
  for (const digit of value) {
    await key(page, digit).click();
  }
}

/** Selects the field, writes `value` with the keypad and ends the entry with "gotowe". */
async function fill(page: Page, target: Blank, value = target.answer): Promise<void> {
  await blank(page, target.id).click();
  await typeOnKeypad(page, value);
  await key(page, "Gotowe").click();
}

/** A number other than the answer, as the child might write it. */
function wrongNumber(answer: string): string {
  return String(Number(answer) === 1 ? 2 : Number(answer) - 1);
}

test("Rozwiąż na ekranie waits for a card", async ({ page }) => {
  await page.goto("/math-crossword");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toBeEnabled();
});

test("the view covers the page, has no text, and shows the crossword with the keypad off until a field is selected", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  const blanks = await readBlanks(page);
  expect(blanks.length).toBeGreaterThan(0);
  // Given cells are drawn, not tappable; only empty fields are buttons on the board.
  await expect(game(page).locator("[data-given] text").first()).toBeAttached();
  await expect(game(page).locator('[data-given] [role="button"]')).toHaveCount(0);
  // The keypad: 0–9, the backspace and "gotowe", all off with no field selected; ✓ off.
  const keypad = game(page).locator("[data-digit-keypad] button");
  await expect(keypad).toHaveCount(12);
  for (const name of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "Cofnij", "Gotowe"]) {
    await expect(key(page, name)).toBeDisabled();
  }
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeDisabled();
  // No answer is written in an empty field.
  await expect(game(page).locator("[data-blank] text")).toHaveCount(0);
});

test("the keypad: three digits at most, a leading zero, replacing, the backspace, gotowe, a tap elsewhere", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const [first, second] = await readBlanks(page);
  expect(second).toBeDefined();

  await blank(page, first.id).click();
  await expect(blank(page, first.id)).toHaveAttribute("data-selected", "true");
  await expect(key(page, "Cofnij")).toBeDisabled();
  await typeOnKeypad(page, "0");
  await expect(blank(page, first.id)).toHaveAttribute("data-entry", "0");
  await typeOnKeypad(page, "7");
  await expect(blank(page, first.id)).toHaveAttribute("data-entry", "7");
  await typeOnKeypad(page, "12");
  await expect(blank(page, first.id)).toHaveAttribute("data-entry", "712");
  await expect(key(page, "5")).toBeDisabled();
  await expect(key(page, "Cofnij")).toBeEnabled();
  await key(page, "Cofnij").click();
  await expect(blank(page, first.id)).toHaveAttribute("data-entry", "71");

  // "Gotowe" ends the entry (↵, not the → of "Zegar", since it leads nowhere); the keypad goes off.
  await expect(key(page, "Gotowe").locator("svg.lucide-corner-down-left")).toBeVisible();
  await key(page, "Gotowe").click();
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);
  await expect(key(page, "1")).toBeDisabled();

  // Selected again: the first digit replaces the number, the next one appends.
  await blank(page, first.id).click();
  await expect(game(page).locator("[data-replace]")).toHaveCount(1);
  await typeOnKeypad(page, "4");
  await expect(blank(page, first.id)).toHaveAttribute("data-entry", "4");
  await typeOnKeypad(page, "2");
  await expect(blank(page, first.id)).toHaveAttribute("data-entry", "42");

  // Another empty field ends the entry and selects that one; the same field again unselects it.
  await blank(page, second.id).click();
  await expect(blank(page, second.id)).toHaveAttribute("data-selected", "true");
  await expect(blank(page, first.id)).not.toHaveAttribute("data-selected");
  await blank(page, second.id).click();
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);

  // A tap on a given cell ends the entry too.
  await blank(page, second.id).click();
  await game(page).locator("[data-given] text").first().click({ force: true });
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);
});

test("a wrong check marks the wrong field without the right number; fixing it and a right check praise", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const blanks = await readBlanks(page);
  const first = blanks[0];
  const check = game(page).getByRole("button", { name: "Sprawdź" });

  for (const [index, target] of blanks.entries()) {
    if (index === blanks.length - 1) {
      await expect(check).toBeDisabled();
    }
    await fill(page, target, index === 0 ? wrongNumber(target.answer) : target.answer);
  }
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-blank][data-wrong]")).toHaveCount(1);
  await expect(blank(page, first.id).locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(blank(page, first.id)).toHaveAttribute("data-entry", wrongNumber(first.answer));
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  // Fixing the field removes its mark; a right check praises.
  await fill(page, first);
  await expect(game(page).locator("[data-wrong]")).toHaveCount(0);
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();
  await expect(key(page, "1")).toBeDisabled();

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-blank][data-entry]")).toHaveCount(0);
});

test("the keyboard: arrows pick a field, digits write, Backspace erases, Enter ends the entry, checks and lays out a new card", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const blanks = await readBlanks(page);

  await game(page).press("ArrowRight");
  await expect(blank(page, blanks[0].id)).toHaveAttribute("data-selected", "true");
  for (const [index, target] of blanks.entries()) {
    if (index > 0) await game(page).press("ArrowRight");
    await expect(blank(page, target.id)).toHaveAttribute("data-selected", "true");
    for (const digit of target.answer) {
      await game(page).press(digit);
    }
    await expect(blank(page, target.id)).toHaveAttribute("data-entry", target.answer);
  }
  const last = blanks[blanks.length - 1];
  await game(page).press("Backspace");
  await expect(blank(page, last.id)).not.toHaveAttribute("data-entry", last.answer);
  // Enter with a field selected ends the entry; ✓ still waits for the field.
  await game(page).press("Enter");
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  // The first arrow selects the first field; the cursor stops at the last one.
  for (let step = 0; step <= blanks.length; step += 1) {
    await game(page).press("ArrowRight");
  }
  await expect(blank(page, last.id)).toHaveAttribute("data-selected", "true");
  // The field held a number when selected: the first digit replaces it.
  for (const digit of last.answer) {
    await game(page).press(digit);
  }
  await expect(blank(page, last.id)).toHaveAttribute("data-entry", last.answer);
  await game(page).press("Enter");
  await game(page).press("Enter");
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  await game(page).press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeVisible();
});

test("a key tapped with the mouse keeps the focus on the view, so Enter ends the entry instead of pressing it", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const [first] = await readBlanks(page);
  await blank(page, first.id).click();
  await key(page, "3").click();
  // The real keyboard, to whatever has the focus (`locator.press` would focus the view first).
  await page.keyboard.press("Enter");
  await expect(blank(page, first.id)).toHaveAttribute("data-entry", "3");
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);
});

test("Pokaż rozwiązanie on the page does not reach the view", async ({ page }) => {
  await generate(page);
  await page.getByRole("switch", { name: "Pokaż rozwiązanie" }).click();
  await expect(page.locator("[data-solution]")).toBeVisible();
  await openGame(page);
  await expect(game(page).locator("[data-blank] text")).toHaveCount(0);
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
  const blanks = await readBlanks(page);
  await fill(page, blanks[0]);
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);
  await expect(blank(page, blanks[0].id)).toHaveAttribute("data-entry", blanks[0].answer);

  await page.goBack();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(storage);

  await page.goBack();
  await expect(page).not.toHaveURL(/\/math-crossword$/);
});

test("the game view does not print; the card does, with its empty fields empty", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const [first] = await readBlanks(page);
  await fill(page, first);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-math-crossword-play]")).toBeHidden();
  const sheet = page.locator('svg[aria-label="Krzyżówka matematyczna"]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator("[data-solution]")).toHaveCount(0);
});
