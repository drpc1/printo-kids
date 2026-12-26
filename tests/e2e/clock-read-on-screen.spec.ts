// Provenance: clock-read-on-screen (S-78, phase 2; PRD US-53, FR-066)
// The "Zegar" game view in the Odczytaj mode: one large dial at a time, the child writes its hour and minutes with the
// digit keypad, a full hour and "dalej" lead on to the next field and the next dial, the strip of small dials and the
// arrows beside the dial show another one. ✓ checks
// all six: a wrong check frames the wrong dials without saying which field is wrong or what is right, a right one shows
// the praise and "Nowa karta". The view has no text but the child's digits, the leave dialog and, with "24 h", the part
// of the day (its small speaker is in play-speaker.spec.ts). The rules one by one are in src/lib/clock/read-play.test.ts, the layout in
// clock-read-on-screen-layout.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

type Part = "hours" | "minutes";

const DIALS = 6;

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Zegar na ekranie" });
}

function field(page: Page, part: Part): Locator {
  return game(page).locator(`[data-field="${part}"]`);
}

function thumb(page: Page, dial: number): Locator {
  return game(page).locator(`[data-dial-thumb="${dial}"]`);
}

function key(page: Page, name: string): Locator {
  return game(page).locator(`[data-digit-keypad] [data-key="${name}"]`);
}

