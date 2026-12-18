// Provenance: coding-on-screen (S-68, phase 2; PRD US-50, FR-061)
// The "Kodowanie" game view: "Rozwiąż na ekranie" opens the shown card on the whole screen with the character on the
// start. Zapisz: the child puts arrows into the fields under the grid like symbols in sudoku (a stamp, or a field, then
// an arrow, after which the selection moves on to the next empty field); the example fields are given; on Poziom 4 a
// field takes a number and an arrow and is full only with both. ✓ waits for full fields; after a check the character
// walks the child's arrows step by step (phase 3: one step every 320 ms, the field of its step ringed, the fields, the
// palette and ✓ resting); a wrong check then frames one field and leaves the character where the arrows led it, a
// change of a field takes the frame and the walk off, a right check shows the praise and "Nowa karta" only once the
// character has arrived. With reduced motion the end of the walk shows at once. Wykonaj: the child taps the picture the
// arrows lead to; a wrong one is framed, to the right one the character walks and then it is praised. The keyboard
// writes arrows (Zapisz) or moves the pick (Wykonaj). The arrow leaves at once on empty fields and asks "Gra trwa.
// Wyjść?" during a game. The view has no text but "Start" on the board without a character and the leave dialog. The
// layout on phones and tablets is in coding-on-screen-layout.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

type Dir = "R" | "L" | "U" | "D";

interface Command {
  count: number;
  dir: Dir;
}

const SHEET = "Kodowanie";
const ARROW_LABELS: Record<Dir, string> = {
  R: "Strzałka w prawo",
  L: "Strzałka w lewo",
  U: "Strzałka w górę",
  D: "Strzałka w dół",
};
const ARROW_KEYS: Record<Dir, string> = { R: "ArrowRight", L: "ArrowLeft", U: "ArrowUp", D: "ArrowDown" };
const DELTA: Record<Dir, readonly [number, number]> = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };
/** A walk takes one step every 320 ms; the longest (Poziom 4, 24 steps) is under 9 s. */
const WALK_TIMEOUT = 15_000;

