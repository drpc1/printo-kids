// Provenance: english-version (phase 2; S-72, GitHub 700)
// Protects the card pages on /en/: Generate and Print, the accessible name of the sheet, the bar controls (character,
// level, currency, mode, switches) with English names and level descriptions, the reprint dialog, the "Remembered for
// {name}" note, and on a 360 px phone a bar whose controls do not overlap with the English words. Also the profile
// corner (the create form, the list, the read-only summary, the delete question, the own picture) and the badges of the
// catalog thumbnails with their accessible names. The Polish pages keep their own specs. The sheet's printed words and
// the game view are translated in later phases.
import { expect, test, type Locator, type Page } from "@playwright/test";

const PROFILES_KEY = "printo-kids:child-profiles";
const ACTIVE_KEY = "printo-kids:active-profile";

const PNG_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const POLISH_LETTERS = /[ąćęłńóśźż]/i;

/** Ania, with the given card settings, as the chosen profile of the device. */
async function seedAnia(page: Page, cards: Record<string, unknown>): Promise<void> {
  await page.addInitScript(
    ([profilesKey, activeKey, settings]) => {
      if (localStorage.getItem(profilesKey) === null) {
        const profile = { id: "e2e-en", name: "Ania", character: "kot", cards: JSON.parse(settings) as unknown };
        localStorage.setItem(profilesKey, JSON.stringify({ profiles: [profile] }));
        localStorage.setItem(activeKey, "e2e-en");
      }
    },
    [PROFILES_KEY, ACTIVE_KEY, JSON.stringify(cards)] as const,
  );
}

