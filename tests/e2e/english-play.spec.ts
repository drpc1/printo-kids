// Provenance: english-version (phase 6; S-72, GitHub 700)
// Protects the game views on /en/, on a 360 px phone: every one of the twelve cards opens from "Solve on screen", names the
// view, its fields and its buttons in English, leaves through the "Game in progress" question, and has a speaker that
// reads the English sentence in a British voice (speech-mock.ts). A Polish voice alone gives no speaker. The rules of
// the games and the Polish names are in the *-on-screen.spec.ts files, the speaker in depth in play-speaker.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { t } from "../../src/i18n/t.ts";
import {
  LOCAL_BRITISH,
  LOCAL_POLISH,
  mockSpeech,
  SPEAKER_SELECTOR,
  speechLog,
  TOOL_SELECTOR,
  type MockVoice,
} from "./speech-mock";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "the views are checked on the narrowest phone");
});

const POLISH_LETTERS = /[ąćęłńóśźż]/i;
/** Polish words of the game views without Polish letters. */
const POLISH_WORDS =
  /\b(karta|plansza|gumka|obrazek|pole|puste|podane|wiersz|kolumna|tarcza|zegar|meta|cofnij|gotowe|koło|kwadrat|serce|romb|kropla)\b/i;

interface GameCard {
  path: string;
  title: string;
  /** Bar choice made before Generate: the bar button, the option, and what the bar then shows when it is shorter. */
  bar?: readonly [string, string, string?];
  /** Names that must be in the view: the board and one of its fields or tools. */
  names: readonly RegExp[];
  sentence: string;
  /** The first move, after which leaving asks. */
  move: (view: Locator) => Promise<void>;
}

async function joinDots(view: Locator, from: string, to: string): Promise<void> {
  await view.locator(`[data-dot='${from}']`).click();
  await view.locator(`[data-dot='${to}']`).click();
}

