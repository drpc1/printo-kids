// Provenance: english-version (phase 1; S-72, GitHub 700)
// Protects the English catalog and the pages Astro renders on the server: on /en/ the card titles are English and in
// English alphabetical order, the skill chips and the on-screen switch are English and still filter, a thumbnail leads
// to /en/<card> with an English heading, sentence and <title>, and /en/how-it-works has English headings, card rows in
// the same order as the catalog and "Open …" links to /en/…. The Polish catalog and page keep their own specs.
// The flows are the same on every screen size, so they run on desktop Chromium only.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { thumbnailTagProblems } from "./thumbnail-tags";

const PROFILES_KEY = "printo-kids:child-profiles";
const ACTIVE_KEY = "printo-kids:active-profile";

const ENGLISH_TITLES = [
  "Clock",
  "Coding",
  "Copy the picture",
  "Counting",
  "Graphic dictation",
  "Little Shop",
  "Maths crossword",
  "Maze",
  "Nonogram",
  "Number maze",
  "Odd one out",
  "Pre-writing patterns",
  "Sequences",
  "Shadows",
  "Smallest to largest",
  "Sudoku",
  "Symmetry",
  "Which has more",
];

function shownTitles(page: Page, selector = "a[data-card-title]"): Promise<string[]> {
  return page
    .locator(selector)
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("data-card-title") ?? ""));
}

// A row of "How it works" is the <details> whose summary holds the h3 with its title.
function rowFor(page: Page, title: string): Locator {
  return page.locator("details", { has: page.getByRole("heading", { level: 3, name: title, exact: true }) });
}

function groupFor(page: Page, name: string): Locator {
  return page.locator("section", { has: page.getByRole("heading", { level: 2, name, exact: true }) });
}

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

test("the English catalog lists English titles in English alphabetical order", async ({ page }) => {
  await page.goto("/en/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  await expect(page.getByText("Choose a card and print it.")).toBeVisible();

  const shown = await shownTitles(page);
  expect(shown).toEqual(ENGLISH_TITLES);
  expect(shown).toEqual([...shown].sort((a, b) => a.localeCompare(b, "en-GB")));
  const links = page.getByRole("list").getByRole("link");
  for (const [index, name] of ENGLISH_TITLES.entries()) {
    await expect(links.nth(index)).toHaveAccessibleName(name);
  }
  await expect(page.locator("[data-on-screen-tag]").first()).toHaveText("Interactive");
  // The English tags stand in one column in the top right corner, Interactive first.
  expect(await thumbnailTagProblems(page)).toEqual([]);
  // The feedback form of the page language (each language has its own).
  await expect(page.getByRole("link", { name: /^Share feedback/ })).toHaveAttribute(
    "href",
    /^https:\/\/(forms\.gle|docs\.google\.com\/forms)\//,
  );
});

test("the English chips are in English alphabetical order and filter the catalog with the switch", async ({ page }) => {
  await page.goto("/en/");
  const group = page.getByRole("group", { name: "What shall we practise today?" });
  await expect(group.getByRole("button")).toHaveText([
    "All",
    "Drawing",
    "Logic",
    "Numbers",
    "Spotting details",
    "Time and money",
  ]);

  await group.getByRole("button", { name: "Logic", exact: true }).click();
  expect(await shownTitles(page, "a[data-card-title]:visible")).toEqual([
    "Coding",
    "Maze",
    "Nonogram",
    "Odd one out",
    "Sequences",
    "Sudoku",
  ]);
  await group.getByRole("switch", { name: "Interactive cards" }).click();
  expect(await shownTitles(page, "a[data-card-title]:visible")).toEqual([
    "Coding",
    "Odd one out",
    "Sequences",
    "Sudoku",
  ]);

  // The tags on a thumbnail use the chip names, in the chip order.
  const money = page.locator("li", { has: page.locator('a[data-card-title="Which has more"]') });
  await expect(money.locator("[data-skill-tag]")).toHaveText(["Numbers", "Time and money"]);
});

test("a thumbnail leads to the English card page with an English heading and title", async ({ page }) => {
  await page.goto("/en/");
  await page.getByRole("link", { name: "Maze", exact: true }).click();

  await expect(page).toHaveURL(/\/en\/maze$/);
  await expect(page).toHaveTitle("PrintoKids - Maze");
  await expect(page.getByRole("heading", { level: 1, name: "Maze", exact: true })).toBeVisible();
  await expect(page.getByText("Generate the ‘Maze’ card and print it on A4 paper.")).toBeVisible();

  await page.goto("/en/math-crossword");
  await expect(page).toHaveTitle("PrintoKids - Maths crossword");
  await expect(page.getByRole("heading", { level: 1, name: "Maths crossword", exact: true })).toBeVisible();
});

test("a remembered badge names the thumbnail with its English title", async ({ page }) => {
  await page.addInitScript(
    ([profilesKey, activeKey]) => {
      if (localStorage.getItem(profilesKey) === null) {
        localStorage.setItem(
          profilesKey,
          JSON.stringify({
            profiles: [
              {
                id: "e2e-en",
                name: "Ania",
                character: "kot",
                cards: { sudoku: { size: 6, level: "sredni", symbols: "shapes", colors: false } },
              },
            ],
          }),
        );
        localStorage.setItem(activeKey, "e2e-en");
      }
    },
    [PROFILES_KEY, ACTIVE_KEY] as const,
  );
  await page.goto("/en/");

  await expect(page.locator('a[data-card-title="Sudoku"]')).toHaveAccessibleName(/^Sudoku, \S/);
});

test("How it works is in English, with the card rows in catalog order", async ({ page }) => {
  await page.goto("/en/how-it-works");
  await expect(page).toHaveTitle("PrintoKids - How it works");
  await expect(page.getByRole("heading", { level: 1, name: "How it works" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Settings and rules", "Cards", "Good to know"]);
  await expect(page.getByRole("link", { name: "All cards", exact: true })).toHaveAttribute("href", "/en/");

  const rules = await groupFor(page, "Settings and rules").getByRole("heading", { level: 3 }).allTextContents();
  expect(rules).toEqual([
    "Cards on screen",
    "Character and your own picture",
    "Levels",
    "Child profile and favourite character",
  ]);

  await expect(groupFor(page, "Cards").getByRole("heading", { level: 3 })).toHaveText(ENGLISH_TITLES);
  const maze = rowFor(page, "Maze");
  await maze.locator("summary").click();
  await expect(maze.locator("p").first()).toContainText("from the start at the top to the finish at the bottom");
  await expect(maze.getByRole("link", { name: "Open Maze", exact: true })).toHaveAttribute("href", "/en/maze");

  const screen = rowFor(page, "Cards on screen");
  await screen.locator("summary").click();
  await expect(screen).toContainText("‘Interactive’ tag");
  await expect(screen).toContainText("‘Interactive cards’ switch");
  await expect(screen).toContainText(
    "Clock, Coding, Counting, Little Shop, Maths crossword, Number maze, Odd one out, Sequences, Shadows, Smallest to largest, Sudoku and Which has more",
  );
});
