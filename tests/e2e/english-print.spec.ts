// Provenance: english-version (phase 4; S-72, GitHub 700)
// Protects the printed sheets on /en/: every card draws its instruction (the maze its captions) in English and stays
// one A4 page under print media, and the English catalog shows the thumbnails with English words. The texts are
// compared with the English dictionary; whether they fit the bubble and the margins is checked by the unit tests.
import { expect, test, type Page } from "@playwright/test";
import { t } from "../../src/i18n/t.ts";
import { CARD_KINDS, thumbnailOf } from "../../src/lib/cards.ts";
import { allInstructions } from "../../src/lib/sheet/card-instructions.ts";

const MM = 96 / 25.4;
const A4 = { width: Math.round(210 * MM), height: Math.round(297 * MM) };
const POLISH_LETTERS = /[ąćęłńóśźż]/i;

/** Every word on the sheet in drawing order: an instruction that takes two lines reads as one sentence again. */
async function sheetText(page: Page): Promise<string> {
  const lines = await page.locator("#worksheet-home svg").last().locator("text").allTextContents();
  return lines.map((line) => line.trim()).join(" ");
}

test.describe("English print", () => {
  test.beforeEach(({ page: _page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "the spec sets its own viewport");
  });
  test.use({ viewport: A4 });

  for (const { id, href } of CARD_KINDS) {
    test(`/en${href}: the sheet of ${id} is in English and prints as one A4 page`, async ({ page }) => {
      await page.goto(`/en${href}`);
      await page.getByRole("button", { name: "Generate", exact: true }).click();
      const sheet = page.locator("#worksheet-home svg").last();
      await expect(sheet).toBeVisible();

      const text = await sheetText(page);
      const expected =
        id === "labirynt"
          ? [t("en", "sheet.label.finish")]
          : allInstructions("en")
              .filter(({ card }) => card === id)
              .map((instruction) => instruction.text);
      expect(expected.length).toBeGreaterThan(0);
      expect(
        expected.some((words) => text.includes(words)),
        `"${text.slice(0, 120)}" has none of: ${expected.join(" | ")}`,
      ).toBe(true);
      expect(text).not.toMatch(POLISH_LETTERS);

      await page.emulateMedia({ media: "print" });
      const box = await sheet.boundingBox();
      expect(box?.width).toBeCloseTo(A4.width, -1);
      expect(box?.height).toBeCloseTo(A4.height, -1);
      const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      expect(pageHeight).toBeLessThanOrEqual(A4.height + 1);
    });
  }

  test("/en/: the catalog shows the English thumbnail of every card and the pictures load", async ({ page }) => {
    await page.goto("/en/");
    for (const { id } of CARD_KINDS) {
      const picture = page.locator(`img[src="${thumbnailOf("en", id)}"]`);
      await picture.scrollIntoViewIfNeeded();
      await expect(picture).toHaveCount(1);
      await expect
        .poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0), {
          message: id,
        })
        .toBe(true);
    }
  });
});
