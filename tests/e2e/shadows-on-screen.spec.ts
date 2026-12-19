// Provenance: shadows-on-screen (S-65, phase 2; PRD US-48, FR-058)
// The "Cienie" game view: "Rozwiąż na ekranie" opens the shown card on the whole screen, the child taps a picture and
// then its shadow (or the other way round) and a line joins their dots. A tap on a dot with a line takes it off, another
// dot on the same side takes the selection, and a line to a dot that has one takes it over. ✓ checks the lines against
// the answer: a wrong check turns the wrong lines burgundy without showing the right pair, a right one shows the praise
// and "Nowa karta". The arrow leaves at once on an empty or solved card and asks "Gra trwa. Wyjść?" during a game.
// The view has no text but the leave dialog. Layout on phones and tablets is phase 3 (shadows-on-screen-layout.spec.ts).
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

type Side = "picture" | "shadow";

async function generate(page: Page): Promise<void> {
  await page.goto("/shadows");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Cienie" })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Cienie na ekranie" });
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function dot(page: Page, side: Side, row: number): Locator {
  return game(page).locator(`[data-dot="${side}-${row}"]`);
}

function line(page: Page, picture: number): Locator {
  return game(page).locator(`[data-line="${picture}"]`);
}

/** For every picture, the row of its shadow, read from the board. The view never shows it. */
async function readAnswer(page: Page): Promise<number[]> {
  return game(page)
    .locator('[data-dot^="picture-"]')
    .evaluateAll((fields) => fields.map((field) => Number(field.getAttribute("data-answer"))));
}

/** Draws a line from every picture to `links[picture]`. */
async function linkAll(page: Page, links: readonly number[]): Promise<void> {
  for (const [picture, shadow] of links.entries()) {
    await dot(page, "picture", picture).click();
    await dot(page, "shadow", shadow).click();
  }
}

/** The answer with the shadows of pictures 0 and 1 swapped. */
function swapped(answer: readonly number[]): number[] {
  return [answer[1], answer[0], ...answer.slice(2)];
}

test("the shadows page has Rozwiąż na ekranie only once a card is shown", async ({ page }) => {
  await page.goto("/shadows");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toBeEnabled();
});

test("the view covers the page, has no text, and shows the pictures and shadows of the card", async ({ page }) => {
  await generate(page);
  const key = await cardKey(page);
  const pairs = await page.locator("svg[aria-label='Cienie'] [data-picture]:not([data-shadow])").count();
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  await expect(game(page).locator('[data-dot^="picture-"]')).toHaveCount(pairs);
  await expect(game(page).locator('[data-dot^="shadow-"]')).toHaveCount(pairs);
  await expect(game(page).getByRole("button", { name: "Obrazek 1" })).toBeVisible();
  await expect(game(page).getByRole("button", { name: `Cień ${pairs}` })).toBeVisible();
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

test("two taps draw a line, a tap on a lined dot takes it off, the selection moves, a line takes another over", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const answer = await readAnswer(page);

  // Picture, then shadow.
  await dot(page, "picture", 0).click();
  await expect(dot(page, "picture", 0)).toHaveAttribute("aria-pressed", "true");
  await expect(game(page).locator("[data-selected]")).toHaveCount(1);
  await dot(page, "shadow", answer[0]).click();
  await expect(dot(page, "picture", 0)).toHaveAttribute("data-link", String(answer[0]));
  await expect(line(page, 0)).toHaveAttribute("stroke", "var(--primary)");
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);

  // A tap on the lined shadow takes the line off.
  await dot(page, "shadow", answer[0]).click();
  await expect(line(page, 0)).toHaveCount(0);
  await expect(dot(page, "picture", 0)).not.toHaveAttribute("data-link");

  // Shadow, then picture; the same dot again unselects; another shadow takes the selection.
  await dot(page, "shadow", answer[1]).click();
  await dot(page, "shadow", answer[1]).click();
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);
  await dot(page, "shadow", answer[0]).click();
  await dot(page, "shadow", answer[1]).click();
  await expect(dot(page, "shadow", answer[1])).toHaveAttribute("aria-pressed", "true");
  await expect(dot(page, "shadow", answer[0])).toHaveAttribute("aria-pressed", "false");
  await dot(page, "picture", 1).click();
  await expect(dot(page, "picture", 1)).toHaveAttribute("data-link", String(answer[1]));

  // A line from picture 0 to picture 1's shadow takes it over.
  await dot(page, "picture", 0).click();
  await dot(page, "shadow", answer[1]).click();
  await expect(dot(page, "picture", 0)).toHaveAttribute("data-link", String(answer[1]));
  await expect(dot(page, "picture", 1)).not.toHaveAttribute("data-link");
  await expect(game(page).locator("[data-line]")).toHaveCount(1);
});