async function choose(page: Page, bar: string, option: string, shown: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${shown}` })).toBeVisible();
}

/** Opens the page, picks the level and the mode on the bar (Poziom 1 and Zapisz are the defaults) and generates. */
async function generate(page: Page, options: { level?: 4; wykonaj?: boolean } = {}): Promise<void> {
  await page.goto("/coding");
  if (options.level === 4) {
    await choose(page, "Poziom", "Poziom 4", "4");
  }
  if (options.wykonaj === true) {
    await choose(page, "Tryb", "Wykonaj", "Wykonaj");
  }
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: SHEET })).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Kodowanie na ekranie" });
}

function board(page: Page): Locator {
  return game(page).locator("svg[data-answer]");
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function field(page: Page, index: number): Locator {
  return game(page).locator(`[data-field="${index}"]`);
}

function target(page: Page, index: number): Locator {
  return game(page).locator(`[data-target="${index}"]`);
}

function walker(page: Page): Locator {
  return game(page).locator("[data-walker]");
}

function tool(page: Page, name: string): Locator {
  return game(page).getByRole("button", { name, exact: true });
}

function check(page: Page): Locator {
  return game(page).getByRole("button", { name: "Sprawdź" });
}

function praise(page: Page): Locator {
  return game(page).locator("[data-praise]");
}

/** Waits until the character has walked the whole check. */
async function walkDone(page: Page): Promise<void> {
  await expect(game(page)).toHaveAttribute("data-walk-done", "", { timeout: WALK_TIMEOUT });
  await expect(game(page)).not.toHaveAttribute("data-walking");
}

/** The card's commands, one per field, read from the board. The view never shows them. */
async function readAnswer(page: Page): Promise<Command[]> {
  const answer = (await board(page).getAttribute("data-answer")) ?? "";
  return answer.split(",").map((command) => ({ count: Number(command.slice(0, -1)), dir: command.slice(-1) as Dir }));
}

/** The first child field: the example fields before it are given. */
async function firstChildField(page: Page): Promise<number> {
  return game(page).locator("[data-field]:not([data-given])").first().getAttribute("data-field").then(Number);
}

/** Zapisz, Poziomy 1–3: puts the arrows in from the first child field (selected from the start), letting the selection move on. */
async function writeArrows(page: Page, dirs: readonly Dir[]): Promise<void> {
  await expect(field(page, await firstChildField(page))).toHaveAttribute("data-selected");
  for (const dir of dirs) {
    await tool(page, ARROW_LABELS[dir]).click();
  }
}

/** Where the card's arrows lead from the character's start cell, as "column,row". */
async function endOfArrows(page: Page): Promise<string> {
  const start = ((await walker(page).getAttribute("data-cell")) ?? "").split(",").map(Number);
  let [col, row] = start;
  for (const { count, dir } of await readAnswer(page)) {
    col += DELTA[dir][0] * count;
    row += DELTA[dir][1] * count;
  }
  return `${col},${row}`;
}

/** Wykonaj: the index of the picture at the end of the arrows. */
async function goalPicture(page: Page): Promise<number> {
  const cells = await game(page)
    .locator("[data-target]")
    .evaluateAll((targets) => targets.map((picture) => picture.getAttribute("data-cell")));
  const goal = cells.indexOf(await endOfArrows(page));
  expect(goal).toBeGreaterThanOrEqual(0);
  return goal;
}

test("the coding page has Rozwiąż na ekranie only once a card is shown", async ({ page }) => {
  await page.goto("/coding");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toBeEnabled();
});

test("the view covers the page, has no text, and shows the card with the example field given", async ({ page }) => {
  await generate(page);
  const key = await cardKey(page);
  const boxes = await page.locator(`svg[aria-label='${SHEET}'] g[data-answer-box]`).count();
  await openGame(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jak to działa" })).toHaveCount(0);
  await expect(board(page)).toHaveAttribute("data-card-key", key);
  const answer = await readAnswer(page);
  expect(answer).toHaveLength(boxes);
  await expect(game(page).locator("[data-field]")).toHaveCount(boxes);
  // Poziom 1: the first field is the example, given with the card's first arrow.
  await expect(field(page, 0)).toHaveAttribute("data-given");
  await expect(field(page, 0)).toHaveAttribute("data-dir", answer[0].dir);
  await expect(field(page, 1)).not.toHaveAttribute("data-given");
  await expect(field(page, 1)).not.toHaveAttribute("data-dir");
  await expect(field(page, 1)).toHaveAttribute("data-selected");
  await expect(game(page).locator("[data-field][data-selected]")).toHaveCount(1);
  await expect(walker(page)).toHaveCount(1);
  await expect(game(page).locator("[data-flag]")).toHaveCount(1);
  await expect(game(page).locator("[data-walk]")).toHaveCount(0);
  await expect(check(page)).toBeDisabled();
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

test("Zapisz, Poziom 1: the example field takes nothing, a stamp puts in and takes off, field then arrow moves on", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);

  // The example field neither takes the selection nor a stamp (it is disabled for assistive technology).
  await expect(field(page, 0)).toHaveAttribute("aria-disabled", "true");
  await field(page, 0).click({ force: true });
  await expect(field(page, 0)).not.toHaveAttribute("data-selected");
  // The first child field is selected from the start; a tap on it takes the selection off, so the palette stamps.
  await expect(field(page, 1)).toHaveAttribute("data-selected");
  await field(page, 1).click();
  await expect(field(page, 1)).not.toHaveAttribute("data-selected");
  const right = tool(page, ARROW_LABELS.R);
  await right.click();
  await expect(right).toHaveAttribute("aria-pressed", "true");
  const given = await field(page, 0).getAttribute("data-dir");
  await field(page, 0).click({ force: true });
  await expect(field(page, 0)).toHaveAttribute("data-dir", given ?? "");

  // The stamp puts its arrow in every tapped field; the same arrow again takes it off.
  await field(page, 1).click();
  await field(page, 2).click();
  await expect(field(page, 1)).toHaveAttribute("data-dir", "R");
  await expect(field(page, 2)).toHaveAttribute("data-dir", "R");
  await field(page, 2).click();
  await expect(field(page, 2)).not.toHaveAttribute("data-dir");

  // The eraser stamp clears a field.
  const eraser = tool(page, "Gumka");
  await eraser.click();
  await expect(eraser).toHaveAttribute("aria-pressed", "true");
  await expect(right).toHaveAttribute("aria-pressed", "false");
  await field(page, 1).click();
  await expect(field(page, 1)).not.toHaveAttribute("data-dir");
  await eraser.click();
  await expect(eraser).toHaveAttribute("aria-pressed", "false");

  // Field, then arrow: the arrow goes in once and the selection moves on to the next empty field.
  await field(page, 1).click();
  await expect(field(page, 1)).toHaveAttribute("data-selected");
  await tool(page, ARROW_LABELS.D).click();
  await expect(field(page, 1)).toHaveAttribute("data-dir", "D");
  await expect(field(page, 1)).not.toHaveAttribute("data-selected");
  await expect(field(page, 2)).toHaveAttribute("data-selected");
  await expect(tool(page, ARROW_LABELS.D)).toHaveAttribute("aria-pressed", "false");
});

test("Zapisz, Poziom 4: a field takes a number and an arrow, each by stamp or after the field, and is full with both", async ({
  page,
}) => {
  await generate(page, { level: 4 });
  await openGame(page);
  await expect(game(page).locator("[data-field][data-given]")).toHaveCount(2);
  await expect(field(page, 1)).toHaveAttribute("data-count");
  await expect(field(page, 2)).toHaveAttribute("data-selected");
  await field(page, 2).click();

  // A number stamp sets only the number; the same number again takes it off.
  const three = tool(page, "3");
  await three.click();
  await expect(three).toHaveAttribute("aria-pressed", "true");
  await field(page, 2).click();
  await expect(field(page, 2)).toHaveAttribute("data-count", "3");
  await expect(field(page, 2)).not.toHaveAttribute("data-dir");
  await field(page, 2).click();
  await expect(field(page, 2)).not.toHaveAttribute("data-count");
  await field(page, 2).click();
  await three.click();
  await expect(three).toHaveAttribute("aria-pressed", "false");

  // Field, then a number keeps the selection; the arrow fills the field and the selection moves on.
  await field(page, 3).click();
  await tool(page, "4").click();
  await expect(field(page, 3)).toHaveAttribute("data-count", "4");
  await expect(field(page, 3)).toHaveAttribute("data-selected");
  await tool(page, ARROW_LABELS.L).click();
  await expect(field(page, 3)).toHaveAttribute("data-dir", "L");
  await expect(field(page, 3)).not.toHaveAttribute("data-selected");
  await expect(field(page, 4)).toHaveAttribute("data-selected");

  // A digit key writes the number into the selected field.
  await game(page).press("7");
  await expect(field(page, 4)).toHaveAttribute("data-count", "7");
  await expect(field(page, 4)).toHaveAttribute("data-selected");

  // Field 2 has a number but no arrow: not full, so ✓ stays off.
  await expect(check(page)).toBeDisabled();
});

test("✓ waits for full fields; a wrong check frames a field, a change takes it off, a right check praises", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const start = await walker(page).getAttribute("data-cell");
  const first = await firstChildField(page);
  const dirs = answer.slice(first).map((command) => command.dir);
  const last = answer.length - 1;
  const wrongDir = (["R", "L", "U", "D"] as const).find((dir) => dir !== answer[last].dir) ?? "R";

  await writeArrows(page, dirs.slice(0, -1));
  await expect(check(page)).toBeDisabled();
  await tool(page, ARROW_LABELS[wrongDir]).click();
  await expect(check(page)).toBeEnabled();
  await check(page).click();
  await walkDone(page);

  // Only the changed field is framed; the character stands where the arrows led it; no praise.
  await expect(game(page).locator("[data-field][data-wrong]")).toHaveCount(1);
  await expect(field(page, last)).toHaveAttribute("data-wrong");
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(game(page).locator("[data-walk]")).toHaveCount(1);
  await expect(walker(page)).not.toHaveAttribute("data-cell", start ?? "");
  await expect(check(page)).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  // The framed field is selected, so the child writes straight over it.
  await expect(field(page, last)).toHaveAttribute("data-selected");

  // A change of a field takes the frame and the walk off and puts the character back on the start.
  await tool(page, ARROW_LABELS[answer[last].dir]).click();
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(0);
  await expect(game(page).locator("[data-field][data-wrong]")).toHaveCount(0);
  await expect(game(page).locator("[data-walk]")).toHaveCount(0);
  await expect(walker(page)).toHaveAttribute("data-cell", start ?? "");

  await check(page).click();
  await walkDone(page);
  await expect(praise(page)).toBeAttached();
  await expect(game(page).locator("[data-wrong-tail]")).toHaveCount(0);
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();

  // A solved card takes no more taps.
  await field(page, last).click({ force: true });
  await expect(field(page, last)).toHaveAttribute("data-dir", answer[last].dir);

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-walk]")).toHaveCount(0);
});

test("after a wrong check the framed field is selected and each arrow goes over the next field", async ({ page }) => {
  await generate(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const first = await firstChildField(page);
  const wrongDir = (["R", "L", "U", "D"] as const).find((dir) => dir !== answer[first].dir) ?? "R";
  await writeArrows(page, [wrongDir, ...answer.slice(first + 1).map((command) => command.dir)]);
  await check(page).click();
  await walkDone(page);

  const framed = Number(await game(page).locator("[data-field][data-wrong]").getAttribute("data-field"));
  await expect(field(page, framed)).toHaveAttribute("data-selected");
  // From the frame on the child writes every field again, full or not, and the selection follows.
  for (let index = framed; index < answer.length; index += 1) {
    await expect(field(page, index)).toHaveAttribute("data-selected");
    await tool(page, ARROW_LABELS[answer[index].dir]).click();
    await expect(field(page, index)).toHaveAttribute("data-dir", answer[index].dir);
  }
  await expect(game(page).locator("[data-field][data-selected]")).toHaveCount(0);
  // When the wrong first arrow led the character into an obstacle later on, the frame is on a later field and the
  // first one is still wrong.
  if (framed > first) {
    await field(page, first).click();
    await tool(page, ARROW_LABELS[answer[first].dir]).click();
  }
  await check(page).click();
  await walkDone(page);
  await expect(praise(page)).toBeAttached();
});

test("Wykonaj: every field is given, a wrong picture is framed, the right one is praised", async ({ page }) => {
  await generate(page, { wykonaj: true });
  await openGame(page);
  const answer = await readAnswer(page);
  await expect(game(page).locator("[data-field][data-given]")).toHaveCount(answer.length);
  await expect(game(page).locator("[data-target]")).toHaveCount(3);
  await expect(tool(page, "Gumka")).toHaveCount(0);
  await expect(check(page)).toBeDisabled();
  const goal = await goalPicture(page);
  const wrong = (goal + 1) % 3;

  // A tap picks, another picture takes the pick, the same picture takes it off.
  await target(page, goal).click();
  await target(page, wrong).click();
  await expect(target(page, wrong)).toHaveAttribute("data-picked");
  await expect(target(page, goal)).not.toHaveAttribute("data-picked");
  await check(page).click();
  await expect(target(page, wrong)).toHaveAttribute("data-wrong");
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await target(page, wrong).click();
  await expect(target(page, wrong)).not.toHaveAttribute("data-picked");
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(0);
  await expect(check(page)).toBeDisabled();

  await target(page, goal).click();
  await check(page).click();
  await walkDone(page);
  await expect(praise(page)).toBeAttached();
  await expect(walker(page)).toHaveAttribute("data-cell", (await target(page, goal).getAttribute("data-cell")) ?? "");
});

test("the walk: after ✓ the character walks step by step while the view rests; the frame or the praise come at the end", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const start = (await walker(page).getAttribute("data-cell")) ?? "";
  const flag = await endOfArrows(page);
  const first = await firstChildField(page);
  const last = answer.length - 1;
  const wrongDir = (["R", "L", "U", "D"] as const).find((dir) => dir !== answer[last].dir) ?? "R";
  await writeArrows(page, [...answer.slice(first, -1).map((command) => command.dir), wrongDir]);
  const view = game(page);

  // A wrong check: the character sets off from the start, the field of its step is ringed.
  await check(page).click();
  await expect(view).toHaveAttribute("data-walking");
  await expect(view).not.toHaveAttribute("data-walk-done");
  await expect(view.locator("[data-field][data-current]")).toHaveCount(1);
  await expect(walker(page)).not.toHaveAttribute("data-cell", start);
  // While it walks there is no frame, ✓ and the palette are off, and a field takes no tap.
  await expect(view.locator("[data-wrong-mark]")).toHaveCount(0);
  // The framed field is already selected, but the selection does not show until the walk ends.
  await expect(view.locator("[data-field][data-selected]")).toHaveCount(0);
  await expect(check(page)).toBeDisabled();
  await expect(tool(page, ARROW_LABELS.R)).toBeDisabled();
  await field(page, first).click({ force: true });
  await expect(field(page, first)).not.toHaveAttribute("data-selected");
  await expect(view).toHaveAttribute("data-walking");

  // At the end the frame is on the changed field and the ring is gone.
  await walkDone(page);
  await expect(field(page, last)).toHaveAttribute("data-wrong");
  await expect(view.locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(view.locator("[data-field][data-current]")).toHaveCount(0);
  await expect(field(page, last)).toHaveAttribute("data-selected");
  await expect(praise(page)).toHaveCount(0);

  // A right check: no praise on the way, the praise once the character stands on the flag.
  await tool(page, ARROW_LABELS[answer[last].dir]).click();
  await expect(walker(page)).toHaveAttribute("data-cell", start);
  await check(page).click();
  await expect(view).toHaveAttribute("data-walking");
  await expect(praise(page)).toHaveCount(0);
  await expect(view.getByRole("button", { name: "Nowa karta" })).toHaveCount(0);
  await walkDone(page);
  await expect(walker(page)).toHaveAttribute("data-cell", flag);
  await expect(praise(page)).toBeAttached();
});

test("with reduced motion the end of the walk shows at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await generate(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const flag = await endOfArrows(page);
  const first = await firstChildField(page);
  // Records whether the view is ever marked as walking.
  await game(page).evaluate((view) => {
    view.setAttribute("data-test-walked", "no");
    new MutationObserver(() => {
      if (view.hasAttribute("data-walking")) {
        view.setAttribute("data-test-walked", "yes");
      }
    }).observe(view, { attributes: true, attributeFilter: ["data-walking"] });
  });

  await writeArrows(
    page,
    answer.slice(first).map((command) => command.dir),
  );
  await check(page).click();
  await expect(game(page)).toHaveAttribute("data-walk-done");
  await expect(walker(page)).toHaveAttribute("data-cell", flag);
  await expect(praise(page)).toBeAttached();
  await expect(game(page)).toHaveAttribute("data-test-walked", "no");
  await expect(game(page)).not.toHaveAttribute("data-walking");
});

test("Wykonaj: after a right pick the character walks to the picture, then the praise comes", async ({ page }) => {
  await generate(page, { wykonaj: true });
  await openGame(page);
  const goal = await goalPicture(page);
  const start = (await walker(page).getAttribute("data-cell")) ?? "";
  const goalCell = (await target(page, goal).getAttribute("data-cell")) ?? "";

  await target(page, goal).click();
  await check(page).click();
  await expect(game(page)).toHaveAttribute("data-walking");
  await expect(walker(page)).not.toHaveAttribute("data-cell", start);
  await expect(praise(page)).toHaveCount(0);
  await walkDone(page);
  await expect(walker(page)).toHaveAttribute("data-cell", goalCell);
  await expect(praise(page)).toBeAttached();
});

test("the keyboard in Zapisz: arrows write, digits on Poziom 1 do nothing, Backspace clears, Enter checks", async ({
  page,
}) => {
  await generate(page);
  const before = await cardKey(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const first = await firstChildField(page);
  const view = game(page);

  // The first empty field is selected from the start: an arrow goes into it, and the selection moves on.
  await view.press(ARROW_KEYS[answer[first].dir]);
  await expect(field(page, first)).toHaveAttribute("data-dir", answer[first].dir);
  await expect(field(page, first + 1)).toHaveAttribute("data-selected");
  await view.press("3");
  await expect(field(page, first + 1)).not.toHaveAttribute("data-dir");
  await expect(field(page, first + 1)).not.toHaveAttribute("data-count", "3");
  // Backspace with no field selected clears the last field the child filled and selects it.
  await field(page, first + 1).click();
  await expect(field(page, first + 1)).not.toHaveAttribute("data-selected");
  await view.press("Backspace");
  await expect(field(page, first)).not.toHaveAttribute("data-dir");
  await expect(field(page, first)).toHaveAttribute("data-selected");
  for (const { dir } of answer.slice(first)) {
    await view.press(ARROW_KEYS[dir]);
  }
  await expect(field(page, answer.length - 1)).toHaveAttribute("data-dir", answer[answer.length - 1].dir);
  await view.press("Enter");
  await walkDone(page);
  await expect(view.getByRole("button", { name: "Nowa karta" })).toBeVisible();
  // Enter on a solved card lays out the next one.
  await view.press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(check(page)).toBeVisible();
});

test("the keyboard in Wykonaj: arrows move the pick through the pictures, Enter checks", async ({ page }) => {
  await generate(page, { wykonaj: true });
  await openGame(page);
  const goal = await goalPicture(page);
  const view = game(page);

  await view.press("ArrowRight");
  await expect(target(page, 0)).toHaveAttribute("data-picked");
  for (let index = 0; index < goal; index += 1) {
    await view.press("ArrowRight");
  }
  await expect(target(page, goal)).toHaveAttribute("data-picked");
  await view.press("Enter");
  await walkDone(page);
  await expect(praise(page)).toBeAttached();
});

test("leaving: the arrow leaves empty fields at once; during a game the arrow and Back ask first", async ({ page }) => {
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
  await tool(page, ARROW_LABELS.R).click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(ask).toHaveCount(0);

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
  await expect(page.locator("[data-coding-play]")).toBeHidden();
  await expect(page.locator(`svg[aria-label="${SHEET}"]`)).toBeVisible();
});