async function open(page: Page, { h24 = false, level = "Poziom 1" } = {}): Promise<void> {
  await page.goto("/clock");
  if (level !== "Poziom 1") {
    await page.getByRole("button", { name: /^Poziom:/ }).click();
    await page.getByRole("button", { name: new RegExp(`^${level}(?=\\s|$)`) }).click();
  }
  if (h24) {
    await page.getByRole("switch", { name: "24 h" }).click();
  }
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Zegar" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

async function cardKey(page: Page): Promise<string> {
  return (await game(page).locator("[data-card-key]").getAttribute("data-card-key")) ?? "";
}

/** The times of the card, read from the board. The view never shows them. */
async function readAnswer(page: Page): Promise<[string, string][]> {
  const times = await game(page)
    .locator("[data-dial-thumb]")
    .evaluateAll((dials) => dials.map((dial) => dial.getAttribute("data-answer") ?? ""));
  expect(times).toHaveLength(DIALS);
  return times.map((time) => time.split(":") as [string, string]);
}

async function tapDigits(page: Page, digits: string): Promise<void> {
  for (const digit of digits) {
    await key(page, digit).click();
  }
}

/** Leads from the hour to the minutes, unless a full hour has done it already. */
async function toMinutes(page: Page): Promise<void> {
  if ((await field(page, "hours").getAttribute("data-selected")) !== null) {
    await key(page, "done").click();
  }
  await expect(field(page, "minutes")).toHaveAttribute("data-selected", "true");
}

/** Writes times through the keypad from the dial on view on, "dalej" after each dial. */
async function writeAll(page: Page, times: readonly (readonly [string, string])[]): Promise<void> {
  for (const [hours, minutes] of times) {
    await tapDigits(page, hours);
    await toMinutes(page);
    await tapDigits(page, minutes);
    await key(page, "done").click();
  }
}

async function expectAt(page: Page, dial: number, part: Part | null): Promise<void> {
  await expect(thumb(page, dial)).toHaveAttribute("aria-pressed", "true");
  await expect(game(page).locator("[data-selected]")).toHaveCount(part === null ? 0 : 1);
  if (part !== null) {
    await expect(field(page, part)).toHaveAttribute("data-selected", "true");
  }
}

/** The digits whose keys are on. */
function digitsOn(page: Page): Promise<string> {
  return game(page)
    .locator("[data-digit-keypad] [data-key]:enabled")
    .evaluateAll((keys) =>
      keys
        .map((button) => button.getAttribute("data-key") ?? "")
        .filter((name) => /^\d$/.test(name))
        .sort()
        .join(""),
    );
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

test("the view opens on the first dial with its hour selected and shows no words", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toHaveCount(0);
  await expect(game(page).locator("[data-dial-thumb]")).toHaveCount(DIALS);
  await expect(game(page).locator("svg[data-dial]")).toHaveCount(1);
  await expectAt(page, 0, "hours");
  await expect(game(page).getByRole("button", { name: "Tarcza 1, godzina: puste" })).toBeVisible();
  await expect(game(page).getByRole("button", { name: "Tarcza 1, minuty: puste" })).toBeVisible();
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeDisabled();
  await expect(game(page).locator("[data-part-of-day]")).toHaveCount(0);
  expect(await wordsOnView(page)).toEqual([]);
});

test("the keypad writes a time, dalej leads on, a single minute digit gets its zero", async ({ page }) => {
  await open(page);
  await tapDigits(page, "7");
  await expect(field(page, "hours")).toHaveAttribute("data-entry", "7");
  // No digit can follow 7, so the minutes are next; → there would skip them, so it waits for a digit.
  await expectAt(page, 0, "minutes");
  await expect(key(page, "done")).toBeDisabled();
  await expect(game(page).getByRole("button", { name: "Dalej" })).toHaveCount(1);
  await expect(key(page, "done").locator("svg.lucide-arrow-right")).toBeVisible();
  await tapDigits(page, "0");
  await expect(field(page, "minutes")).toHaveAttribute("data-entry", "0");
  await key(page, "done").click();
  await expectAt(page, 1, "hours");
  await expect(thumb(page, 0)).toHaveText("7:00");

  // Back to the first dial: its hour is written over, the backspace takes one digit.
  await thumb(page, 0).click();
  await expectAt(page, 0, "hours");
  await tapDigits(page, "12");
  await expect(field(page, "hours")).toHaveText("12");
  await expectAt(page, 0, "minutes");
  await field(page, "hours").click();
  await key(page, "erase").click();
  await expect(field(page, "hours")).toHaveText("1");
  await field(page, "minutes").click();
  await tapDigits(page, "05");
  await expect(field(page, "minutes")).toHaveText("05");
  // Full minutes stay on view.
  await expectAt(page, 0, "minutes");

  // A tap on the dial ends the entry; without a selected field the whole keypad is off.
  await game(page).locator("svg[data-dial]").click();
  await expectAt(page, 0, null);
  await expect(game(page).locator("[data-digit-keypad] button:enabled")).toHaveCount(0);
});

test("an hour another digit can follow waits; the backspace in empty minutes goes back to the hour", async ({
  page,
}) => {
  await open(page);
  await tapDigits(page, "1");
  await expectAt(page, 0, "hours");
  await key(page, "done").click();
  await expectAt(page, 0, "minutes");
  await key(page, "erase").click();
  await expectAt(page, 0, "hours");
  await tapDigits(page, "1");
  await expect(field(page, "hours")).toHaveAttribute("data-entry", "11");
  await expectAt(page, 0, "minutes");

  await open(page, { h24: true });
  await tapDigits(page, "2");
  await expectAt(page, 0, "hours");
  await tapDigits(page, "0");
  await expectAt(page, 0, "minutes");
  await expect(field(page, "hours")).toHaveAttribute("data-entry", "20");
});

test("the arrows beside the dial show the previous and the next dial and stop at the ends", async ({ page }) => {
  await open(page);
  const previous = game(page).getByRole("button", { name: "Poprzednia tarcza" });
  const next = game(page).getByRole("button", { name: "Następna tarcza" });
  await expect(previous).toBeDisabled();
  await tapDigits(page, "75");
  await next.click();
  await expectAt(page, 1, "hours");
  await expect(thumb(page, 0)).toHaveText("7:05");
  await previous.click();
  await expectAt(page, 0, "hours");
  for (let dial = 1; dial < DIALS; dial += 1) {
    await next.click();
    await expectAt(page, dial, "hours");
  }
  await expect(next).toBeDisabled();
  await expect(previous).toBeEnabled();

  // Pressed from the keyboard, an arrow that goes off gives the keys back to the game.
  await previous.click();
  await next.focus();
  await page.keyboard.press("Enter");
  await expectAt(page, DIALS - 1, "hours");
  await expect(next).toBeDisabled();
  await page.keyboard.press("8");
  await expect(field(page, "hours")).toHaveAttribute("data-entry", "8");
});

test("keys of digits that make no hour or minutes are off, by the 24 h switch and not by the answer", async ({
  page,
}) => {
  await open(page);
  expect(await digitsOn(page)).toBe("0123456789");
  await tapDigits(page, "1");
  expect(await digitsOn(page)).toBe("012");
  await field(page, "minutes").click();
  await tapDigits(page, "6");
  expect(await digitsOn(page)).toBe("");
  // The computer keyboard keeps the same limits.
  await game(page).press("0");
  await expect(field(page, "minutes")).toHaveAttribute("data-entry", "6");

  await open(page, { h24: true });
  await tapDigits(page, "2");
  expect(await digitsOn(page)).toBe("0123");
});

test("a wrong check frames the wrong dials only; fixing them one after another and a right check praise", async ({
  page,
}) => {
  await open(page, { level: "Poziom 5" });
  const answer = await readAnswer(page);
  const before = await cardKey(page);
  const check = game(page).getByRole("button", { name: "Sprawdź" });

  // Dial 1 with a wrong hour, dial 3 with wrong minutes.
  const wrong = answer.map(([hours, minutes], dial): [string, string] => [
    dial === 1 ? (hours === "5" ? "6" : "5") : hours,
    dial === 3 ? (minutes === "44" ? "45" : "44") : minutes,
  ]);
  await writeAll(page, wrong.slice(0, -1));
  await expect(check).toBeDisabled();
  await writeAll(page, wrong.slice(-1));
  await expectAt(page, DIALS - 1, null);
  await check.click();

  await expect(game(page).locator("[data-dial-thumb][data-wrong]")).toHaveCount(2);
  await expect(thumb(page, 1)).toHaveAttribute("data-wrong", "true");
  await expect(thumb(page, 3)).toHaveAttribute("data-wrong", "true");
  await expectAt(page, 1, "hours");
  await expect(game(page).locator("[data-answer-fields]")).toHaveAttribute("data-wrong", "true");
  await expect(field(page, "hours")).not.toHaveAttribute("data-wrong");
  await expect(field(page, "minutes")).not.toHaveAttribute("data-wrong");
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  // The computer keyboard goes on right after ✓ was pressed with the mouse.
  await page.keyboard.type(answer[1][0]);
  await expect(field(page, "hours")).toHaveAttribute("data-entry", answer[1][0]);
  await expect(thumb(page, 1)).not.toHaveAttribute("data-wrong");
  await expect(thumb(page, 3)).toHaveAttribute("data-wrong", "true");
  await toMinutes(page);
  await key(page, "done").click();
  await expectAt(page, 3, "hours");
  await toMinutes(page);
  await tapDigits(page, answer[3][1]);
  await key(page, "done").click();
  await expect(game(page).locator("[data-wrong]")).toHaveCount(0);
  await check.click();

  await expect(game(page).locator("[data-praise]")).toBeAttached();
  // A solved card takes no more taps.
  await field(page, "hours").click({ force: true });
  await expect(game(page).locator("[data-selected]")).toHaveCount(0);

  await game(page).getByRole("button", { name: "Nowa karta" }).click();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);
  const after = await cardKey(page);
  expect(after).not.toBe(before);
  expect(after.split("|").slice(0, 3)).toEqual(before.split("|").slice(0, 3));
  await expectAt(page, 0, "hours");
  await expect(game(page).locator('[data-field][data-entry=""]')).toHaveCount(2);
});

