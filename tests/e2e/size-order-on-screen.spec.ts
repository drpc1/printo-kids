// Provenance: size-order-on-screen (S-63, phase 5; PRD US-46, FR-056)
// The "Od najmniejszego" game view: "Rozwiąż na ekranie" opens the shown card on the whole screen, the child drags the
// pictures of a row and inserts them between the others (the rest shift), ✓ checks the card against the answers, a wrong
// check outlines the wrong rows, a right one shows the praise and "Nowa karta". The keyboard picks a picture up with
// Space and moves it with the arrows. The arrow leaves at once on an unmoved or solved card and asks "Gra trwa. Wyjść?"
// during a game; Back does the same. The view has no text but the leave dialog and no dots or answer fields. Layout on
// phones and tablets is size-order-on-screen-layout.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  // No settling animation, so a picture is where its box says it is the moment after a drop.
  await page.emulateMedia({ reducedMotion: "reduce" });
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

function field(page: Page, row: number, position: number): Locator {
  return game(page).locator(`[data-picture-field="${row}-${position}"]`);
}

function rowOf(page: Page, row: number): Locator {
  return game(page).locator(`[data-row="${row}"]`);
}

/** The right place of every picture, per row, indexed by the picture's number on the card. The view never shows it. */
async function readAnswers(page: Page): Promise<number[][]> {
  return game(page)
    .locator("[data-row]")
    .evaluateAll((rows) =>
      rows.map((row) => {
        const answers: number[] = [];
        for (const cell of Array.from(row.querySelectorAll("[data-picture-field]"))) {
          answers[Number(cell.getAttribute("data-picture-id"))] = Number(cell.getAttribute("data-answer"));
        }
        return answers;
      }),
    );
}

/** The pictures of a row (numbers on the card) as they stand on screen, left to right. */
async function readOrder(page: Page, row: number): Promise<number[]> {
  return rowOf(page, row)
    .locator("[data-picture-field]")
    .evaluateAll((cells) =>
      cells
        .map((cell) => ({
          position: Number((cell.getAttribute("data-picture-field") ?? "").split("-")[1]),
          picture: Number(cell.getAttribute("data-picture-id")),
        }))
        .sort((a, b) => a.position - b.position)
        .map(({ picture }) => picture),
    );
}

/** The order the pictures stand in once `from` is inserted at `to`, as the child expects it. */
function inserted(order: readonly number[], from: number, to: number): number[] {
  const list = [...order];
  const [picture] = list.splice(from, 1);
  list.splice(to, 0, picture);
  return list;
}

/** The pictures of a row in the order of their right places: the smallest first. */
function rightOrder(answer: readonly number[]): number[] {
  return answer
    .map((place, picture) => ({ place, picture }))
    .sort((a, b) => a.place - b.place)
    .map(({ picture }) => picture);
}

