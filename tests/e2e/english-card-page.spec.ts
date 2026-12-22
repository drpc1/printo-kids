// Provenance: english-version (phase 2; S-72, GitHub 700)
// Protects the card pages on /en/: Generate and Print, the accessible name of the sheet, the bar controls (character,
// level, currency, mode, switches) with English names and level descriptions, the reprint dialog, the "Remembered for
// {name}" note, and on a 360 px phone a bar whose controls do not overlap with the English words. The Polish pages keep
// their own specs. The sheet's printed words, the profile corner and the game view are translated in later phases.
import { expect, test, type Locator, type Page } from "@playwright/test";

const PROFILES_KEY = "printo-kids:child-profiles";
const ACTIVE_KEY = "printo-kids:active-profile";

/** A row of a list on the bar: its accessible name starts with the option's name, then comes its description. */
function row(dialog: Locator, name: string): Locator {
  return dialog.getByRole("button", { name: new RegExp(`^${name}(?=\\s|$)`) });
}

async function openList(page: Page, button: string, title: string): Promise<Locator> {
  await page.getByRole("button", { name: button, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: title });
  await expect(dialog).toBeVisible();
  return dialog;
}

async function generate(page: Page, sheet: string): Promise<void> {
  await page.getByRole("button", { name: "Generate", exact: true }).click();
  await expect(page.getByRole("img", { name: sheet, exact: true })).toBeVisible();
}