const CARDS: readonly GameCard[] = [
  {
    path: "/en/sudoku",
    title: "Sudoku",
    names: [/^Board$/, /^Row 1, column 1: (empty|\w+, given)$/, /^Rubber$/],
    sentence: "Fill in the empty squares. No repeats in any row, column or box.",
    move: async (view) => {
      // A symbol the given cells already use up is off.
      await view.locator(TOOL_SELECTOR).and(view.locator(":enabled")).first().click();
      await view.locator("[data-cell]:not([data-given])").first().click();
    },
  },
  {
    path: "/en/shop",
    title: "Little Shop",
    names: [/^Card$/, /^Item 1$/, /^Pile of money 1$/, /^Rubber$/],
    sentence: "How much do you pay? Match each price to the right money.",
    move: (view) => joinDots(view, "good-0", "pile-0"),
  },
  {
    path: "/en/money",
    title: "Which has more",
    names: [/^Card$/, /^Row 1$/, /^Less than$/, /^Equal to$/, /^Greater than$/, /^Rubber$/],
    sentence: "Where is there more money? Put in a sign: greater than, less than or equal to.",
    move: async (view) => {
      await view.getByRole("button", { name: "Greater than" }).click();
      await view.locator("[data-sign-field]").first().click();
    },
  },
  {
    path: "/en/odd-one-out",
    title: "Odd one out",
    names: [/^Card$/, /^Picture 1\.1$/],
    sentence: "Choose the odd one out in each row.",
    move: async (view) => {
      await view.locator("[data-picture-field]").first().click();
    },
  },
  {
    path: "/en/size-order",
    title: "Smallest to largest",
    names: [/^Card$/, /^Picture 1\.1$/],
    sentence: "Put the pictures in order from the smallest. Drag them with your finger.",
    move: async (view) => {
      for (const key of ["ArrowRight", " ", "ArrowRight"]) {
        await view.press(key);
      }
    },
  },
  {
    path: "/en/sequences",
    title: "Sequences",
    names: [/^Card$/, /^Row 1, box \d+: empty$/, /^(Circle|Square|Triangle|Star|Heart|Cross|Arrow|Diamond|Moon|Drop)$/],
    sentence: "What goes in the empty box? Fill it in.",
    move: async (view) => {
      await view.locator(TOOL_SELECTOR).first().click();
    },
  },
  {
    path: "/en/shadows",
    title: "Shadows",
    names: [/^Card$/, /^Picture 1$/, /^Shadow 1$/, /^Rubber$/],
    sentence: "Match each picture to its shadow.",
    move: (view) => joinDots(view, "picture-0", "shadow-0"),
  },
  {
    path: "/en/clock",
    title: "Clock",
    bar: ["Mode", "Read"],
    names: [
      /^Card$/,
      /^Clock face 1$/,
      /^Clock face 1, hour: empty$/,
      /^Clock face 1, minutes: empty$/,
      /^Previous clock face$/,
      /^Next clock face$/,
      /^Number keypad$/,
      /^Next$/,
    ],
    sentence: "What time is it? Write it under the clock.",
    move: async (view) => {
      await view.getByRole("button", { name: "7", exact: true }).click();
    },
  },
  {
    path: "/en/clock",
    title: "Clock",
    bar: ["Mode", "Match"],
    names: [/^Card$/, /^Clock face 1$/, /^Digital clock 1$/, /^Rubber$/],
    sentence: "Match each clock to its time.",
    move: (view) => joinDots(view, "dial-0", "digital-0"),
  },
  {
    path: "/en/math-crossword",
    title: "Maths crossword",
    names: [/^Board$/, /^Box 1: empty$/, /^Number keypad$/, /^Delete$/, /^Done$/],
    sentence: "Fill in the crossword. Read the sums across and down.",
    move: async (view) => {
      await view.locator("[data-blank]").first().click();
      await view.getByRole("button", { name: "1", exact: true }).click();
    },
  },
  {
    path: "/en/coding",
    title: "Coding",
    names: [/^Card$/, /^Box 1$/, /^Right arrow$/, /^Left arrow$/, /^Up arrow$/, /^Down arrow$/, /^Rubber$/],
    sentence: "Use arrows to show the shortest way to the finish. One arrow is one step.",
    move: async (view) => {
      await view.getByRole("button", { name: "Right arrow" }).click();
    },
  },
  {
    path: "/en/number-maze",
    title: "Number maze",
    names: [/^Card$/, /^1, row 1, column 1$/],
    sentence: "Move your finger along the numbers: one, two, three and so on, from start to finish.",
    move: async (view) => {
      await view.press("ArrowRight");
    },
  },
  {
    path: "/en/count",
    title: "Counting",
    names: [/^Card$/, /^Row 1: empty$/, /^Picture 1$/, /^Previous row$/, /^Next row$/, /^Box for the dots$/],
    sentence: "Count the pictures. Put in the same number of dots.",
    move: async (view) => {
      await view.getByRole("button", { name: "Box for the dots" }).click();
    },
  },
  {
    path: "/en/count",
    title: "Counting",
    bar: ["Level", "Level 4", "4"],
    names: [/^Card$/, /^Kind 1: empty$/, /^Picture 1$/, /^Number keypad$/, /^Next$/],
    sentence: "Count the matching pictures. Write how many there are.",
    move: async (view) => {
      await view.getByRole("button", { name: "7", exact: true }).click();
    },
  },
];

/** The page, and the bar choice when there is one: some pages have two games. */
function labelOf(card: GameCard): string {
  return card.bar === undefined ? card.path : `${card.path} (${card.bar[1]})`;
}

async function openGame(page: Page, card: GameCard, voices: readonly MockVoice[]): Promise<Locator> {
  await mockSpeech(page, voices);
  await page.goto(card.path);
  if (card.bar !== undefined) {
    const [bar, option, shown = option] = card.bar;
    await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
    await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
    await expect(page.getByRole("button", { name: `${bar}: ${shown}` })).toBeVisible();
  }
  await page.getByRole("button", { name: "Generate", exact: true }).click();
  await page.getByRole("button", { name: "Solve on screen", exact: true }).click();
  const view = page.getByRole("dialog", { name: `${card.title} on screen`, exact: true });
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

function expectEnglish(words: readonly string[]): void {
  expect(words.filter((word) => POLISH_LETTERS.test(word) || POLISH_WORDS.test(word))).toEqual([]);
}

async function expectInsideWindow(page: Page, part: Locator, label: string): Promise<void> {
  const box = await part.boundingBox();
  const size = page.viewportSize();
  expect(box, label).not.toBeNull();
  expect(size, label).not.toBeNull();
  if (box === null || size === null) {
    return;
  }
  expect(box.x, label).toBeGreaterThanOrEqual(0);
  expect(box.y, label).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width, label).toBeLessThanOrEqual(size.width);
  expect(box.y + box.height, label).toBeLessThanOrEqual(size.height);
}

