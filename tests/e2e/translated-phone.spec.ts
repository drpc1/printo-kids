// Provenance: german-version (phase 4; S-73, GitHub 701)
// Protects the translated languages (translations.ts) on the narrowest phone, 360 px, where long words do the most
// harm. The catalog of each: titles, tags and thumbnails stay in their column and the chips on the screen. The game
// views of each, apart from English, which has its own english-play.spec.ts: every one of the twelve cards opens, has no
// foreign word, its button labels fit, and the speaker reads the instruction of that language in a voice of that
// language, while voices of other languages alone give no speaker. The sentences are written out for every language in
// src/lib/play/screen-instructions.test.ts, so here they come from the dictionary.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { localizedPath } from "../../src/i18n/paths.ts";
import { t, type PlainMessageKey } from "../../src/i18n/t.ts";
import { CARD_KINDS, cardTitle, type CardKindId } from "../../src/lib/cards.ts";
import {
  LOCAL_ENGLISH,
  LOCAL_POLISH,
  mockSpeech,
  PAGE_VOICE,
  SPEAKER_SELECTOR,
  speechLog,
  type MockVoice,
} from "./speech-mock";
import { thumbnailTagProblems } from "./thumbnail-tags";
import { foreignWords, TRANSLATIONS, type TranslatedLanguage } from "./translations";

const LAST_USED_KEY = "printo-kids:last-used";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "the longest words are checked on the narrowest phone");
});

interface Game {
  card: CardKindId;
  /** Remembered settings, where a card has more than one sentence. */
  settings?: Record<string, unknown>;
  sentence: PlainMessageKey;
}

const GAMES: readonly Game[] = [
  { card: "sudoku", sentence: "sheet.sudoku.instruction" },
  { card: "sklepik", sentence: "sheet.sklepik.instruction" },
  { card: "pieniadze", sentence: "speech.pieniadze.instruction" },
  { card: "niepasuje", sentence: "speech.niepasuje.instruction" },
  { card: "odnajmniejszego", sentence: "speech.odnajmniejszego.instruction" },
  { card: "sekwencje", sentence: "sheet.sekwencje.instruction" },
  { card: "cienie", sentence: "sheet.cienie.instruction" },
  { card: "zegar", settings: { mode: "odczytaj" }, sentence: "sheet.zegar.odczytaj.instruction" },
  { card: "zegar", settings: { mode: "odczytaj", h24: true }, sentence: "sheet.zegar.odczytaj.instruction" },
  { card: "zegar", settings: { mode: "polacz" }, sentence: "sheet.zegar.polacz.instruction" },
  { card: "krzyzowka", sentence: "sheet.krzyzowka.instruction" },
  { card: "kodowanie", settings: { mode: "zapisz" }, sentence: "sheet.kodowanie.zapisz.instruction" },
  { card: "kodowanie", settings: { mode: "wykonaj" }, sentence: "speech.kodowanie.wykonaj.instruction" },
  { card: "liczby", settings: { level: "poziom1" }, sentence: "speech.liczby.byOne.instruction" },
  { card: "liczby", settings: { level: "poziom5" }, sentence: "speech.liczby.byTwo.instruction" },
  { card: "liczby", settings: { level: "poziom6" }, sentence: "speech.liczby.byFive.instruction" },
  { card: "policz", settings: { answerMode: "kropki" }, sentence: "speech.policz.kropki.instruction" },
  { card: "policz", settings: { answerMode: "zakresl" }, sentence: "speech.policz.zakresl.instruction" },
  { card: "policz", settings: { level: "poziom2", answerMode: "wpisz" }, sentence: "sheet.policz.wpisz.instruction" },
  { card: "policz", settings: { level: "poziom4" }, sentence: "sheet.policz.wymieszane.instruction" },
];

function pathOf(card: CardKindId): string {
  const kind = CARD_KINDS.find(({ id }) => id === card);
  if (kind === undefined) {
    throw new Error(`no card ${card}`);
  }
  return kind.href;
}

async function openGame(
  page: Page,
  { id }: TranslatedLanguage,
  game: Game,
  voices: readonly MockVoice[],
): Promise<Locator> {
  await mockSpeech(page, voices);
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [LAST_USED_KEY, JSON.stringify({ character: "none", cards: { [game.card]: game.settings ?? {} } })] as const,
  );
  await page.goto(localizedPath(id, pathOf(game.card)));
  await page.getByRole("button", { name: t(id, "cardPage.generate"), exact: true }).click();
  await page.getByRole("button", { name: t(id, "play.open"), exact: true }).click();
  const title = t(id, "play.title", { title: cardTitle(id, game.card) });
  const view = page.getByRole("dialog", { name: title, exact: true });
  await expect(view).toBeVisible();
  return view;
}

/** Every accessible name and every text of the view. */
async function wordsOf(view: Locator): Promise<string[]> {
  const names = await view
    .locator("[aria-label]")
    .evaluateAll((elements) => elements.map((element) => element.getAttribute("aria-label") ?? ""));
  const texts = await view.locator("text, h2, p, button").allTextContents();
  return [...names, ...texts].map((word) => word.trim()).filter((word) => word !== "");
}

