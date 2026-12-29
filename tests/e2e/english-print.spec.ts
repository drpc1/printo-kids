// Provenance: english-version (phase 4; S-72, GitHub 700), german-version (phase 1: every translated language),
// french-version (phase 4; S-76, GitHub 704: two more tight cards, "Kodowanie" without a character on one page,
// and its start word inside the line of the circle, on the sheet and in the game),
// portuguese-version (phase 4; S-75, GitHub 703: the bubbles in a wide font, as on Linux)
// Protects the printed sheets of every translated language (translations.ts): every card draws its
// instruction (the maze its captions) in that language and stays one A4 page under print media, and the catalog shows
// the thumbnails with words of that language. The texts are compared with its dictionary. No drawn word enters the 10 mm
// margin at the sides, where a longer text grows, and on the cards with the longest instructions the bubble of the widest character holds the text as the
// browser draws it; the unit tests check the same for every card and character, but only with an estimated text width.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { localizedPath } from "../../src/i18n/paths.ts";
import { t } from "../../src/i18n/t.ts";
import { CARD_KINDS, cardTitle, thumbnailOf, type CardKindId } from "../../src/lib/cards.ts";
import { CODING_SHEET } from "../../src/lib/coding/sheet.ts";
import { allInstructions } from "../../src/lib/sheet/card-instructions.ts";
import { TRANSLATIONS } from "./translations";

const MM = 96 / 25.4;
const A4 = { width: Math.round(210 * MM), height: Math.round(297 * MM) };

/** The usual size of the start word as a share of the radius of its circle. */
const USUAL_WORD = CODING_SHEET.startTextShare / CODING_SHEET.startCircleShare;

const MARGIN_MM = 10;
/** The captions of the maze end exactly at the margin, so their box differs from it by a fraction of a pixel. */
const MARGIN_TOLERANCE_MM = 0.2;

/** The cards whose instruction has the least room beside a character, on the level with the longest sentence. */
const TIGHTEST: readonly { id: CardKindId; settings: Record<string, unknown> & { level?: string } }[] = [
  { id: "sudoku", settings: { size: 9, level: "sredni" } },
  { id: "nonogram", settings: { level: "trudny" } },
  { id: "liczby", settings: { level: "poziom6" } },
  { id: "krzyzowka", settings: { level: "poziom7" } },
  { id: "kodowanie", settings: { level: "poziom1", mode: "zapisz" } },
  { id: "kodowanie", settings: { level: "poziom4", mode: "zapisz" } },
  { id: "odnajmniejszego", settings: {} },
  { id: "szlaczki", settings: { level: "poziom3" } },
];
/** The drawing that fills most of its square, so it leaves the narrowest bubble (src/lib/sheet/character.ts). */
const WIDEST_CHARACTER = "krab";
/** Wide letters of almost the same width on Windows and macOS (Verdana) and on Linux (DejaVu Sans). */
const WIDE_FONT = '#worksheet-home svg text { font-family: Verdana, "DejaVu Sans" !important; }';

/**
 * The words of the sheet that enter the left or the right margin, with how far from the edge they are in mm. Only the
 * sides: the browser's box of a text has empty room above the letters, so its top says nothing about the ink.
 */
function wordsInMargin(sheet: Locator): Promise<string[]> {
  return sheet.evaluate((svg, margin) => {
    const page = svg.getBoundingClientRect();
    const mm = page.width / 210;
    return [...svg.querySelectorAll("text")].flatMap((text) => {
      const box = text.getBoundingClientRect();
      const room = Math.min(box.left - page.left, page.right - box.right);
      return room / mm < margin ? [`${text.textContent}: ${(room / mm).toFixed(1)} mm`] : [];
    });
  }, MARGIN_MM - MARGIN_TOLERANCE_MM);
}

/**
 * The room between the corners of the capital letters and the line of the start circle, in units of the drawing, for a
 * word drawn smaller than usual so that it fits; 1 for a word of the usual size. A capital letter reaches 0.36 of the
 * font size above and below the centre (`baselineShift`).
 */
function shrunkWordRoom(text: SVGElement | HTMLElement, usualShare: number): number {
  const circle = text.parentElement?.querySelector("circle");
  const numberOf = (element: Element | null | undefined, name: string) => Number(element?.getAttribute(name));
  const size = numberOf(text, "font-size");
  const radius = numberOf(circle, "r");
  if (size / radius > usualShare - 0.001) {
    return 1;
  }
  const width = (text as SVGTextElement).getComputedTextLength();
  return radius - numberOf(circle, "stroke-width") / 2 - Math.hypot(width / 2, 0.36 * size);
}

/** Every word on the sheet in drawing order: an instruction that takes two lines reads as one sentence again. */
async function sheetText(page: Page): Promise<string> {
  const lines = await page.locator("#worksheet-home svg").last().locator("text").allTextContents();
  return lines.map((line) => line.trim()).join(" ");
}