for (const card of CARDS) {
  test(`${labelOf(card)}: the game view, its speaker and the question on leaving are in English`, async ({ page }) => {
    const view = await openGame(page, card, [LOCAL_POLISH, LOCAL_BRITISH]);
    const words = await wordsOf(view);
    for (const name of [/^Leave$/, /^Check$/, ...card.names]) {
      expect(
        words.some((word) => name.test(word)),
        `${String(name)} in ${words.slice(0, 30).join(" | ")}`,
      ).toBe(true);
    }
    expectEnglish(words);

    const speaker = view.getByRole("button", { name: "Read the instruction", exact: true });
    await expectInsideWindow(page, speaker, "speaker");
    await speaker.click();
    expect((await speechLog(page)).spoken).toEqual([
      { text: card.sentence, voice: LOCAL_BRITISH.name, lang: LOCAL_BRITISH.lang },
    ]);
    await speaker.click();
    await expect(speaker).toHaveAttribute("aria-pressed", "false");

    await card.move(view);
    await view.getByRole("button", { name: "Leave", exact: true }).click();
    const ask = page.getByRole("dialog", { name: "Game in progress. Leave?", exact: true });
    await expect(ask).toBeVisible();
    await expect(ask).toContainText("The board will not be saved.");
    expectEnglish(await wordsOf(ask));
    await expectInsideWindow(page, ask, "question");
    await ask.getByRole("button", { name: "Stay", exact: true }).click();
    await expect(ask).toHaveCount(0);
    expectEnglish(await wordsOf(view));
    await view.getByRole("button", { name: "Leave", exact: true }).click();
    await ask.getByRole("button", { name: "Leave", exact: true }).click();
    await expect(view).toHaveCount(0);
  });

  test(`${labelOf(card)}: a Polish voice alone gives no speaker`, async ({ page }) => {
    const view = await openGame(page, card, [LOCAL_POLISH]);
    await expect(view.getByRole("button", { name: "Leave", exact: true })).toBeVisible();
    await expect(view.locator(SPEAKER_SELECTOR)).toHaveCount(0);
  });
}

test("/en/number-maze: the captions on the board are the English words of the sheet, inside the window", async ({
  page,
}) => {
  const card = CARDS.find(({ path }) => path === "/en/number-maze");
  if (card === undefined) {
    throw new Error("no number maze");
  }
  const view = await openGame(page, card, [LOCAL_BRITISH]);
  const captions = view.locator("[data-label]");
  await expect(captions).toHaveText([t("en", "sheet.label.start"), "Finish"]);
  await expectInsideWindow(page, captions.first(), "Start");
  await expectInsideWindow(page, captions.last(), "Finish");
});

/** A card of `CARDS` by its address, so a new card in the list does not change which one a test opens. */
function cardAt(path: string): GameCard {
  const card = CARDS.find((candidate) => candidate.path === path);
  if (card === undefined) throw new Error(`no card at ${path}`);
  return card;
}

test("/en/sudoku: a solved board offers a new board in English", async ({ page }) => {
  const view = await openGame(page, cardAt("/en/sudoku"), [LOCAL_BRITISH]);
  const cells = view.locator("[data-cell]");
  const size = Math.sqrt(await cells.count());
  const block = { rows: Math.floor(Math.sqrt(size)), columns: size / Math.floor(Math.sqrt(size)) };
  const board = await cells.evaluateAll((elements) =>
    elements.map((element) => {
      const given = element.getAttribute("data-given");
      return given === null ? null : Number(given);
    }),
  );
  const solution = solve(board, size, block);
  expect(solution).not.toBeNull();
  for (const [index, symbol] of (solution ?? []).entries()) {
    if (board[index] === null) {
      await cells.nth(index).click();
      await view.locator(`button[data-symbol="${symbol}"]`).click();
    }
  }
  await view.getByRole("button", { name: "Check", exact: true }).click();
  await expect(view.getByRole("button", { name: "New board", exact: true })).toBeVisible();
});

function solve(
  cells: readonly (number | null)[],
  size: number,
  block: { rows: number; columns: number },
): number[] | null {
  const at = cells.indexOf(null);
  if (at === -1) {
    return cells.map((cell) => cell ?? 0);
  }
  const blockOf = (index: number): string =>
    `${Math.floor(Math.floor(index / size) / block.rows)}-${Math.floor((index % size) / block.columns)}`;
  for (let symbol = 0; symbol < size; symbol += 1) {
    const clash = cells.some(
      (cell, index) =>
        cell === symbol &&
        (Math.floor(index / size) === Math.floor(at / size) ||
          index % size === at % size ||
          blockOf(index) === blockOf(at)),
    );
    if (!clash) {
      const solved = solve(cells.with(at, symbol), size, block);
      if (solved !== null) {
        return solved;
      }
    }
  }
  return null;
}
