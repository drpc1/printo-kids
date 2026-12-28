// Provenance: count-on-screen (S-80, phase 2; PRD US-56, FR-069)
// The "Policz" game view: the child counts the very pictures of the card on the page and answers each row or kind with
// dots, one of three numbers or the digit keypad. A tap on a picture only marks it as counted. ✓ waits for every
// answer; a wrong check frames the wrong group without the right number, a right one shows the praise and "Nowa karta".
// The view has no words and saves nothing. The rules one by one are in src/lib/count/play.test.ts, the layout in
// count-on-screen-layout.spec.ts, the speaker in play-speaker.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

type Answer = "Narysuj kropki" | "Zakreśl liczbę" | "Wpisz liczbę";

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Policz na ekranie" });
}

function tile(page: Page, group: number): Locator {
  return game(page).locator(`[data-group="${group}"]`);
}

function dotsField(page: Page): Locator {
  return game(page).getByRole("button", { name: "Pole na kropki" });
}

function key(page: Page, name: string): Locator {
  return game(page).locator(`[data-digit-keypad] [data-key="${name}"]`);
}

function check(page: Page): Locator {
  return game(page).getByRole("button", { name: "Sprawdź" });
}

async function choose(page: Page, bar: string, option: string, shown: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${shown}` })).toBeVisible();
}

/** Lays out a card and opens it; returns how many pictures each group has on the page's card. */
async function open(page: Page, level: 1 | 2 | 3 | 4, answer?: Answer, colors = false): Promise<number[]> {
  await page.goto("/count");
  if (level !== 1) {
    await choose(page, "Poziom", `Poziom ${level}`, String(level));
  }
  if (answer !== undefined && answer !== "Narysuj kropki") {
    await choose(page, "Odpowiedź", answer, answer);
  }
  if (colors) {
    await page.getByRole("switch", { name: "Kolory" }).click();
  }
  await page.getByRole("button", { name: "Generuj" }).click();
  const sheet = page.getByRole("img", { name: "Policz" });
  await expect(sheet).toBeVisible();
  const groups = await sheet
    .locator("[data-picture]")
    .evaluateAll((pictures) => pictures.map((picture) => Number(picture.getAttribute("data-picture"))));
  const counts = [...new Set(groups)].map((group) => groups.filter((other) => other === group).length);
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
  return counts;
}

/** Taps the field for dots at a part of its width and height. */
async function tapDots(page: Page, x: number, y: number): Promise<void> {
  const box = await dotsField(page).boundingBox();
  if (box === null) {
    throw new Error("no dots field");
  }
  await dotsField(page).click({ position: { x: box.width * x, y: box.height * y } });
}

/** Puts dots in two loose rows of five. */
async function putDots(page: Page, count: number): Promise<void> {
  for (let dot = 0; dot < count; dot += 1) {
    await tapDots(page, 0.12 + (dot % 5) * 0.18, dot < 5 ? 0.25 : 0.75);
  }
}

/** The words of the view: text with letters outside the screen-reader-only parts. */
function wordsOnView(page: Page): Promise<string[]> {
  return game(page).evaluate((root) =>
    Array.from(root.querySelectorAll("*"))
      .filter((element) => !element.classList.contains("sr-only"))
      .flatMap((element) => Array.from(element.childNodes))
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => (node.textContent ?? "").trim())
      .filter((text) => /\p{L}/u.test(text)),
  );
}

/** Everything the page keeps on the device. */
function storage(page: Page): Promise<string> {
  return page.evaluate(() =>
    JSON.stringify(
      Object.keys(localStorage)
        .sort()
        .map((name) => [name, localStorage.getItem(name)]),
    ),
  );
}

async function expectSolved(page: Page): Promise<void> {
  await expect(game(page).locator("[data-praise]")).toHaveCount(1);
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(0);
}

/** Each drawn picture: its drawing, its place relative to the first one of its group, and how it looks. */
function drawn(pictures: Locator): Promise<{ icon: string; dx: number; dy: number; look: string }[]> {
  return pictures.evaluateAll((drawings) => {
    const placed = drawings.map((drawing) => {
      const field = drawing.firstElementChild;
      const [x, y, scale] =
        (field?.getAttribute("transform") ?? "").match(/-?\d+(\.\d+)?(e-?\d+)?/g)?.map(Number) ?? [];
      return {
        icon: drawing.getAttribute("data-drawing") ?? "",
        x,
        y,
        look: `${scale.toFixed(4)} ${field?.hasAttribute("data-shadow")} ${field?.innerHTML}`,
      };
    });
    return placed.map(({ icon, x, y, look }) => {
      const first = placed.find((other) => other.icon === icon) ?? { x, y };
      return { icon, dx: Math.round((x - first.x) * 100) / 100, dy: Math.round((y - first.y) * 100) / 100, look };
    });
  });
}

test("the button comes with the card, and the view opens on the first row without words", async ({ page }) => {
  await page.goto("/count");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  const counts = await open(page, 1);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(game(page).locator("[data-group]")).toHaveCount(4);
  await expect(tile(page, 0)).toHaveAttribute("aria-pressed", "true");
  await expect(game(page).getByRole("button", { name: "Rząd 1: puste" })).toBeVisible();
  await expect(game(page).locator("[data-mark]")).toHaveCount(counts[0]);
  await expect(game(page).getByRole("button", { name: "Poprzedni rząd" })).toBeDisabled();
  await expect(check(page)).toBeDisabled();
  expect(await wordsOnView(page)).toEqual([]);
});

for (const { level, colors } of [
  { level: 1, colors: true },
  { level: 4, colors: false },
] as const) {
  test(`Poziom ${level}${colors ? " with colors" : ""}: the pictures and their places are those of the card`, async ({
    page,
  }) => {
    const counts = await open(page, level, undefined, colors);
    const paper = await drawn(page.locator("svg[data-card-key] [data-picture] [data-drawing]"));
    const onView = game(page).locator("[data-picture-field] [data-drawing]");
    if (level === 4) {
      expect(await drawn(onView)).toEqual(paper);
      return;
    }
    for (const [row, count] of counts.entries()) {
      await tile(page, row).click();
      await expect(onView).toHaveCount(count);
      const before = counts.slice(0, row).reduce((sum, other) => sum + other, 0);
      expect(await drawn(onView)).toEqual(paper.slice(before, before + count));
    }
  });
}

test("Narysuj kropki: dots go in and out, a wrong row is framed, corrected and praised, nothing is saved", async ({
  page,
}) => {
  const counts = await open(page, 1);
  const saved = await storage(page);
  const dots = game(page).locator("[data-dot]");

  await tapDots(page, 0.3, 0.5);
  await expect(dots).toHaveCount(1);
  await tapDots(page, 0.7, 0.5);
  await expect(dots).toHaveCount(2);
  await expect(game(page).getByRole("button", { name: "Rząd 1: 2" })).toBeVisible();
  await tapDots(page, 0.3, 0.5);
  await tapDots(page, 0.7, 0.5);
  await expect(dots).toHaveCount(0);
  await expect(game(page).getByRole("button", { name: "Rząd 1: puste" })).toBeVisible();

  // The second row gets one dot too many; the arrow leads from row to row.
  for (const [row, count] of counts.entries()) {
    await expect(tile(page, row)).toHaveAttribute("aria-pressed", "true");
    await expect(check(page)).toBeDisabled();
    await putDots(page, row === 1 ? count + 1 : count);
    if (row < 3) {
      await game(page).getByRole("button", { name: "Następny rząd" }).click();
    }
  }
  await expect(game(page).getByRole("button", { name: "Następny rząd" })).toBeDisabled();
  await check(page).click();
  await expect(tile(page, 1)).toHaveAttribute("aria-pressed", "true");
  await expect(tile(page, 1)).toHaveAttribute("data-wrong", "true");
  await expect(game(page).locator("[data-group][data-wrong]")).toHaveCount(1);
  await expect(game(page).locator("[data-answer][data-wrong]")).toHaveCount(1);
  await expect(check(page)).toBeDisabled();

  await tapDots(page, 0.12, 0.25);
  await expect(game(page).locator("[data-wrong]")).toHaveCount(0);
  await check(page).click();
  await expectSolved(page);
  await expect(dotsField(page)).toBeDisabled();
  expect(await storage(page)).toBe(saved);

  const solvedKey = await game(page).locator("[data-card-key]").getAttribute("data-card-key");
  await game(page).getByRole("button", { name: "Nowa karta" }).click();
  await expect(game(page).locator("[data-card-key]")).not.toHaveAttribute("data-card-key", solvedKey ?? "");
  await expect(dots).toHaveCount(0);
  await expect(tile(page, 0)).toHaveAttribute("aria-pressed", "true");
});

test("Zakreśl liczbę: three numbers of the row, another tap changes the choice", async ({ page }) => {
  const counts = await open(page, 2, "Zakreśl liczbę");
  const choices = game(page).locator("[data-choice]");
  for (const [row, count] of counts.entries()) {
    await tile(page, row).click();
    await expect(choices).toHaveCount(3);
    const numbers = await choices.evaluateAll((buttons) => buttons.map((button) => Number(button.textContent)));
    const other = numbers.find((number) => number !== count) ?? 0;
    await choices.filter({ hasText: new RegExp(`^${other}$`) }).click();
    await expect(tile(page, row)).toHaveAttribute("data-entry", String(other));
    await choices.filter({ hasText: new RegExp(`^${count}$`) }).click();
    await expect(game(page).locator("[data-choice][aria-pressed='true']")).toHaveText(String(count));
  }
  await check(page).click();
  await expectSolved(page);
});

test("Wpisz liczbę on Poziom 2: the keypad types, takes no zero first, and dalej leads to the wrong row", async ({
  page,
}) => {
  const counts = await open(page, 2, "Wpisz liczbę");
  await expect(key(page, "0")).toBeDisabled();
  await expect(key(page, "erase")).toBeDisabled();
  for (const [row, count] of counts.entries()) {
    await expect(tile(page, row)).toHaveAttribute("aria-pressed", "true");
    for (const digit of row === 2 ? "99" : String(count)) {
      await key(page, digit).click();
    }
    await expect(tile(page, row)).toHaveAttribute("data-entry", row === 2 ? "99" : String(count));
    if (row < 3) {
      await key(page, "done").click();
    }
  }
  await expect(key(page, "done")).toBeDisabled();
  await check(page).click();
  await expect(tile(page, 2)).toHaveAttribute("data-wrong", "true");
  // Back at a number, the first digit starts it anew.
  for (const digit of String(counts[2])) {
    await key(page, digit).click();
  }
  await expect(tile(page, 2)).toHaveAttribute("data-entry", String(counts[2]));
  await check(page).click();
  await expectSolved(page);
});

test("Poziom 4 on a computer's keyboard: digits, Backspace, arrows, and Enter leads on and then checks", async ({
  page,
}) => {
  const counts = await open(page, 4);
  await expect(game(page).locator("[data-group]")).toHaveCount(3);
  await expect(game(page).locator("[data-turn]")).toHaveCount(0);
  await expect(game(page).getByRole("button", { name: "Rodzaj 1: puste" })).toBeVisible();
  await page.keyboard.type("5");
  await page.keyboard.press("Backspace");
  await expect(tile(page, 0)).toHaveAttribute("data-entry", "");
  await page.keyboard.press("ArrowRight");
  await expect(tile(page, 1)).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowLeft");
  for (const count of counts) {
    await page.keyboard.type(String(count));
    await page.keyboard.press("Enter");
  }
  await expectSolved(page);
  await page.keyboard.press("Enter");
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  await expect(tile(page, 0)).toHaveAttribute("data-entry", "");
});

test("a counted picture goes faint and back, changes no answer, and leaving then asks first", async ({ page }) => {
  await open(page, 3);
  const first = game(page).locator("[data-mark]").first();
  await first.click();
  await expect(first).toHaveAttribute("aria-pressed", "true");
  const faint = game(page).locator("[data-picture-field] .opacity-30");
  await expect(faint).toHaveCount(1);
  await expect(faint).toHaveCSS("opacity", "0.3");
  await expect(faint.locator("[data-drawing]")).toHaveCount(1);
  await expect(game(page).locator("[data-entry]:not([data-entry=''])")).toHaveCount(0);
  await expect(check(page)).toBeDisabled();
  expect(await wordsOnView(page)).toEqual([]);

  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await ask.getByRole("button", { name: "Zostań" }).click();
  await first.click();
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(faint).toHaveCount(0);
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  await expect(page.getByRole("img", { name: "Policz" })).toBeVisible();
});