test("the eraser cannot be picked without a line and puts itself down when the last line goes", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const eraser = game(page).getByRole("button", { name: "Gumka" });
  await expect(eraser).toBeDisabled();

  await linkAll(page, [answer[0]]);
  await expect(eraser).toBeEnabled();
  await eraser.click();
  await expect(eraser).toHaveAttribute("aria-pressed", "true");
  await dot(page, "picture", 0).click();
  await expect(line(page, 0)).toHaveCount(0);
  await expect(eraser).toHaveAttribute("aria-pressed", "false");
  await expect(eraser).toBeDisabled();
  await expect(eraser).not.toBeFocused();
});

test("the eraser takes a line off from either end, ignores a dot without a line and stays picked while a line is left", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const eraser = game(page).getByRole("button", { name: "Gumka" });
  await expect(eraser).toHaveAttribute("aria-pressed", "false");

  await linkAll(page, [answer[0], answer[1]]);
  await eraser.click();
  await expect(eraser).toHaveAttribute("aria-pressed", "true");

  // A dot without a line is not selected; either end of a line takes it off, and the eraser stays picked.
  await dot(page, "picture", 2).click();
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);
  await dot(page, "picture", 0).click();
  await expect(line(page, 0)).toHaveCount(0);
  await expect(eraser).toHaveAttribute("aria-pressed", "true");
  await dot(page, "shadow", answer[1]).click();
  await expect(line(page, 1)).toHaveCount(0);

  // The last line gone, the eraser is put down on its own and the next taps draw again.
  await expect(eraser).toHaveAttribute("aria-pressed", "false");
  await dot(page, "picture", 0).click();
  await dot(page, "shadow", answer[0]).click();
  await expect(dot(page, "picture", 0)).toHaveAttribute("data-link", String(answer[0]));
});

test("the eraser takes a line off where its middle is touched, and without the eraser the middle does nothing", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const eraser = game(page).getByRole("button", { name: "Gumka" });

  /** Taps the middle of the drawn line of `picture`, far from both of its dots. */
  async function tapMiddle(picture: number): Promise<void> {
    const box = await line(page, picture).boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.click((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) / 2);
  }

  // Pictures 0 and 1 to shadows 0 and 1: two parallel lines, so their middles never meet. (The answer would draw
  // crossing lines whenever the shadows of the two are swapped, and then both middles are the same point.)
  await linkAll(page, [0, 1]);

  // Without the eraser the middle of a line does nothing.
  await tapMiddle(0);
  await expect(line(page, 0)).toHaveCount(1);
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);
  await expect(game(page).locator("[data-line-hit]")).toHaveCount(0);

  // With it, the middle takes that line off and leaves the other; the eraser stays picked.
  await eraser.click();
  await expect(game(page).locator("[data-line-hit]")).toHaveCount(1);
  await tapMiddle(0);
  await expect(line(page, 0)).toHaveCount(0);
  await expect(line(page, 1)).toHaveCount(1);
  await expect(eraser).toHaveAttribute("aria-pressed", "true");
  await tapMiddle(1);
  await expect(game(page).locator("[data-line]")).toHaveCount(0);

  // The last line gone, the eraser is put down and the middle layer is gone.
  await expect(eraser).toHaveAttribute("aria-pressed", "false");
  await expect(game(page).locator("[data-line-hit]")).toHaveCount(0);
});

