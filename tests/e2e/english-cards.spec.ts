// Provenance: english-version (phase 7; S-72, GitHub 700), german-version (phase 1: one walk for every translated language)
// Walks every card page of every translated language (translations.ts; English today): Generate, another level, Print, a
// second Print (the reprint question) and every list of the bar, with no foreign word left in the visible text or in an
// accessible name, and the instruction of that language on the sheet. window.print is replaced by a counter. No profile
// is created, so no name a parent typed is on the page.
import { expect, test, type Page } from "@playwright/test";
import type { LanguageId } from "../../src/i18n/languages.ts";
import { localizedPath } from "../../src/i18n/paths.ts";
import { t, type PlainMessageKey } from "../../src/i18n/t.ts";
import { CARD_KINDS, cardTitle } from "../../src/lib/cards.ts";
import { allInstructions } from "../../src/lib/sheet/card-instructions.ts";
import { foreignWords, langOf, literal, TRANSLATIONS, type TranslatedLanguage } from "./translations";

/** A bar button that opens a list: "Level: 3", "Category: All". */
const LIST_BUTTON = /^[^:]+: \S/;

/**
 * The bar button that opens the list called `name`: "Level: 3", "Size: 4×4". The sign between the name and the value is
 * the language's own; Playwright reads a no-break space in an accessible name as an ordinary one.
 */
function barButton(language: LanguageId, name: string): RegExp {
  const start = t(language, "bar.choiceName", { label: name, value: "" }).replaceAll("\u00a0", " ");
  return new RegExp(`^${literal(start)}\\S`);
}

/** Every text the page shows or says: visible text, the drawn words of the sheets and the accessible names. */
async function words(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const names = [...document.querySelectorAll("[aria-label], [alt], [title], [placeholder]")].flatMap((element) =>
      ["aria-label", "alt", "title", "placeholder"].map((name) => element.getAttribute(name) ?? ""),
    );
    const drawn = [...document.querySelectorAll("svg text")].map((element) => element.textContent);
    return [document.title, ...document.body.innerText.split("\n"), ...names, ...drawn]
      .map((word) => word.trim())
      .filter((word) => word !== "");
  });
}

async function expectNoForeignWords(page: Page, language: TranslatedLanguage, where: string): Promise<void> {
  expect(foreignWords(await words(page), language.foreign), where).toEqual([]);
}

async function printCalls(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { printCalls: number }).printCalls);
}

/** Every word on the sheet in drawing order: an instruction that takes two lines reads as one sentence again. */
async function sheetText(page: Page): Promise<string> {
  const lines = await page.locator("#worksheet-home svg").last().locator("text").allTextContents();
  return lines.map((line) => line.trim()).join(" ");
}

async function expectSheet(page: Page, language: LanguageId, id: string): Promise<void> {
  const expected =
    id === "labirynt"
      ? [t(language, "sheet.label.finish")]
      : allInstructions(language)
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

for (const language of TRANSLATIONS) {
  const text = (key: PlainMessageKey) => t(language.id, key);
  for (const { id, href } of CARD_KINDS) {
    test(`/${language.id}${href}: Generate, another level and Print are in ${language.name}`, async ({ page }) => {
      await page.addInitScript(() => {
        (window as unknown as { printCalls: number }).printCalls = 0;
        window.print = () => {
          (window as unknown as { printCalls: number }).printCalls += 1;
        };
      });
      await page.goto(localizedPath(language.id, href));
      await expect(page.locator("html")).toHaveAttribute("lang", langOf(language));
      await page.getByRole("button", { name: text("cardPage.generate"), exact: true }).click();
      // The sheet is the last drawing of the page.
      await expect(page.locator("#worksheet-home svg").last()).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardTitle(language.id, id));
      await expectSheet(page, language.id, id);
      await expectNoForeignWords(page, language, "after Generate");

      const list = page.getByRole("dialog");
      // A 4×4 sudoku has one level and no level button: the levels come with a larger board.
      if (id === "sudoku") {
        await page.getByRole("button", { name: barButton(language.id, text("bar.size")) }).click();
        await list.locator("button[aria-pressed='false']").last().click();
        await expect(list).toHaveCount(0);
        await expectSheet(page, language.id, id);
      }

      const level = page.getByRole("button", { name: barButton(language.id, text("bar.level")) });
      const before = await level.getAttribute("aria-label");
      await level.click();
      await expect(list).toBeVisible();
      await expectNoForeignWords(page, language, "the level list");
      await list.locator("button[aria-pressed='false']").last().click();
      await expect(list).toHaveCount(0);
      await expect.poll(() => level.getAttribute("aria-label")).not.toBe(before);
      await expectSheet(page, language.id, id);
      await expectNoForeignWords(page, language, "after another level");

      const lists = page.getByRole("button", { name: LIST_BUTTON });
      for (let index = 0; index < (await lists.count()); index += 1) {
        const name = (await lists.nth(index).getAttribute("aria-label")) ?? `list ${index}`;
        await lists.nth(index).click();
        await expect(list).toBeVisible();
        await expectNoForeignWords(page, language, name);
        await list.getByRole("button", { name: text("dialog.close"), exact: true }).click();
        await expect(list).toHaveCount(0);
      }

      const print = page.getByRole("button", { name: text("cardPage.print"), exact: true });
      await print.click();
      await expect.poll(() => printCalls(page)).toBe(1);
      await print.click();
      const reprint = page.getByRole("dialog", { name: text("reprint.title"), exact: true });
      await expect(reprint).toBeVisible();
      await expect(reprint.getByRole("button", { name: text("reprint.new"), exact: true })).toBeVisible();
      await expectNoForeignWords(page, language, "the reprint question");
      await reprint.getByRole("button", { name: text("reprint.same"), exact: true }).click();
      await expect.poll(() => printCalls(page)).toBe(2);
    });
  }
}