for (const { id: language, name, foreign } of TRANSLATIONS) {
  test.describe(`${name} print`, () => {
    test.beforeEach(({ page: _page }, testInfo) => {
      test.skip(testInfo.project.name !== "chromium", "the spec sets its own viewport");
    });
    test.use({ viewport: A4 });

    for (const { id, href } of CARD_KINDS) {
      test(`/${language}${href}: the sheet of ${id} is in ${name} and prints as one A4 page`, async ({ page }) => {
        await page.goto(localizedPath(language, href));
        await page.getByRole("button", { name: t(language, "cardPage.generate"), exact: true }).click();
        const sheet = page.locator("#worksheet-home svg").last();
        await expect(sheet).toBeVisible();

        const text = await sheetText(page);
        const expected =
          id === "labirynt"
            ? [t(language, "sheet.label.finish")]
            : allInstructions(language)
                .filter(({ card }) => card === id)
                .map((instruction) => instruction.text);
        expect(expected.length).toBeGreaterThan(0);
        expect(
          expected.some((words) => text.includes(words)),
          `"${text.slice(0, 120)}" has none of: ${expected.join(" | ")}`,
        ).toBe(true);
        expect(text).not.toMatch(foreign.letters);

        await page.emulateMedia({ media: "print" });
        const box = await sheet.boundingBox();
        expect(box?.width).toBeCloseTo(A4.width, -1);
        expect(box?.height).toBeCloseTo(A4.height, -1);
        const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
        expect(pageHeight).toBeLessThanOrEqual(A4.height + 1);
        expect(await wordsInMargin(sheet)).toEqual([]);
      });
    }

    for (const { id, settings } of TIGHTEST) {
      const card = [id, settings.level].filter((part) => part !== undefined).join(" ");
      test(`the bubble of the widest character holds the ${name} instruction of ${card} in a wide font`, async ({
        page,
      }) => {
        await page.addInitScript(
          ([key, value]) => {
            localStorage.setItem(key, value);
          },
          [
            "printo-kids:last-used",
            JSON.stringify({ character: WIDEST_CHARACTER, cards: { [id]: settings } }),
          ] as const,
        );
        await page.goto(localizedPath(language, CARD_KINDS.find((kind) => kind.id === id)?.href ?? ""));
        await page.getByRole("button", { name: t(language, "cardPage.generate"), exact: true }).click();
        const sheet = page.locator("#worksheet-home svg").last();
        await expect(sheet).toBeVisible();
        await page.addStyleTag({ content: WIDE_FONT });
        await page.emulateMedia({ media: "print" });

        // The band is the group with the character, the bubble and the lines of the instruction.
        const band = await sheet.evaluate((svg, character) => {
          const group = [...svg.querySelectorAll(`image[href="/characters/${character}.webp"]`)]
            .map((image) => image.parentElement)
            .find((parent) => parent?.querySelector(":scope > rect") !== null);
          const bubble = group?.querySelector(":scope > rect")?.getBoundingClientRect();
          const lines = [...(group?.querySelectorAll(":scope > text") ?? [])];
          return {
            words: lines.map((line) => line.textContent).join(" "),
            outside: lines
              .filter((line) => {
                const box = line.getBoundingClientRect();
                return (
                  bubble === undefined ||
                  box.left <= bubble.left ||
                  box.right >= bubble.right ||
                  box.top <= bubble.top ||
                  box.bottom >= bubble.bottom
                );
              })
              .map((line) => line.textContent),
          };
        }, WIDEST_CHARACTER);
        const sentences = allInstructions(language).filter(({ card }) => card === id);
        expect(sentences.map((sentence) => sentence.text)).toContain(band.words);
        expect(band.outside).toEqual([]);
        expect(await wordsInMargin(sheet)).toEqual([]);
      });
    }

    test(`the start circle of kodowanie holds the ${name} word on the smallest cells and in the game`, async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const cards = { kodowanie: { level: "poziom4", mode: "zapisz" } };
        localStorage.setItem("printo-kids:last-used", JSON.stringify({ character: "none", cards }));
      });
      await page.goto(localizedPath(language, "/coding"));
      await page.getByRole("button", { name: t(language, "cardPage.generate"), exact: true }).click();
      const sheet = page.locator("#worksheet-home svg").last();
      const word = sheet.getByText(t(language, "sheet.label.start"), { exact: true });
      await expect(word).toBeVisible();
      await page.emulateMedia({ media: "print" });
      const room = await word.evaluate((text) => {
        const circle = text.parentElement?.querySelector("circle")?.getBoundingClientRect();
        const box = text.getBoundingClientRect();
        return circle === undefined ? null : Math.min(box.left - circle.left, circle.right - box.right);
      });
      expect(room).toBeGreaterThan(0);
      expect(await word.evaluate(shrunkWordRoom, USUAL_WORD)).toBeGreaterThan(0);
      const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      expect(pageHeight).toBeLessThanOrEqual(A4.height + 1);
      expect(await wordsInMargin(sheet)).toEqual([]);
      await page.emulateMedia({ media: null });

      await page.getByRole("button", { name: t(language, "play.open"), exact: true }).click();
      const onBoard = page
        .getByRole("dialog", {
          name: t(language, "play.title", { title: cardTitle(language, "kodowanie") }),
          exact: true,
        })
        .getByText(t(language, "sheet.label.start"), { exact: true });
      await expect(onBoard).toBeVisible();
      expect(await onBoard.evaluate(shrunkWordRoom, USUAL_WORD)).toBeGreaterThan(0);
    });

    test(`/${language}/: the catalog shows the ${name} thumbnail of every card and the pictures load`, async ({
      page,
    }) => {
      await page.goto(localizedPath(language, "/"));
      for (const { id } of CARD_KINDS) {
        const picture = page.locator(`img[src="${thumbnailOf(language, id)}"]`);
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
}
