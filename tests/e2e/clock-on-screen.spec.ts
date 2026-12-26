// Provenance: clock-connect-on-screen (S-67, phase 2; PRD US-49, FR-060)
// The "Zegar" game view in the Połącz mode: "Rozwiąż na ekranie" opens the shown card on the whole screen, the child taps
// a dial and then its digital clock (or the other way round) and a line joins their dots; the rules of the line are the
// ones of "Cienie". Odczytaj has its own game (clock-read-on-screen.spec.ts), Dorysuj has none: the button is not there. ✓ checks the lines against the answer: a
// wrong check turns the wrong lines burgundy without showing the right pair, a right one shows the praise and "Nowa karta".
// The view has no text but the leave dialog and, with "24 h", the part of the day under a dial. Layout on phones and
// tablets is in clock-on-screen-layout.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

type Side = "dial" | "digital";

async function choose(page: Page, bar: string, option: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${option}` })).toBeVisible();
}

async function generate(page: Page, mode = "Połącz"): Promise<void> {
  await page.goto("/clock");
  await choose(page, "Tryb", mode);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Zegar" })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Zegar na ekranie" });
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function dot(page: Page, side: Side, row: number): Locator {
  return game(page).locator(`[data-dot="${side}-${row}"]`);
}

function line(page: Page, dial: number): Locator {
  return game(page).locator(`[data-line="${dial}"]`);
}

/** For every dial, the row of its digital clock, read from the board. The view never shows it. */
async function readAnswer(page: Page): Promise<number[]> {
  return game(page)
    .locator('[data-dot^="dial-"]')
    .evaluateAll((fields) => fields.map((field) => Number(field.getAttribute("data-answer"))));
}

async function linkAll(page: Page, links: readonly number[]): Promise<void> {
  for (const [dial, digital] of links.entries()) {
    await dot(page, "dial", dial).click();
    await dot(page, "digital", digital).click();
  }
}

/** The answer with the digital clocks of dials 0 and 1 swapped. */
function swapped(answer: readonly number[]): number[] {
  return [answer[1], answer[0], ...answer.slice(2)];
}

/** The text of the view outside the SVG and the screen-reader-only parts. */
function textOutsideBoard(view: Locator): Promise<string> {
  return view.evaluate((root) =>
    Array.from(root.querySelectorAll("*"))
      .filter((element) => !element.closest("svg") && !element.classList.contains("sr-only"))
      .flatMap((element) => Array.from(element.childNodes))
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent ?? "")
      .join("")
      .trim(),
  );
}

test("Rozwiąż na ekranie is in the Odczytaj and Połącz modes, and not in Dorysuj", async ({ page }) => {
  await page.goto("/clock");
  const play = page.getByRole("button", { name: "Rozwiąż na ekranie" });
  // Only once a card is shown.
  await expect(play).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(play).toBeEnabled();
  await play.click();
  await expect(page.locator("[data-clock-read-play]")).toBeVisible();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();

  await choose(page, "Tryb", "Połącz");
  await expect(play).toBeEnabled();
  await play.click();
  await expect(page.locator("[data-clock-play]")).toBeVisible();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();

  await choose(page, "Tryb", "Dorysuj");
  await expect(play).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(play).toHaveCount(0);
  // Back in Połącz the card is drawn anew and the button returns with it.
  await choose(page, "Tryb", "Połącz");
  await expect(play).toBeEnabled();
});

test("the view covers the page, has no text, and shows five dials and five digital clocks of the card", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  await expect(game(page).locator('[data-dot^="dial-"]')).toHaveCount(5);
  await expect(game(page).locator('[data-dot^="digital-"]')).toHaveCount(5);
  await expect(game(page).locator("[data-dial]")).toHaveCount(5);
  await expect(game(page).locator("[data-digital]")).toHaveCount(5);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeDisabled();
  expect(await textOutsideBoard(game(page))).toBe("");
  // Without "24 h" there is no part of the day either.
  await expect(game(page).locator("[data-part-of-day]")).toHaveCount(0);
  // The digital clocks stand in the card's order, as on paper.
  const onSheet = await page.locator('svg[aria-label="Zegar"] [data-digital]').allTextContents();
  const inGame = await game(page).locator("[data-digital]").allTextContents();
  expect(inGame).toEqual(onSheet);
});

test("with 24 h the part of the day stays under every dial", async ({ page }) => {
  await page.goto("/clock");
  await choose(page, "Tryb", "Połącz");
  await page.getByRole("switch", { name: "24 h" }).click();
  await page.getByRole("button", { name: "Generuj" }).click();
  await openGame(page);
  await expect(game(page).locator("[data-part-of-day]")).toHaveCount(5);
});

test("two taps draw a line, a tap on a lined dot takes it off, the selection moves, a line takes another over", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const answer = await readAnswer(page);

  await dot(page, "dial", 0).click();
  await expect(dot(page, "dial", 0)).toHaveAttribute("aria-pressed", "true");
  await expect(game(page).locator("[data-selected]")).toHaveCount(1);
  await dot(page, "digital", answer[0]).click();
  await expect(dot(page, "dial", 0)).toHaveAttribute("data-link", String(answer[0]));
  await expect(line(page, 0)).toHaveAttribute("stroke", "var(--primary)");
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);

  // A tap on the lined digital clock takes the line off.
  await dot(page, "digital", answer[0]).click();
  await expect(line(page, 0)).toHaveCount(0);

  // Digital clock, then dial; another digital clock takes the selection.
  await dot(page, "digital", answer[0]).click();
  await dot(page, "digital", answer[1]).click();
  await expect(dot(page, "digital", answer[1])).toHaveAttribute("aria-pressed", "true");
  await expect(dot(page, "digital", answer[0])).toHaveAttribute("aria-pressed", "false");
  await dot(page, "dial", 1).click();
  await expect(dot(page, "dial", 1)).toHaveAttribute("data-link", String(answer[1]));

  // A line from dial 0 to dial 1's digital clock takes it over.
  await dot(page, "dial", 0).click();
  await dot(page, "digital", answer[1]).click();
  await expect(dot(page, "dial", 0)).toHaveAttribute("data-link", String(answer[1]));
  await expect(dot(page, "dial", 1)).not.toHaveAttribute("data-link");
  await expect(game(page).locator("[data-line]")).toHaveCount(1);
});

test("the eraser takes a line off from either end and where the middle of the line is touched", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const eraser = game(page).getByRole("button", { name: "Gumka" });
  await expect(eraser).toBeDisabled();

  await linkAll(page, [answer[0], answer[1], answer[2]]);
  await expect(eraser).toBeEnabled();
  await eraser.click();
  await expect(eraser).toHaveAttribute("aria-pressed", "true");

  // A dot without a line is not selected; either end of a line takes it off.
  await dot(page, "dial", 4).click();
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);
  await dot(page, "dial", 0).click();
  await expect(line(page, 0)).toHaveCount(0);
  await dot(page, "digital", answer[1]).click();
  await expect(line(page, 1)).toHaveCount(0);

  // The middle of the last line takes it off.
  const box = await line(page, 2).boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) / 2);
  await expect(game(page).locator("[data-line]")).toHaveCount(0);
  // The last line gone, the eraser is put down on its own and cannot be picked again.
  await expect(eraser).toHaveAttribute("aria-pressed", "false");
  await expect(eraser).toBeDisabled();
  await expect(game(page).locator("[data-line-hit]")).toHaveCount(0);
});

test("✓ waits for every line, a wrong check turns wrong lines burgundy only, a right check praises", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const check = game(page).getByRole("button", { name: "Sprawdź" });

  const wrongLinks = swapped(answer);
  await linkAll(page, wrongLinks.slice(0, -1));
  await expect(check).toBeDisabled();
  const last = wrongLinks.length - 1;
  await dot(page, "dial", last).click();
  await dot(page, "digital", wrongLinks[last]).click();
  await expect(check).toBeEnabled();
  await check.click();

  await expect(game(page).locator("[data-line][data-wrong]")).toHaveCount(2);
  for (const dial of [0, 1]) {
    await expect(line(page, dial)).toHaveAttribute("stroke", "var(--destructive)");
    await expect(dot(page, "dial", dial)).toHaveAttribute("data-link", String(wrongLinks[dial]));
  }
  await expect(line(page, 2)).toHaveAttribute("stroke", "var(--primary)");
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  // Fix both wrong lines: take dial 0's off, draw it right, then dial 1's.
  await dot(page, "dial", 0).click();
  await dot(page, "dial", 0).click();
  await dot(page, "digital", answer[0]).click();
  await dot(page, "dial", 1).click();
  await dot(page, "digital", answer[1]).click();
  await expect(game(page).locator("[data-line][data-wrong]")).toHaveCount(0);
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();

  // A solved card takes no more taps.
  await dot(page, "dial", 0).click({ force: true });
  await expect(dot(page, "dial", 0)).toHaveAttribute("data-link", String(answer[0]));

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-line]")).toHaveCount(0);
});

test("the keyboard: arrows move, Space taps, Enter checks and then lays out a new card", async ({ page }) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answer = await readAnswer(page);

  await game(page).press("ArrowDown");
  await expect(game(page).locator("[data-cursor]")).toHaveCount(1);
  for (const [dial, digital] of answer.entries()) {
    await game(page).press(" ");
    await game(page).press("ArrowRight");
    for (let row = dial; row < digital; row += 1) await game(page).press("ArrowDown");
    for (let row = dial; row > digital; row -= 1) await game(page).press("ArrowUp");
    await game(page).press(" ");
    await expect(dot(page, "dial", dial)).toHaveAttribute("data-link", String(digital));
    await game(page).press("ArrowLeft");
    for (let row = digital; row < dial; row += 1) await game(page).press("ArrowDown");
    for (let row = digital; row > dial; row -= 1) await game(page).press("ArrowUp");
    await game(page).press("ArrowDown");
  }
  await game(page).press("Enter");
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  await game(page).press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
});

test("leaving: the arrow leaves an empty card at once; during a game the arrow and Back ask first", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  const storage = await page.evaluate(() => Object.keys(localStorage).sort());

  await openGame(page);
  // A selected dot alone is not a game in progress.
  await dot(page, "dial", 0).click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);

  await openGame(page);
  await dot(page, "dial", 1).click();
  await dot(page, "digital", 0).click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(dot(page, "dial", 1)).toHaveAttribute("data-link", "0");

  await page.goBack();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(storage);
  await expect(page.getByRole("button", { name: "Drukuj" })).toBeEnabled();
});

test("the game view does not print; the card does", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-clock-play]")).toBeHidden();
  await expect(page.locator('svg[aria-label="Zegar"]')).toBeVisible();
});