test.describe("English card pages", () => {
  test.beforeEach(({ page: _page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  });

  test("/en/maze: Generate, Print, the level list and the character list are in English", async ({ page }) => {
    await page.goto("/en/maze");
    await generate(page, "Maze");
    await expect(page.getByRole("button", { name: "Print", exact: true })).toBeVisible();

    const levels = await openList(page, "Level: 3", "Choose a level");
    await expect(row(levels, "Level 1")).toContainText("widest paths, short route");
    await expect(row(levels, "Level 1")).toContainText("usually around age 3");
    await expect(row(levels, "Level 6")).toContainText("narrowest paths, start and finish in the corners");
    await levels.getByRole("button", { name: "Close", exact: true }).click();
    await expect(levels).toHaveCount(0);

    await page.getByRole("button", { name: /^Character: / }).click();
    const characters = page.getByRole("dialog", { name: "Choose a character" });
    await expect(characters.getByRole("button", { name: "None", exact: true })).toBeVisible();
    await expect(characters.getByRole("button", { name: "Your own picture", exact: true })).toBeVisible();
    await characters.getByRole("button", { name: "Dinosaur", exact: true }).click();
    await expect(page.getByRole("button", { name: "Character: Dinosaur", exact: true })).toBeVisible();
  });

  test("/en/maze: a second Print asks in English before printing the same card", async ({ page }) => {
    await page.addInitScript(() => {
      window.print = () => undefined;
    });
    await page.goto("/en/maze");
    await generate(page, "Maze");
    await page.getByRole("button", { name: "Print", exact: true }).click();
    await page.getByRole("button", { name: "Print", exact: true }).click();

    const dialog = page.getByRole("dialog", { name: "This card has been printed" });
    await expect(dialog).toContainText("Your child would get the same task again. Make a new card?");
    await expect(dialog.getByRole("button", { name: "Print the same one", exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "New card", exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeVisible();
  });

  test("/en/money: the currency and level lists are in English, with the sign where English puts it", async ({
    page,
  }) => {
    await page.goto("/en/money");
    await expect(page.getByRole("switch", { name: "Colours" })).toBeVisible();

    const currencies = await openList(page, "Currency: zł", "Currency");
    await expect(row(currencies, "złoty")).toContainText("coins and notes in złoty");
    await expect(row(currencies, "dollars")).toContainText("notes in dollars");
    await row(currencies, "euros").click();
    await expect(page.getByRole("button", { name: "Currency: €", exact: true })).toBeVisible();

    const levels = await openList(page, "Level: medium", "Choose a level");
    await expect(row(levels, "easy")).toContainText("€1 and €2 coins, small piles");
    await expect(row(levels, "hard")).toContainText("coins and notes up to €100, the number of pieces often misleads");
    await row(levels, "easy").click();
    await expect(page.getByRole("button", { name: "Level: easy", exact: true })).toBeVisible();

    await generate(page, "Who has more");
    await expect(page.getByRole("button", { name: "Print", exact: true })).toBeVisible();
  });

  test("/en/clock: the mode and level lists are in English", async ({ page }) => {
    await page.goto("/en/clock");
    const levels = await openList(page, "Level: 1", "Choose a level");
    await expect(row(levels, "Level 2")).toContainText("whole hours and half past");
    await levels.getByRole("button", { name: "Close", exact: true }).click();

    const modes = await openList(page, "Mode: Read", "Choose a mode");
    await expect(row(modes, "Draw")).toContainText("your child draws the hands");
    await row(modes, "Match").click();
    await expect(page.getByRole("button", { name: "Mode: Match", exact: true })).toBeVisible();
    await expect(page.getByRole("switch", { name: "24 h" })).toBeVisible();

    await generate(page, "Clock");
    await expect(page.getByRole("button", { name: "Print", exact: true })).toBeVisible();
  });

  test("a bar change of a profile says Remembered for the child", async ({ page }) => {
    await page.addInitScript(
      ([profilesKey, activeKey]) => {
        if (localStorage.getItem(profilesKey) === null) {
          localStorage.setItem(
            profilesKey,
            JSON.stringify({ profiles: [{ id: "e2e-en", name: "Ania", character: "kot" }] }),
          );
          localStorage.setItem(activeKey, "e2e-en");
        }
      },
      [PROFILES_KEY, ACTIVE_KEY] as const,
    );
    await page.goto("/en/maze");
    await expect(page.getByRole("button", { name: "Character: Cat", exact: true })).toBeVisible();

    const levels = await openList(page, "Level: 3", "Choose a level");
    await row(levels, "Level 1").click();
    await expect(page.getByText("Remembered for Ania", { exact: true })).toBeVisible();

    // {name} is the child, so the button says whose favourite the character becomes, not that the child does.
    await page.getByRole("button", { name: "Character: Cat", exact: true }).click();
    const characters = page.getByRole("dialog", { name: "Choose a character" });
    await characters.getByRole("button", { name: "Dog", exact: true }).click();
    await page.getByRole("button", { name: "Character: Dog", exact: true }).click();
    await expect(characters.getByRole("button", { name: "Set as favourite for Ania", exact: true })).toBeVisible();
  });
});

test.describe("English bar on a 360 px phone", () => {
  test.beforeEach(({ page: _page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone-360", "the narrowest screen");
  });

  const PAGES = [
    { path: "/en/maze", sheet: "Maze", bar: [/^Character: /, /^Level: /], switches: [] },
    {
      path: "/en/money",
      sheet: "Who has more",
      bar: [/^Character: /, /^Level: /, /^Currency: /],
      switches: ["Colours"],
    },
    { path: "/en/clock", sheet: "Clock", bar: [/^Character: /, /^Level: /, /^Mode: /], switches: ["24 h"] },
  ];

  for (const { path, sheet, bar, switches } of PAGES) {
    test(`${path}: the bar, Generate and Print do not overlap or leave the screen`, async ({ page }) => {
      await page.goto(path);
      await generate(page, sheet);

      const controls = [
        ...bar.map((name) => page.getByRole("button", { name })),
        ...switches.map((name) => page.getByRole("switch", { name })),
        page.getByRole("button", { name: "Generate", exact: true }),
        page.getByRole("button", { name: "Print", exact: true }),
      ];
      const boxes = [];
      for (const control of controls) {
        const box = await control.boundingBox();
        expect(box).not.toBeNull();
        if (box !== null) boxes.push(box);
      }
      const width = page.viewportSize()?.width ?? 0;
      for (const [index, box] of boxes.entries()) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        for (const other of boxes.slice(index + 1)) {
          const apart =
            box.x + box.width <= other.x ||
            other.x + other.width <= box.x ||
            box.y + box.height <= other.y ||
            other.y + other.height <= box.y;
          expect(apart).toBe(true);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
});