test("with 24 h the part of the day stands under the dial and the hour is the 24-hour one", async ({ page }) => {
  await open(page, { h24: true });
  const answer = await readAnswer(page);
  for (const [dial, [hours]] of answer.entries()) {
    await thumb(page, dial).click();
    const word = await game(page).locator("[data-part-of-day]").innerText();
    expect(["rano", "po południu", "wieczorem", "w nocy"]).toContain(word);
    expect(word === "rano").toBe(Number(hours) >= 5 && Number(hours) <= 11);
    expect(await wordsOnView(page)).toEqual([word]);
  }
  await thumb(page, 0).click();
  const before = await cardKey(page);
  await writeAll(page, answer);
  await game(page).getByRole("button", { name: "Sprawdź" }).click();
  await game(page).getByRole("button", { name: "Nowa karta" }).click();
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(game(page).locator("[data-part-of-day]")).toBeVisible();
});

test("the keyboard: digits write, Enter leads on, checks and lays out a new card, arrows move", async ({ page }) => {
  await open(page, { level: "Poziom 3" });
  const answer = await readAnswer(page);
  const before = await cardKey(page);

  await page.keyboard.press("ArrowDown");
  await expectAt(page, 1, "hours");
  await page.keyboard.press("ArrowRight");
  await expectAt(page, 1, "minutes");
  await page.keyboard.press("ArrowUp");
  await expectAt(page, 0, "minutes");
  // Enter right after a tap is "dalej"; it does not press the tapped field or small dial again.
  await field(page, "hours").click();
  await page.keyboard.press("Enter");
  await expectAt(page, 0, "minutes");
  await thumb(page, 0).click();
  await field(page, "hours").click();
  await page.keyboard.press("9");
  await expectAt(page, 0, "minutes");
  // Back from the empty minutes to the hour, then its digit.
  await page.keyboard.press("Backspace");
  await expectAt(page, 0, "hours");
  await page.keyboard.press("Backspace");
  await expect(field(page, "hours")).toHaveAttribute("data-entry", "");

  // Enter after an hour that led on by itself does nothing, so the child does not skip the minutes.
  for (const [hours, minutes] of answer) {
    await page.keyboard.type(hours);
    await page.keyboard.press("Enter");
    await page.keyboard.type(minutes);
    await page.keyboard.press("Enter");
  }
  await expectAt(page, DIALS - 1, null);
  await page.keyboard.press("Enter");
  await expect(game(page).getByRole("button", { name: "Nowa karta" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect.poll(() => cardKey(page)).not.toBe(before);
});

test("leaving: an empty card at once, a card with a digit asks first; nothing is saved", async ({ page }) => {
  await open(page);
  const before = await cardKey(page);
  const storage = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  const saved = await storage();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });

  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  expect(await cardKey(page)).toBe(before);

  await tapDigits(page, "4");
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(field(page, "hours")).toHaveAttribute("data-entry", "4");
  await page.goBack();
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect(await storage()).toBe(saved);
  await expect(page.getByRole("button", { name: "Drukuj" })).toBeEnabled();
});

test("the game view does not print; the card does, with its boxes empty", async ({ page }) => {
  await open(page);
  await tapDigits(page, "4");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-clock-read-play]")).toBeHidden();
  await expect(page.locator('svg[aria-label="Zegar"]')).toBeVisible();
});
