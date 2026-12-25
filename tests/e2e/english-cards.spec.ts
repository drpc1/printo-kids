// Provenance: english-version (phase 7; S-72, GitHub 700)
// Walks every card page on /en/: Generate, another level, Print, a second Print (the reprint question) and every list of
// the bar, with no Polish left in the visible text or in an accessible name, and the English instruction on the sheet.
// window.print is replaced by a counter. No profile is created, so no name a parent typed is on the page.
import { expect, test, type Page } from "@playwright/test";
import { t } from "../../src/i18n/t.ts";
import { CARD_KINDS, cardTitle } from "../../src/lib/cards.ts";
import { allInstructions } from "../../src/lib/sheet/card-instructions.ts";

const POLISH_LETTERS = /[ąćęłńóśźż]/i;
/** Polish words of the card pages that have no Polish letters. */
const POLISH_WORDS =
  /\b(generuj|drukuj|poziom|brak|wybierz|karta|zamknij|profil|meta|tryb|rozmiar|waluta|kategoria|kolory|linie|cyfry|zapisz|wykonaj|odczytaj|dorysuj|rano|wieczorem)\b/i;
/** The Polish currency keeps its own name in English. */
const POLISH_MONEY = /\bzł(?:oty)?(?![\p{L}])/giu;

/** A bar button that opens a list: "Level: 3", "Category: All", "‘Copy the picture’ card level: easy". */
const LIST_BUTTON = /^[^:]+: \S/;
const LEVEL_BUTTON = /level[^:]*: \S/i;

/**
 * Every text the page shows or says: visible text, the drawn words of the sheets and the accessible names. The language
 * switch is left out: it names Polish in Polish on purpose (`lang="pl"`).
 */
async function words(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const names = [...document.querySelectorAll("[aria-label], [alt], [title], [placeholder]")]
      .filter((element) => element.closest('[lang="pl"]') === null)
      .flatMap((element) =>
        ["aria-label", "alt", "title", "placeholder"].map((name) => element.getAttribute(name) ?? ""),
      );
    const drawn = [...document.querySelectorAll("svg text")].map((element) => element.textContent);
    return [document.title, ...document.body.innerText.split("\n"), ...names, ...drawn]
      .map((word) => word.trim())
      .filter((word) => word !== "");
  });
}

async function expectNoPolish(page: Page, where: string): Promise<void> {
  const polish = (await words(page)).filter((word) => {
    const rest = word.replace(POLISH_MONEY, "");
    return POLISH_LETTERS.test(rest) || POLISH_WORDS.test(rest);
  });
  expect(polish, where).toEqual([]);
}

async function printCalls(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { printCalls: number }).printCalls);
}

/** Every word on the sheet in drawing order: an instruction that takes two lines reads as one sentence again. */
async function sheetText(page: Page): Promise<string> {
  const lines = await page.locator("#worksheet-home svg").last().locator("text").allTextContents();
  return lines.map((line) => line.trim()).join(" ");
}

async function expectEnglishSheet(page: Page, id: string): Promise<void> {
  const expected =
    id === "labirynt"
      ? [t("en", "sheet.label.finish")]
      : allInstructions("en")
          .filter(({ card }) => card === id)
          .map((instruction) => instruction.text);
  expect(expected.length, id).toBeGreaterThan(0);
  await expect
    .poll(
      async () => {
        const text = await sheetText(page);
        return expected.some((sentence) => text.includes(sentence));
      },
      { message: `the sheet of ${id} has one of: ${expected.join(" | ")}` },
    )
    .toBe(true);
}

for (const { id, href } of CARD_KINDS) {
  test(`/en${href}: Generate, another level and Print are in English`, async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { printCalls: number }).printCalls = 0;
      window.print = () => {
        (window as unknown as { printCalls: number }).printCalls += 1;
      };
    });
    await page.goto(`/en${href}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
    await page.getByRole("button", { name: "Generate", exact: true }).click();
    // The maze of /en is named like its card, as every sheet; the sheet is the last drawing of the page.
    await expect(page.locator("#worksheet-home svg").last()).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardTitle("en", id));
    await expectEnglishSheet(page, id);
    await expectNoPolish(page, "after Generate");

    const list = page.getByRole("dialog");
    // A 4×4 sudoku has one level and no level button: the levels come with a larger board.
    if (id === "sudoku") {
      await page.getByRole("button", { name: /^Size: / }).click();
      await list.locator("button[aria-pressed='false']").last().click();
      await expect(list).toHaveCount(0);
      await expectEnglishSheet(page, id);
    }

    const level = page.getByRole("button", { name: LEVEL_BUTTON });
    const before = await level.getAttribute("aria-label");
    await level.click();
    await expect(list).toBeVisible();
    await expectNoPolish(page, "the level list");
    await list.locator("button[aria-pressed='false']").last().click();
    await expect(list).toHaveCount(0);
    await expect.poll(() => level.getAttribute("aria-label")).not.toBe(before);
    await expectEnglishSheet(page, id);
    await expectNoPolish(page, "after another level");

    const lists = page.getByRole("button", { name: LIST_BUTTON });
    for (let index = 0; index < (await lists.count()); index += 1) {
      const name = (await lists.nth(index).getAttribute("aria-label")) ?? `list ${index}`;
      await lists.nth(index).click();
      await expect(list).toBeVisible();
      await expectNoPolish(page, name);
      await list.getByRole("button", { name: "Close", exact: true }).click();
      await expect(list).toHaveCount(0);
    }

    const print = page.getByRole("button", { name: "Print", exact: true });
    await print.click();
    await expect.poll(() => printCalls(page)).toBe(1);
    await print.click();
    const reprint = page.getByRole("dialog", { name: "This card has been printed", exact: true });
    await expect(reprint).toBeVisible();
    await expect(reprint.getByRole("button", { name: "New card", exact: true })).toBeVisible();
    await expectNoPolish(page, "the reprint question");
    await reprint.getByRole("button", { name: "Print the same one", exact: true }).click();
    await expect.poll(() => printCalls(page)).toBe(2);
  });
}