/** Drags the picture at position `from` of a row to the place of position `to`, `down` pixels lower than the row. */
async function drag(page: Page, row: number, from: number, to: number, down = 0): Promise<void> {
  const start = await field(page, row, from).boundingBox();
  const end = await field(page, row, to).boundingBox();
  if (start === null || end === null) {
    throw new Error("picture has no box");
  }
  const y = start.y + start.height / 2;
  await page.mouse.move(start.x + start.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(end.x + end.width / 2, y + down, { steps: 8 });
  await page.mouse.up();
}

/** Drags the pictures of a row, one insertion at a time, until they stand in `target`. */
async function arrange(page: Page, row: number, target: readonly number[]): Promise<void> {
  for (const [position, picture] of target.entries()) {
    const from = (await readOrder(page, row)).indexOf(picture);
    if (from !== position) {
      await drag(page, row, from, position);
    }
  }
  expect(await readOrder(page, row)).toEqual([...target]);
}

/** Puts every row in its right order; rows in `swap` end with their first two pictures swapped (a wrong row). */
async function solveAll(
  page: Page,
  answers: readonly (readonly number[])[],
  swap: readonly number[] = [],
): Promise<void> {
  for (const [row, answer] of answers.entries()) {
    await arrange(page, row, rightOrder(answer));
    if (swap.includes(row)) {
      await drag(page, row, 0, 1);
    }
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

test("the view covers the page, has no text, no dots and no answer fields, and shows the card's rows", async ({
  page,
}) => {
  await generate(page);
  const key = await cardKey(page);
  const rows = await page.locator(`svg[aria-label='${SHEET}'] [data-row]`).count();
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  await expect(game(page).locator("[data-row]")).toHaveCount(rows);
  await expect(game(page).locator("[data-card-key]")).toHaveAttribute("data-card-key", key);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeDisabled();
  await expect(game(page).locator("[data-dots], [data-answer-field], [data-place]")).toHaveCount(0);
  // The pictures start in the order of the card.
  const count = (await readOrder(page, 0)).length;
  expect(await readOrder(page, 0)).toEqual(Array.from({ length: count }, (_, index) => index));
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

test("a dragged picture is inserted between the others and the rest shift", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const start = await readOrder(page, 0);
  const last = start.length - 1;

  await drag(page, 0, 0, 2);
  const forward = inserted(start, 0, 2);
  expect(await readOrder(page, 0)).toEqual(forward);
  await drag(page, 0, last, 1);
  const back = inserted(forward, last, 1);
  expect(await readOrder(page, 0)).toEqual(back);
  // A picture in the middle goes to the front without disturbing the order of the others.
  await drag(page, 0, 2, 0);
  expect(await readOrder(page, 0)).toEqual(inserted(back, 2, 0));
  // The other rows stay as the card has them.
  expect(await readOrder(page, 1)).toEqual(start);
  await expect(game(page).locator("[data-dots], [data-answer-field]")).toHaveCount(0);
});

test("letting go in the same place, outside the row, or after a cancel changes nothing", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const start = await readOrder(page, 0);
  const check = game(page).getByRole("button", { name: "Sprawdź" });

  await drag(page, 0, 1, 1);
  expect(await readOrder(page, 0)).toEqual(start);
  // Two rows down is outside the row, however far along it the picture went.
  const row = await rowOf(page, 0).boundingBox();
  if (row === null) {
    throw new Error("row has no box");
  }
  await drag(page, 0, 0, 2, row.height * 2);
  expect(await readOrder(page, 0)).toEqual(start);

  // The system cancels a drag (a gesture takes the touch): the picture stays where it was.
  const from = await field(page, 0, 0).boundingBox();
  const to = await field(page, 0, 2).boundingBox();
  if (from === null || to === null) {
    throw new Error("picture has no box");
  }
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, from.y + from.height / 2, { steps: 6 });
  await game(page)
    .locator("[data-card-key]")
    .dispatchEvent("pointercancel", { pointerId: 1, pointerType: "mouse", isPrimary: true });
  await page.mouse.up();
  expect(await readOrder(page, 0)).toEqual(start);
  await expect(check).toBeDisabled();
});

test("✓ waits for a move in any row (not in every row); a wrong check outlines the wrong rows only, a right check praises", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answers = await readAnswers(page);
  const check = game(page).getByRole("button", { name: "Sprawdź" });
  const wrongRows = [1, 3].filter((row) => row < answers.length);

  // Every row but the last moved: ✓ is already on (a move in any row is enough); the last row is moved before checking.
  for (const [row, answer] of answers.entries()) {
    if (row < answers.length - 1) {
      await arrange(page, row, rightOrder(answer));
      if (wrongRows.includes(row)) {
        await drag(page, row, 0, 1);
      }
    }
  }
  await expect(check).toBeEnabled();
  const lastRow = answers.length - 1;
  await arrange(page, lastRow, rightOrder(answers[lastRow]));
  if (wrongRows.includes(lastRow)) {
    await drag(page, lastRow, 0, 1);
  }
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(wrongRows.length);
  for (const row of wrongRows) {
    await expect(rowOf(page, row)).toHaveAttribute("data-wrong", "true");
    await expect(rowOf(page, row).locator("[data-wrong-mark]")).toHaveCount(1);
    await expect(rowOf(page, row).locator("[data-wrong-mark]")).toHaveAttribute("stroke", "var(--destructive)");
    await expect(rowOf(page, row).locator("[data-wrong-mark]")).not.toHaveAttribute("stroke-dasharray", /.*/);
    // The next row is drawn later and has an opaque background: the outline must not reach into it (GitHub 579).
    if (row < answers.length - 1) {
      const markBottom = await rowOf(page, row)
        .locator("[data-wrong-mark]")
        .evaluate((mark) => mark.getBoundingClientRect().bottom);
      const nextTop = await rowOf(page, row + 1)
        .locator("rect")
        .first()
        .evaluate((rect) => rect.getBoundingClientRect().top);
      expect(markBottom).toBeLessThanOrEqual(nextTop + 0.01);
    }
  }
  await expect(rowOf(page, 0).locator("[data-wrong-mark]")).toHaveCount(0);
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  // Fixing a wrong row (swapping its first two pictures back) removes its mark only.
  for (const [index, row] of wrongRows.entries()) {
    await drag(page, row, 1, 0);
    expect(await readOrder(page, row)).toEqual(rightOrder(answers[row]));
    await expect(game(page).locator("[data-wrong]")).toHaveCount(wrongRows.length - index - 1);
  }
  await expect(check).toBeEnabled();
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();

  // A solved card takes no more drags.
  const solved = await readOrder(page, 0);
  await drag(page, 0, 0, 1).catch(() => undefined);
  expect(await readOrder(page, 0)).toEqual(solved);

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  const fresh = await readOrder(page, 0);
  expect(fresh).toEqual(Array.from({ length: fresh.length }, (_, index) => index));
});

test("the keyboard: arrows move the cursor, Space picks up and drops, arrows move the picture, Enter checks", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answers = await readAnswers(page);

  // Enter before anything was moved checks nothing.
  await game(page).press("Enter");
  await expect(game(page).locator("[data-wrong], [data-praise]")).toHaveCount(0);

  // The first arrow puts the cursor on the first picture; per row, each picture is picked up and carried to its place.
  await game(page).press("ArrowDown");
  await expect(game(page).locator("[data-cursor]")).toHaveCount(1);
  let at = 0;
  for (const [row, answer] of answers.entries()) {
    if (row > 0) {
      await game(page).press("ArrowDown");
    }
    for (const [position, picture] of rightOrder(answer).entries()) {
      const from = (await readOrder(page, row)).indexOf(picture);
      if (from === position) {
        continue;
      }
      while (at < from) {
        await game(page).press("ArrowRight");
        at += 1;
      }
      while (at > from) {
        await game(page).press("ArrowLeft");
        at -= 1;
      }
      await game(page).press(" ");
      await expect(field(page, row, from)).toHaveAttribute("data-lifted", "true");
      while (at > position) {
        await game(page).press("ArrowLeft");
        at -= 1;
      }
      await game(page).press(" ");
      await expect(game(page).locator("[data-lifted]")).toHaveCount(0);
    }
    expect(await readOrder(page, row)).toEqual(rightOrder(answer));
  }
  await game(page).press("Enter");
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  // Enter on a solved card lays out the next one.
  await game(page).press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeVisible();
});