/** Buttons with a label wider than themselves or outside the window. */
function buttonProblems(view: Locator): Promise<string[]> {
  return view.locator("button").evaluateAll((buttons) =>
    buttons.flatMap((button) => {
      const box = button.getBoundingClientRect();
      const name = button.getAttribute("aria-label") ?? button.textContent;
      const problems: string[] = [];
      if (button.scrollWidth > button.clientWidth + 1) problems.push(`${name}: the label does not fit`);
      if (box.left < 0 || box.right > window.innerWidth) problems.push(`${name}: outside the window`);
      return problems;
    }),
  );
}

for (const language of TRANSLATIONS) {
  const { id, name, foreign } = language;

  test(`/${id}/: titles, tags and chips stay inside their column`, async ({ page }) => {
    await page.goto(localizedPath(id, "/"));
    const group = page.getByRole("group", { name: t(id, "catalog.skillFilter") });
    await expect(group).toBeVisible();

    const problems = await page.evaluate(() => {
      const found: string[] = [];
      const inside = (part: DOMRect, whole: { left: number; right: number }) =>
        part.left >= whole.left - 0.5 && part.right <= whole.right + 0.5;
      /** The drawn words, not the box around them: a long word runs out of a box that keeps its width. */
      const textBoxes = (element: Element): DOMRect[] => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return [...range.getClientRects()];
      };
      for (const item of document.querySelectorAll("li[data-skills]")) {
        const column = item.getBoundingClientRect();
        for (const box of textBoxes(item)) {
          if (!inside(box, column)) found.push(`${item.textContent.trim().slice(0, 60)}: outside its column`);
        }
      }
      for (const chip of document.querySelectorAll("[data-skill-filter] button")) {
        const box = chip.getBoundingClientRect();
        if (!inside(box, { left: 0, right: window.innerWidth })) found.push(`${chip.textContent}: off the screen`);
        if (textBoxes(chip).some((text) => !inside(text, box))) found.push(`${chip.textContent}: wider than its chip`);
      }
      if (document.documentElement.scrollWidth > window.innerWidth) found.push("the page scrolls sideways");
      return found;
    });
    expect(problems).toEqual([]);
    expect(await page.locator("li[data-skills]").count()).toBe(CARD_KINDS.length);
    expect(await thumbnailTagProblems(page)).toEqual([]);
  });

  if (id === "en") {
    continue;
  }
  const voice = PAGE_VOICE[id];

  for (const game of GAMES) {
    const settings = Object.entries(game.settings ?? {}).map(([field, value]) =>
      value === true ? field : String(value),
    );
    const label = [`/${id}${pathOf(game.card)}`, ...settings].join(" ");

    test(`${label}: the game view is in ${name} and the speaker reads its ${name} sentence`, async ({ page }) => {
      const view = await openGame(page, language, game, [LOCAL_POLISH, LOCAL_ENGLISH, voice]);
      const words = await wordsOf(view);
      expect(words).toContain(t(id, "play.exit"));
      expect(foreignWords(words, foreign)).toEqual([]);
      expect(await buttonProblems(view)).toEqual([]);

      const speaker = view.getByRole("button", { name: t(id, "play.readInstruction"), exact: true });
      await speaker.click();
      await expect(speaker).toHaveAttribute("aria-pressed", "true");
      expect((await speechLog(page)).spoken).toEqual([
        { text: t(id, game.sentence), voice: voice.name, lang: voice.lang },
      ]);
      await speaker.click();
      await expect(speaker).toHaveAttribute("aria-pressed", "false");
    });

    test(`${label}: without a ${name} voice there is no speaker`, async ({ page }) => {
      const view = await openGame(page, language, game, [LOCAL_POLISH, LOCAL_ENGLISH]);
      await expect(view.getByRole("button", { name: t(id, "play.exit"), exact: true })).toBeVisible();
      await expect(view.locator(SPEAKER_SELECTOR)).toHaveCount(0);
    });
  }

  test(`/${id}/sudoku: the question on leaving is in ${name} and fits the window`, async ({ page }) => {
    const view = await openGame(page, language, GAMES[0], [voice]);
    // The first symbol the given cells leave free, then an empty cell.
    await view.locator("button[data-symbol]:enabled").first().click();
    await view.locator("[data-cell]:not([data-given])").first().click();
    await view.getByRole("button", { name: t(id, "play.exit"), exact: true }).click();
    const ask = page.getByRole("dialog", { name: t(id, "play.leave.title"), exact: true });
    await expect(ask).toBeVisible();
    await expect(ask).toContainText(t(id, "play.leave.description"));
    expect(foreignWords(await wordsOf(ask), foreign)).toEqual([]);
    expect(await buttonProblems(ask)).toEqual([]);
    await ask.getByRole("button", { name: t(id, "play.leave.stay"), exact: true }).click();
    await expect(ask).toHaveCount(0);
    await expect(view).toBeVisible();
  });
}
