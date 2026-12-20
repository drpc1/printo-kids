// Provenance: coding-on-screen (S-68, phase 2; PRD US-50, FR-061), gh657-kodowanie-wykonaj-droga (phase 2)
// The "Kodowanie" game view: "Rozwiąż na ekranie" opens the shown card on the whole screen with the character on the
// start. Zapisz: the child puts arrows into the fields under the grid like symbols in sudoku (a stamp, or a field, then
// an arrow, after which the selection moves on to the next empty field); the example fields are given; on Poziom 4 a
// field takes a number and an arrow and is full only with both. ✓ waits for full fields; a check does not move the
// character (GitHub 659): a wrong check frames every field unlike the card's command and selects the first of them,
// writing an arrow into a wrong field moves the selection to the next wrong one, a change of a field takes only that
// field's frame off, a right check shows the praise and "Nowa karta". Wykonaj (GitHub 657): every field is given; the
// child leads the character over the grid by tapping cells or with the mouse; a cell next to the end of the route, free
// and not visited, extends it up to the card's number of steps, an earlier cell cuts it, the fields light up with the
// steps made; ✓ waits for every step; a wrong route frames its first cell off the card's path and turns the rest of it
// burgundy without showing the right one, the card's own path is praised at once. Without a character the "Start"
// circle stays and only the line moves. The keyboard writes arrows (Zapisz) or leads the route (Wykonaj). The arrow
// leaves at once on empty fields and asks "Gra trwa. Wyjść?" during a game. The view has no text but "Start" on the
// board without a character and the leave dialog. The layout on phones and tablets is in
// coding-on-screen-layout.spec.ts.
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
/** A Zapisz check replays the walk at 320 ms a step; Poziom 4 has up to 22 steps. */
const WALK_TIMEOUT = 15_000;
const ARROW_LABELS: Record<Dir, string> = {
  R: "Strzałka w prawo",
  L: "Strzałka w lewo",
  U: "Strzałka w górę",
  D: "Strzałka w dół",
};
const ARROW_KEYS: Record<Dir, string> = { R: "ArrowRight", L: "ArrowLeft", U: "ArrowUp", D: "ArrowDown" };
const DELTA: Record<Dir, readonly [number, number]> = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };

type Cell = readonly [number, number];