test("the eraser takes a line off when its tap lands in the field of a dot that has no line", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const pairs = await game(page).locator('[data-dot^="picture-"]').count();
  const eraser = game(page).getByRole("button", { name: "Gumka" });

  // Picture 0 to the last shadow: a line that runs down across the fields of the shadows between (4 rows or more).
  await linkAll(page, [pairs - 1]);
  const box = await line(page, 0).boundingBox();
  expect(box).not.toBeNull();
  const x = (box?.x ?? 0) + (box?.width ?? 0) * 0.8;
  const y = (box?.y ?? 0) + (box?.height ?? 0) * 0.8;

  // The point on the line, 80% of the way, lies in the field of a shadow row that has no line.
  const covering = await game(page)
    .locator('[data-dot^="shadow-"]')
    .evaluateAll(
      (fields, point) =>
        fields.findIndex((field) => {
          const rect = field.getBoundingClientRect();
          return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
        }),
      { x, y },
    );
  expect(covering).toBeGreaterThanOrEqual(0);
  expect(covering).not.toBe(pairs - 1);

  // Without the eraser that tap only selects the dot; with it, it takes the line off.
  await eraser.click();
  await page.mouse.click(x, y);
  await expect(line(page, 0)).toHaveCount(0);
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);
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
  await dot(page, "picture", last).click();
  await dot(page, "shadow", wrongLinks[last]).click();
  await expect(check).toBeEnabled();
  await check.click();

  // Pictures 0 and 1 have wrong lines; they stay where the child drew them (the right pair is not shown).
  await expect(game(page).locator("[data-line][data-wrong]")).toHaveCount(2);
  for (const picture of [0, 1]) {
    await expect(line(page, picture)).toHaveAttribute("stroke", "var(--destructive)");
    await expect(dot(page, "picture", picture)).toHaveAttribute("data-link", String(wrongLinks[picture]));
  }
  await expect(line(page, 2)).toHaveAttribute("stroke", "var(--primary)");
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  // Taking a wrong line off clears its mark only and turns ✓ back on once every picture has a line again.
  await dot(page, "picture", 0).click();
  await expect(game(page).locator("[data-line][data-wrong]")).toHaveCount(1);
  await expect(check).toBeDisabled();
  await dot(page, "picture", 0).click();
  await dot(page, "shadow", answer[0]).click();
  await expect(game(page).locator("[data-line][data-wrong]")).toHaveCount(0);
  await expect(dot(page, "picture", 1)).not.toHaveAttribute("data-link");
  await dot(page, "picture", 1).click();
  await dot(page, "shadow", answer[1]).click();
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();

  // A solved card takes no more taps.
  await dot(page, "picture", 0).click({ force: true });
  await expect(dot(page, "picture", 0)).toHaveAttribute("data-link", String(answer[0]));

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-line]")).toHaveCount(0);
});

test("the keyboard: arrows move, Space taps, Backspace takes off, Enter checks and then lays out a new card", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answer = await readAnswer(page);

  await game(page).press("ArrowDown");
  await expect(game(page).locator("[data-cursor]")).toHaveCount(1);
  for (const [picture, shadow] of answer.entries()) {
    // The cursor is on picture `picture`: tap it, go right, move to the shadow's row, tap, come back.
    await game(page).press(" ");
    await game(page).press("ArrowRight");
    for (let row = picture; row < shadow; row += 1) await game(page).press("ArrowDown");
    for (let row = picture; row > shadow; row -= 1) await game(page).press("ArrowUp");
    await game(page).press(" ");
    await expect(dot(page, "picture", picture)).toHaveAttribute("data-link", String(shadow));
    await game(page).press("ArrowLeft");
    for (let row = shadow; row < picture; row += 1) await game(page).press("ArrowDown");
    for (let row = shadow; row > picture; row -= 1) await game(page).press("ArrowUp");
    await game(page).press("ArrowDown");
  }
  // The cursor is on the last picture: Backspace takes its line off, so Enter does nothing.
  const last = answer.length - 1;
  await game(page).press("Backspace");
  await expect(dot(page, "picture", last)).not.toHaveAttribute("data-link");
  await game(page).press("Enter");
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await dot(page, "picture", last).click();
  await dot(page, "shadow", answer[last]).click();
  await game(page).press("Enter");
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  // Enter on a solved card lays out the next one.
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
  // A selected dot alone is not a game in progress.
  await dot(page, "picture", 0).click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await cardKey(page)).toBe(before);

  await openGame(page);
  await dot(page, "picture", 1).click();
  await dot(page, "shadow", 0).click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);
  await expect(dot(page, "picture", 1)).toHaveAttribute("data-link", "0");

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
  await expect(page.locator("[data-shadows-play]")).toBeHidden();
  await expect(page.locator('svg[aria-label="Cienie"]')).toBeVisible();
});