async function pickOwnPicture(page: Page, name: string, mimeType: string, buffer: Buffer): Promise<void> {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("dialog").getByRole("button", { name: "Your own picture", exact: true }).click();
  await (await chooser).setFiles({ name, mimeType, buffer });
}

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
    await expect(dialog).toContainText("The child would get the same task again. Make a new card?");
    await expect(dialog.getByRole("button", { name: "Print the same one", exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "New card", exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeVisible();
  });

  test("/en/money: the currency and level lists are in English, with the sign where English puts it", async ({
    page,
  }) => {
    await page.goto("/en/money");
    await expect(page.getByRole("switch", { name: "Colours" })).toBeVisible();

    const currencies = await openList(page, "Currency: £", "Currency");
    await expect(row(currencies, "złoty")).toContainText("coins and notes in złoty");
    await expect(row(currencies, "dollars")).toContainText("notes in dollars");
    await row(currencies, "euros").click();
    await expect(page.getByRole("button", { name: "Currency: €", exact: true })).toBeVisible();

    const levels = await openList(page, "Level: medium", "Choose a level");
    await expect(row(levels, "easy")).toContainText("€1 and €2 coins, small piles");
    await expect(row(levels, "hard")).toContainText("coins and notes up to €100, more pieces often means less money");
    await row(levels, "easy").click();
    await expect(page.getByRole("button", { name: "Level: easy", exact: true })).toBeVisible();

    await generate(page, "Which has more");
    await expect(page.getByRole("button", { name: "Print", exact: true })).toBeVisible();
  });

  test("/en/clock: the mode and level lists are in English", async ({ page }) => {
    await page.goto("/en/clock");
    const levels = await openList(page, "Level: 1", "Choose a level");
    await expect(row(levels, "Level 2")).toContainText("whole hours and half past");
    await levels.getByRole("button", { name: "Close", exact: true }).click();

    const modes = await openList(page, "Mode: Read", "Choose a mode");
    await expect(row(modes, "Draw")).toContainText("the child draws the hands");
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

test.describe("English profile corner and catalog badges", () => {
  test.beforeEach(({ page: _page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  });

  test("/en/maze: a profile is created, listed, summarised and deleted in English", async ({ page }) => {
    await page.goto("/en/maze");
    await page.getByRole("button", { name: "Profile", exact: true }).click();

    const form = page.getByRole("dialog", { name: "Name", exact: true });
    await expect(form.getByRole("button", { name: "Cancel", exact: true })).toBeVisible();
    await expect(form.getByRole("button", { name: "Close", exact: true })).toBeVisible();
    await form.getByRole("button", { name: "Create", exact: true }).click();
    await expect(form.getByRole("alert")).toHaveText("Enter a name");
    await form.getByLabel("Name:", { exact: true }).fill("Ania");
    await expect(form.getByText("Favourite character:", { exact: true })).toBeVisible();
    await form.getByRole("button", { name: "Character: None", exact: true }).click();
    const favourites = page.getByRole("dialog", { name: "Favourite character", exact: true });
    await favourites.getByRole("button", { name: "Dog", exact: true }).click();
    await form.getByRole("button", { name: "Create", exact: true }).click();

    // A level chosen on the bar is the profile's first remembered card setting.
    const levels = await openList(page, "Level: 3", "Choose a level");
    await row(levels, "Level 1").click();
    await expect(page.getByText("Remembered for Ania", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Ania", exact: true }).click();
    const list = page.getByRole("dialog", { name: "Profile", exact: true });
    await expect(list.getByRole("button", { name: "Delete Ania", exact: true })).toBeVisible();
    await expect(list.getByRole("button", { name: "No profile", exact: true })).toBeVisible();
    await list.getByRole("button", { name: "Add profile", exact: true }).click();
    await form.getByLabel("Name:", { exact: true }).fill("ania");
    await form.getByRole("button", { name: "Create", exact: true }).click();
    await expect(form.getByRole("alert")).toHaveText("That name is already taken");
    await form.getByRole("button", { name: "Cancel", exact: true }).click();

    await list.getByRole("button", { name: "Edit Ania", exact: true }).click();
    const summary = page.getByRole("dialog", { name: "Ania", exact: true });
    await expect(summary).toContainText("The settings of each card are remembered automatically");
    await expect(summary.getByRole("list", { name: "Cards with this profile’s settings" })).toContainText(
      "MazeLevel 1 ›",
    );
    await summary.getByText("Default (15)", { exact: true }).click();
    await expect(summary.getByRole("list", { name: "Cards with default settings" })).toBeVisible();
    expect(await summary.innerText()).not.toMatch(POLISH_LETTERS);
    await summary.getByRole("button", { name: "Close", exact: true }).click();

    await page.getByRole("button", { name: "Ania", exact: true }).click();
    await list.getByRole("button", { name: "Delete Ania", exact: true }).click();
    const question = page.getByRole("dialog", { name: "Delete Ania’s profile?", exact: true });
    await expect(question.getByRole("button", { name: "Cancel", exact: true })).toBeVisible();
    await question.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.getByRole("button", { name: "Profile", exact: true })).toBeVisible();
  });

  test("/en/maze: the character list is in the English alphabet, on the bar and in the profile form", async ({
    page,
  }) => {
    const names = [
      "None",
      ...["Father Christmas", "Penguin", "Polar bear", "Reindeer", "Snowman"],
      ...["Cat", "Dinosaur", "Dog", "Dragon", "Fairy", "Firefighter", "Mermaid", "Robot", "Rocket"],
      ...["Toy car", "Unicorn", "Your own picture", "Close"],
    ];
    await page.clock.setFixedTime(new Date(2026, 11, 10, 12));
    await page.goto("/en/maze");

    await page.getByRole("button", { name: /^Character: / }).click();
    const bar = page.getByRole("dialog", { name: "Choose a character" });
    await expect(bar.getByRole("button")).toHaveText(names);
    await bar.getByRole("button", { name: "Close", exact: true }).click();

    await page.getByRole("button", { name: "Profile", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Character: None", exact: true }).click();
    const favourites = page.getByRole("dialog", { name: "Favourite character", exact: true });
    await expect(favourites.getByRole("button")).toHaveText(names);
  });

  test("/en/maze: the own picture is changed and refused in English", async ({ page }) => {
    await page.goto("/en/maze");
    const bar = page.getByRole("button", { name: /^Character: / });
    const characters = page.getByRole("dialog", { name: "Choose a character" });

    await bar.click();
    await pickOwnPicture(page, "a.txt", "text/plain", Buffer.from("not a picture"));
    await expect(characters.getByRole("alert")).toHaveText("Choose a JPEG, PNG or WebP file.");
    await pickOwnPicture(page, "a.png", "image/png", Buffer.from(PNG_BASE64, "base64"));
    await expect(characters).toHaveCount(0);

    await bar.click();
    await expect(characters.getByRole("button", { name: "Change", exact: true })).toBeVisible();
  });

  test("/en/: the badge of a thumbnail, its accessible name and the profile window are in English", async ({
    page,
  }) => {
    await seedAnia(page, {
      labirynt: { level: "lat5" },
      sudoku: { size: 9, level: "latwy", symbols: "shapes", colors: true },
    });
    await page.goto("/en/");

    await expect(page.getByRole("link", { name: "Maze, level 3", exact: true })).toBeVisible();
    await expect(page.locator('[data-badge-for="labirynt"]')).toHaveText("level 3");
    await expect(page.getByRole("link", { name: "Sudoku, 9×9 · easy", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Ania", exact: true }).click();
    await page.getByRole("button", { name: "Edit Ania", exact: true }).click();
    const summary = page.getByRole("dialog", { name: "Ania", exact: true });
    const used = summary.getByRole("list", { name: "Cards with this profile’s settings" });
    await expect(used).toContainText("Sudoku9×9 · easy · shapes · colours ›");
    await expect(summary.getByText("Default (14)", { exact: true })).toBeVisible();
    expect(await summary.innerText()).not.toMatch(POLISH_LETTERS);
  });
});

test.describe("English bar on a 360 px phone", () => {
  test.beforeEach(({ page: _page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone-360", "the narrowest screen");
  });

  test("/en/: the arrow of a profile row never wraps to a line of its own", async ({ page }) => {
    await seedAnia(page, { sudoku: { size: 9, level: "sredni", symbols: "shapes", colors: true } });
    await page.goto("/en/");
    await page.getByRole("button", { name: "Ania", exact: true }).click();
    await page.getByRole("button", { name: "Edit Ania", exact: true }).click();
    const detail = page.getByRole("dialog", { name: "Ania", exact: true }).getByText("9×9 · medium · shapes · colours");
    await expect(detail).toBeVisible();

    // The width at which the row starts to wrap depends on the font, so every phone width is tried.
    const lastLines = new Map<number, string>();
    const lineCounts = new Set<number>();
    for (let width = 320; width <= 430; width += 2) {
      await page.setViewportSize({ width, height: 780 });
      const lines = await detail.evaluate((element) => {
        const range = document.createRange();
        const byTop = new Map<number, string>();
        const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        for (let node = texts.nextNode(); node; node = texts.nextNode()) {
          const text = node.textContent ?? "";
          for (let index = 0; index < text.length; index++) {
            if (!text[index].trim()) continue;
            range.setStart(node, index);
            range.setEnd(node, index + 1);
            const top = Math.round(range.getBoundingClientRect().top);
            byTop.set(top, (byTop.get(top) ?? "") + text[index]);
          }
        }
        return [...byTop.values()];
      });
      lastLines.set(width, lines[lines.length - 1]);
      lineCounts.add(lines.length);
    }
    // Both layouts were seen, so the widths around the first wrap were tried too.
    expect([...lineCounts].sort()).toEqual([1, 2]);
    expect([...lastLines].filter(([, line]) => !line.endsWith("colours›"))).toEqual([]);
  });

  const PAGES = [
    { path: "/en/maze", sheet: "Maze", bar: [/^Character: /, /^Level: /], switches: [] },
    {
      path: "/en/money",
      sheet: "Which has more",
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