async function choose(page: Page, bar: string, option: string, shown: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${shown}` })).toBeVisible();
}

/** Opens the page, picks the level and the mode on the bar (Poziom 1 and Zapisz are the defaults) and generates. */
async function generate(page: Page, options: { level?: 4; wykonaj?: boolean; character?: string } = {}): Promise<void> {
  await page.goto("/coding");
  if (options.character !== undefined) {
    await page.getByRole("button", { name: /^Postać:/ }).click();
    await page.getByRole("button", { name: options.character }).click();
  }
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

function walker(page: Page): Locator {
  return game(page).locator("[data-walker]");
}

function tool(page: Page, name: string): Locator {
  return game(page).getByRole("button", { name, exact: true });
}

function check(page: Page): Locator {
  return game(page).getByRole("button", { name: "Sprawdź" });
}

/** Presses ✓ and waits for the end of the walk (a Wykonaj check has none): only then the frames and the praise show. */
async function runCheck(page: Page): Promise<void> {
  await check(page).click();
  await expect(game(page)).toHaveAttribute("data-walk-done", "", { timeout: WALK_TIMEOUT });
  await expect(game(page)).not.toHaveAttribute("data-walking");
}

function praise(page: Page): Locator {
  return game(page).locator("[data-praise]");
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

function parseCell(text: string | null): Cell {
  const [col, row] = (text ?? "").split(",").map(Number);
  return [col, row];
}

function cellButton(page: Page, [col, row]: Cell): Locator {
  return game(page).locator(`[role="button"][data-cell="${col},${row}"]`);
}

/** The start cell: where the character (or the "Start" circle) stands before the child moves it. */
async function startCell(page: Page): Promise<Cell> {
  return parseCell(await walker(page).getAttribute("data-cell"));
}

/** The cells of the card's own path from the start, one per step: the commands expanded. */
function cardPath(start: Cell, answer: readonly Command[]): Cell[] {
  const cells: Cell[] = [start];
  for (const { count, dir } of answer) {
    for (let step = 0; step < count; step += 1) {
      const [col, row] = cells[cells.length - 1];
      cells.push([col + DELTA[dir][0], row + DELTA[dir][1]]);
    }
  }
  return cells;
}

/** How many of the first fields the route has done after `steps` steps: a "3 →" field after its third step. */
function doneAfter(answer: readonly Command[], steps: number): number {
  let left = steps;
  let done = 0;
  for (const { count } of answer) {
    if (left < count) {
      break;
    }
    left -= count;
    done += 1;
  }
  return done;
}

interface Grid {
  cols: number;
  rows: number;
  blocked: Set<string>;
}

/** The grid of the board, read from its cell buttons: obstacles are the disabled ones. */
async function readGrid(page: Page): Promise<Grid> {
  const cells = await game(page)
    .locator('[role="button"][data-cell]')
    .evaluateAll((buttons) =>
      buttons.map((button) => ({
        cell: button.getAttribute("data-cell") ?? "",
        blocked: button.hasAttribute("aria-disabled"),
      })),
    );
  const parsed = cells.map((entry) => parseCell(entry.cell));
  return {
    cols: Math.max(...parsed.map(([col]) => col)) + 1,
    rows: Math.max(...parsed.map(([, row]) => row)) + 1,
    blocked: new Set(cells.filter((entry) => entry.blocked).map((entry) => entry.cell)),
  };
}

/** A route of `steps` steps from `start` over free cells, none twice, that is not `path` (depth first). */
function otherRoute(grid: Grid, start: Cell, steps: number, path: readonly Cell[]): Cell[] {
  const route: Cell[] = [start];
  const seen = new Set([start.join(",")]);
  const walk = (): boolean => {
    if (route.length === steps + 1) {
      return route.some((cell, index) => cell.join(",") !== path[index].join(","));
    }
    const [col, row] = route[route.length - 1];
    for (const dir of ["R", "D", "L", "U"] as const) {
      const next: Cell = [col + DELTA[dir][0], row + DELTA[dir][1]];
      const key = next.join(",");
      if (next[0] < 0 || next[1] < 0 || next[0] >= grid.cols || next[1] >= grid.rows) {
        continue;
      }
      if (grid.blocked.has(key) || seen.has(key)) {
        continue;
      }
      route.push(next);
      seen.add(key);
      if (walk()) {
        return true;
      }
      route.pop();
      seen.delete(key);
    }
    return false;
  };
  expect(walk(), "a route of the card's length other than its path").toBe(true);
  return route;
}

async function tapCells(page: Page, cells: readonly Cell[]): Promise<void> {
  for (const cell of cells) {
    await cellButton(page, cell).click();
  }
}

async function expectRoute(page: Page, cells: readonly Cell[]): Promise<void> {
  const onRoute = await game(page)
    .locator("[data-on-route]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-cell")));
  expect(onRoute.sort()).toEqual(cells.map((cell) => cell.join(",")).sort());
}

/** The centre of a cell on the screen. */
async function cellCentre(page: Page, cell: Cell): Promise<{ x: number; y: number }> {
  const box = await cellButton(page, cell).boundingBox();
  expect(box).not.toBeNull();
  return { x: (box?.x ?? 0) + (box?.width ?? 0) / 2, y: (box?.y ?? 0) + (box?.height ?? 0) / 2 };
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
  await expect(game(page).locator("[data-route]")).toHaveCount(0);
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

test("✓ waits for full fields; a wrong check frames the wrong field, a change takes its frame off, a right check praises", async ({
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
  await runCheck(page);

  // Only the changed field is framed, after the walk; no praise.
  await expect(game(page).locator("[data-field][data-wrong]")).toHaveCount(1);
  await expect(field(page, last)).toHaveAttribute("data-wrong");
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(1);
  // The walk stays drawn as a line (this game has no character, so the "Start" circle stays on the start).
  await expect(game(page).locator("[data-route]")).toHaveCount(1);
  await expect(walker(page)).toHaveAttribute("data-cell", start ?? "");
  await expect(check(page)).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  // The framed field is selected, so the child writes straight over it.
  await expect(field(page, last)).toHaveAttribute("data-selected");

  // A change of a field takes its frame off.
  await tool(page, ARROW_LABELS[answer[last].dir]).click();
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(0);
  await expect(game(page).locator("[data-field][data-wrong]")).toHaveCount(0);
  await expect(walker(page)).toHaveAttribute("data-cell", start ?? "");

  await runCheck(page);
  await expect(praise(page)).toBeAttached();
  await expect(walker(page)).toHaveAttribute("data-cell", start ?? "");
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();

  // A solved card takes no more taps.
  await field(page, last).click({ force: true });
  await expect(field(page, last)).toHaveAttribute("data-dir", answer[last].dir);

  await next.click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-route]")).toHaveCount(0);
});

test("a wrong check frames every wrong field, not only the first; arrows move on from wrong field to wrong field", async ({
  page,
}) => {
  await generate(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const first = await firstChildField(page);
  const last = answer.length - 1;
  expect(last).toBeGreaterThan(first);
  const other = (dir: Dir): Dir => (["R", "L", "U", "D"] as const).find((candidate) => candidate !== dir) ?? "R";
  const dirs = answer.slice(first).map((command) => command.dir);
  dirs[0] = other(answer[first].dir);
  dirs[dirs.length - 1] = other(answer[last].dir);
  await writeArrows(page, dirs);
  await runCheck(page);

  await expect(game(page).locator("[data-field][data-wrong]")).toHaveCount(2);
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(2);
  await expect(field(page, first)).toHaveAttribute("data-wrong");
  await expect(field(page, last)).toHaveAttribute("data-wrong");
  await expect(field(page, first)).toHaveAttribute("data-selected");

  // Writing over the first wrong field takes only its frame off and moves the selection to the next wrong field.
  await tool(page, ARROW_LABELS[answer[first].dir]).click();
  await expect(field(page, first)).not.toHaveAttribute("data-wrong");
  await expect(field(page, last)).toHaveAttribute("data-wrong");
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(field(page, last)).toHaveAttribute("data-selected");
  await tool(page, ARROW_LABELS[answer[last].dir]).click();
  await expect(game(page).locator("[data-field][data-selected]")).toHaveCount(0);
  await runCheck(page);
  await expect(praise(page)).toBeAttached();
});

test("Wykonaj: every field is given and grey, there is no palette, the board takes cells", async ({ page }) => {
  await generate(page, { wykonaj: true, character: "Dinozaur" });
  await openGame(page);
  const answer = await readAnswer(page);
  await expect(game(page).locator("[data-field][data-given]")).toHaveCount(answer.length);
  await expect(game(page).locator("[data-field][data-done]")).toHaveCount(0);
  await expect(game(page).locator("[data-target]")).toHaveCount(0);
  await expect(tool(page, "Gumka")).toHaveCount(0);
  await expect(check(page)).toBeDisabled();
  const grid = await readGrid(page);
  await expect(game(page).locator('[role="button"][data-cell]')).toHaveCount(grid.cols * grid.rows);
  await expect(game(page).locator("[data-route]")).toHaveCount(0);
  await expect(game(page).locator("[data-start]")).toHaveCount(1);
});

for (const level of [undefined, 4] as const) {
  test(`Wykonaj, Poziom ${level ?? 1}: taps lead the route, the fields light up with the steps, an earlier cell cuts`, async ({
    page,
  }) => {
    await generate(page, { wykonaj: true, level, character: "Dinozaur" });
    await openGame(page);
    const answer = await readAnswer(page);
    const start = await startCell(page);
    const path = cardPath(start, answer);
    const grid = await readGrid(page);

    // Every step lights the fields its command is done with; the character goes with the end of the route.
    for (let step = 1; step < path.length; step += 1) {
      await cellButton(page, path[step]).click();
      await expect(walker(page)).toHaveAttribute("data-cell", path[step].join(","));
      await expect(game(page).locator("[data-field][data-done]")).toHaveCount(doneAfter(answer, step));
    }
    await expect(game(page).locator("[data-field][data-done]")).toHaveCount(answer.length);
    await expectRoute(page, path);
    await expect(check(page)).toBeEnabled();

    // A tap on an earlier cell cuts the route back to it; the cells and fields after it go dark.
    const keep = Math.floor(path.length / 2);
    await cellButton(page, path[keep]).click();
    await expectRoute(page, path.slice(0, keep + 1));
    await expect(walker(page)).toHaveAttribute("data-cell", path[keep].join(","));
    await expect(game(page).locator("[data-field][data-done]")).toHaveCount(doneAfter(answer, keep));
    await expect(check(page)).toBeDisabled();

    // The end itself, an obstacle far from the end, a visited cell's neighbour out of reach: nothing happens.
    await cellButton(page, path[keep]).click();
    await expectRoute(page, path.slice(0, keep + 1));
    const end = path[keep];
    const far = [...grid.blocked]
      .map((key) => parseCell(key))
      .find(([col, row]) => Math.hypot(col - end[0], row - end[1]) > 2.6);
    if (far !== undefined) {
      await cellButton(page, far).click({ force: true });
      await expectRoute(page, path.slice(0, keep + 1));
    }
    // A free cell out of reach of the end (and of the slack) is not on the route either.
    const kept = path.slice(0, keep + 1).map((cell) => cell.join(","));
    const away = path
      .slice(keep + 1)
      .find((cell) => !kept.includes(cell.join(",")) && Math.hypot(cell[0] - end[0], cell[1] - end[1]) > 2.6);
    if (away !== undefined) {
      await cellButton(page, away).click();
      await expectRoute(page, path.slice(0, keep + 1));
    }

    // The route never takes a cell it has visited: the cell before the end is a cut, not an extension.
    await cellButton(page, path[0]).click();
    await expectRoute(page, [path[0]]);
    await expect(game(page).locator("[data-field][data-done]")).toHaveCount(0);
  });
}

test("Wykonaj: the route has no more steps than the card, an obstacle is not entered", async ({ page }) => {
  await generate(page, { wykonaj: true, character: "Dinozaur" });
  await openGame(page);
  const answer = await readAnswer(page);
  const start = await startCell(page);
  const path = cardPath(start, answer);
  await tapCells(page, path.slice(1));
  await expect(check(page)).toBeEnabled();
  // Another free cell next to the end would be one step too many.
  const grid = await readGrid(page);
  const end = path[path.length - 1];
  const next = (["R", "D", "L", "U"] as const)
    .map((dir): Cell => [end[0] + DELTA[dir][0], end[1] + DELTA[dir][1]])
    .find(
      (cell) =>
        cell[0] >= 0 &&
        cell[1] >= 0 &&
        cell[0] < grid.cols &&
        cell[1] < grid.rows &&
        !grid.blocked.has(cell.join(",")) &&
        !path.some((visited) => visited.join(",") === cell.join(",")),
    );
  if (next !== undefined) {
    await cellButton(page, next).click();
    await expectRoute(page, path);
  }
});

test("Wykonaj: the mouse put down on the route leads it over the cells it moves onto and cuts it when it moves back", async ({
  page,
}) => {
  await generate(page, { wykonaj: true, character: "Dinozaur" });
  await openGame(page);
  const answer = await readAnswer(page);
  const start = await startCell(page);
  const path = cardPath(start, answer);
  const take = Math.min(path.length, 5);
  const moveTo = async (cell: Cell): Promise<void> => {
    const point = await cellCentre(page, cell);
    await page.mouse.move(point.x, point.y, { steps: 4 });
  };

  await moveTo(path[0]);
  await page.mouse.down();
  for (const cell of path.slice(1, take)) {
    await moveTo(cell);
  }
  await expectRoute(page, path.slice(0, take));
  await expect(walker(page)).toHaveAttribute("data-cell", path[take - 1].join(","));
  // Back on the cell before the end the finger cuts the last cell.
  await moveTo(path[take - 2]);
  await expectRoute(page, path.slice(0, take - 1));
  await page.mouse.up();
  await expect(game(page).locator("[data-field][data-done]")).toHaveCount(doneAfter(answer, take - 2));
});

test("Wykonaj: a wrong route frames its first cell off the card's path and turns burgundy, the right one is praised at once", async ({
  page,
}) => {
  await generate(page, { wykonaj: true, character: "Dinozaur" });
  const before = await cardKey(page);
  await openGame(page);
  const answer = await readAnswer(page);
  const start = await startCell(page);
  const path = cardPath(start, answer);
  const grid = await readGrid(page);
  const wrong = otherRoute(grid, start, path.length - 1, path);
  const firstWrong = wrong.findIndex((cell, index) => cell.join(",") !== path[index].join(","));
  expect(firstWrong).toBeGreaterThan(0);

  await tapCells(page, wrong.slice(1, -1));
  await expect(check(page)).toBeDisabled();
  await cellButton(page, wrong[wrong.length - 1]).click();
  await expect(check(page)).toBeEnabled();
  // The fields light up with the steps, not with the route being right.
  await expect(game(page).locator("[data-field][data-done]")).toHaveCount(answer.length);
  await runCheck(page);

  await expect(game(page).locator("[data-wrong-from]")).toHaveCount(1);
  await expect(cellButton(page, wrong[firstWrong])).toHaveAttribute("data-wrong-from");
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(1);
  await expect(game(page).locator("[data-wrong-tail]")).toHaveAttribute("stroke", "var(--destructive)");
  await expectRoute(page, wrong);
  await expect(check(page)).toBeDisabled();
  await expect(praise(page)).toHaveCount(0);

  // A cut before the wrong cell takes the frame and the burgundy off.
  await cellButton(page, wrong[firstWrong - 1]).click();
  await expect(game(page).locator("[data-wrong-from]")).toHaveCount(0);
  await expect(game(page).locator("[data-wrong-mark]")).toHaveCount(0);
  await expect(game(page).locator("[data-wrong-tail]")).toHaveCount(0);
  await expectRoute(page, path.slice(0, firstWrong));

  await tapCells(page, path.slice(firstWrong));
  await expect(check(page)).toBeEnabled();
  await runCheck(page);
  await expect(praise(page)).toBeAttached();
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();

  // A solved card takes no more taps.
  await cellButton(page, path[path.length - 2]).click({ force: true });
  await expectRoute(page, path);

  await next.click();
  await expect(praise(page)).toHaveCount(0);
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-route]")).toHaveCount(0);
});

test("Wykonaj without a character: the Start circle stays on the start, only the line moves", async ({ page }) => {
  await generate(page, { wykonaj: true, character: "Brak" });
  await openGame(page);
  const answer = await readAnswer(page);
  const start = await startCell(page);
  const path = cardPath(start, answer);
  await expect(game(page).locator("[data-start] text", { hasText: "Start" })).toHaveCount(1);

  await tapCells(page, path.slice(1, 3));
  await expect(walker(page)).toHaveAttribute("data-cell", start.join(","));
  await expect(game(page).locator("[data-route]")).toHaveCount(1);
  await expect(game(page).locator("[data-route-end]")).toHaveCount(1);
  await expectRoute(page, path.slice(0, 3));
  await expect(game(page).locator("[data-field][data-done]")).toHaveCount(doneAfter(answer, 2));
});

test("Zapisz: ✓ lets the character walk the fields, the frames and the praise come after the walk", async ({
  page,
}) => {
  await generate(page, { character: "Dinozaur" });
  await openGame(page);
  const answer = await readAnswer(page);
  const start = (await walker(page).getAttribute("data-cell")) ?? "";
  const first = await firstChildField(page);
  const last = answer.length - 1;
  const wrongDir = (["R", "L", "U", "D"] as const).find((dir) => dir !== answer[last].dir) ?? "R";
  await writeArrows(page, [...answer.slice(first, -1).map((command) => command.dir), wrongDir]);
  const view = game(page);

  await check(page).click();
  // While the character walks, the fields, the palette and ✓ rest and nothing is framed yet.
  await expect(view).toHaveAttribute("data-walking");
  await expect(check(page)).toBeDisabled();
  await expect(tool(page, ARROW_LABELS.R)).toBeDisabled();
  await expect(view.locator("[data-field][data-wrong]")).toHaveCount(0);
  await expect(view).toHaveAttribute("data-walk-done", "", { timeout: WALK_TIMEOUT });
  await expect(view).not.toHaveAttribute("data-walking");
  await expect(walker(page)).not.toHaveAttribute("data-cell", start);
  await expect(field(page, last)).toHaveAttribute("data-wrong");
  await expect(praise(page)).toHaveCount(0);

  await tool(page, ARROW_LABELS[answer[last].dir]).click();
  await runCheck(page);
  await expect(praise(page)).toBeAttached();
});

test("Zapisz without a character: the Start circle stays on the start, only the line builds", async ({ page }) => {
  await generate(page, { character: "Brak" });
  await openGame(page);
  const answer = await readAnswer(page);
  const start = (await walker(page).getAttribute("data-cell")) ?? "";
  const first = await firstChildField(page);
  await writeArrows(
    page,
    answer.slice(first).map((command) => command.dir),
  );

  await check(page).click();
  await expect(game(page)).toHaveAttribute("data-walking");
  await expect(game(page)).toHaveAttribute("data-walk-done", "", { timeout: WALK_TIMEOUT });
  await expect(walker(page)).toHaveAttribute("data-cell", start);
  await expect(game(page).locator("[data-route]")).toHaveCount(1);
  await expect(game(page).locator("[data-route-end]")).toHaveCount(1);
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
  await expect(view.getByRole("button", { name: "Nowa karta" })).toBeVisible({ timeout: WALK_TIMEOUT });
  // Enter on a solved card lays out the next one.
  await view.press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(check(page)).toBeVisible();
});

test("the keyboard in Wykonaj: arrows lead and cut the route, Backspace cuts, Enter checks", async ({ page }) => {
  await generate(page, { wykonaj: true, character: "Dinozaur" });
  await openGame(page);
  const answer = await readAnswer(page);
  const start = await startCell(page);
  const path = cardPath(start, answer);
  const view = game(page);
  const keys = path.slice(1).map((cell, index) => {
    const [col, row] = path[index];
    return Object.entries(DELTA).find(([, [dc, dr]]) => col + dc === cell[0] && row + dr === cell[1])?.[0] as Dir;
  });

  await view.press(ARROW_KEYS[keys[0]]);
  await expectRoute(page, path.slice(0, 2));
  // The arrow back onto the cell before the end cuts the last cell; Backspace cuts too, but never the start.
  const back = Object.entries(DELTA).find(([, [dc, dr]]) => dc === -DELTA[keys[0]][0] && dr === -DELTA[keys[0]][1]);
  await view.press(ARROW_KEYS[back?.[0] as Dir]);
  await expectRoute(page, [path[0]]);
  await view.press(ARROW_KEYS[keys[0]]);
  await view.press("Backspace");
  await expectRoute(page, [path[0]]);
  await view.press("Backspace");
  await view.press("Enter");
  await expectRoute(page, [path[0]]);
  await expect(praise(page)).toHaveCount(0);

  for (const key of keys) {
    await view.press(ARROW_KEYS[key]);
  }
  await expectRoute(page, path);
  await view.press("Enter");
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