test("leaving: the arrow leaves an unmoved card at once; during a game the arrow and Back ask first; Esc never leaves", async ({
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

  // Back on an unmoved card leaves at once.
  await openGame(page);
  await page.goBack();
  await expect(game(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/size-order$/);

  await openGame(page);
  await drag(page, 2, 0, 1);
  const moved = await readOrder(page, 2);
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);
  expect(await readOrder(page, 2)).toEqual(moved);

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
  await solveAll(page, await readAnswers(page));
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

test("the direction is shown once above the rows, the hand shows how to drag until the first touch and comes back in a new game (GitHub 658)", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);

  // One mark of three dots above the first row, growing from the left; none of it takes a touch.
  const mark = game(page).locator("[data-direction-mark]");
  await expect(mark).toHaveCount(1);
  const dots = mark.locator("circle");
  await expect(dots).toHaveCount(3);
  const radii = await dots.evaluateAll((circles) => circles.map((circle) => Number(circle.getAttribute("r"))));
  expect(radii).toEqual([...radii].sort((x, y) => x - y));
  expect(new Set(radii).size).toBe(3);
  const markBox = await mark.boundingBox();
  const firstRow = await rowOf(page, 0).boundingBox();
  if (markBox === null || firstRow === null) {
    throw new Error("no box");
  }
  expect(markBox.y + markBox.height).toBeLessThanOrEqual(firstRow.y + 0.5);
  await expect(mark).toHaveAttribute("aria-hidden", "true");
  await expect(mark).toHaveCSS("pointer-events", "none");

  // The hand is there from the start and keeps no answer: nothing moves and no row is marked.
  await expect(game(page).locator("[data-drag-hint]")).toHaveCount(1);
  await expect(game(page).locator("[data-drag-hint]")).toHaveAttribute("aria-hidden", "true");
  await expect(game(page).locator("[data-drag-hint]")).toHaveCSS("pointer-events", "none");
  await expect(game(page).locator("[data-wrong]")).toHaveCount(0);

  // A first touch on a picture takes it away, even when nothing is moved.
  const box = await field(page, 0, 0).boundingBox();
  if (box === null) {
    throw new Error("picture has no box");
  }
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(game(page).locator("[data-drag-hint]")).toHaveCount(0);
  await page.mouse.up();
  await expect(game(page).locator("[data-drag-hint]")).toHaveCount(0);

  // A new game (the view opened again) shows it again; a key takes it away too.
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  await openGame(page);
  await expect(game(page).locator("[data-drag-hint]")).toHaveCount(1);
  await game(page).press("ArrowDown");
  await expect(game(page).locator("[data-drag-hint]")).toHaveCount(0);
});

test("with reduced motion the hand stands still (GitHub 658)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await generate(page);
  await openGame(page);
  const hand = game(page).locator("[data-drag-hint] > g");
  await expect(hand).toHaveCount(1);
  await expect(hand).toHaveCSS("animation-name", "none");
});
