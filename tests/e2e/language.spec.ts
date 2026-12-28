// Provenance: i18n-foundation (phase 3; F-04, GitHub 699), german-version (phase 1: the switch is a button with a list)
// Protects the language versions together in the browser: the language of a page comes from its address (`lang` and
// `hreflang`), the switch beside the profile corner shows the code of the page's language and lists every language, a
// choice moves to the same page in it and is remembered, the page's own language can be chosen too and keeps the card
// on the screen, the Polish alias moves to the remembered language until "Polski" is chosen again, a blocked store
// breaks nothing, the links of the profile window keep the page's language, the list works from the keyboard and beside
// the profile window, and on a phone the switch keeps clear of the profile corner and "Wszystkie karty". The switch is
// never printed. A page carries the texts of its own language only, and no JavaScript file holds a dictionary
// (one-dictionary-per-page). The proof slice (footer, "Wszystkie karty") is English on /en/… and Polish on /pl/….
import { expect, test, type Locator, type Page } from "@playwright/test";
import { MESSAGES } from "../../src/i18n/dictionaries.ts";
import { DEFAULT_LANGUAGE, LANGUAGES, type LanguageId } from "../../src/i18n/languages.ts";
import { t } from "../../src/i18n/t.ts";

const LANGUAGE_KEY = "printo-kids:language";
const PROFILES_KEY = "printo-kids:child-profiles";
const ACTIVE_KEY = "printo-kids:active-profile";
// 40 code points, the longest name the profile form accepts (src/lib/child-profiles.ts).
const LONG_NAME = "Aleksandra Maksymiliana Wierzbicka-Nowak";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error("element has no box");
  }
  return box;
}

function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** The switch of a Polish page. */
function polishSwitch(page: Page): Locator {
  return page.getByRole("button", { name: "PL Polski, zmień język", exact: true });
}

/** The switch of an English page. */
function englishSwitch(page: Page): Locator {
  return page.getByRole("button", { name: "EN English, change language", exact: true });
}

/** Opens the list of a page by its switch; the window is named in the language of the page. */
async function openList(button: Locator, title: "Język" | "Language"): Promise<Locator> {
  await button.click();
  const list = button.page().getByRole("dialog", { name: title, exact: true });
  await expect(list).toBeVisible();
  return list;
}

function option(list: Locator, name: string): Locator {
  // A row reads "Polski (PL)": the name of the language, then the country of its variant.
  return list.getByRole("link", { name: new RegExp(`^${name} \\(`) });
}

/** Every row is a 44 px target. The laid-out height, because the window opens with a zoom. */
async function expectTallRows(list: Locator): Promise<void> {
  const heights = await list
    .getByRole("link")
    .evaluateAll((links) => links.map((link) => (link as HTMLElement).offsetHeight));
  expect(heights).toHaveLength(LANGUAGES.length);
  for (const height of heights) {
    expect(height).toBeGreaterThanOrEqual(44);
  }
}

/** The long plain texts of a dictionary that stand in the page as written: no quotes, parameters or escaped "<". */
function longTexts(language: LanguageId): string[] {
  return Object.values(MESSAGES[language]).filter(
    (message): message is string => typeof message === "string" && message.length >= 20 && !/["\\{<]/.test(message),
  );
}

function rememberedLanguage(page: Page): Promise<string | null> {
  return page.evaluate((key) => localStorage.getItem(key), LANGUAGE_KEY);
}

async function seedProfile(page: Page, name: string): Promise<void> {
  // Seed once: the init script runs on every navigation and must not overwrite later changes.
  await page.addInitScript(
    ([profilesKey, activeKey, profileName]) => {
      if (localStorage.getItem(profilesKey) === null) {
        localStorage.setItem(
          profilesKey,
          JSON.stringify({
            profiles: [
              {
                id: "e2e-lang",
                name: profileName,
                character: "kot",
                cards: { sudoku: { size: 6, level: "sredni", symbols: "shapes", colors: false } },
              },
            ],
          }),
        );
        localStorage.setItem(activeKey, "e2e-lang");
      }
    },
    [PROFILES_KEY, ACTIVE_KEY, name] as const,
  );
}

test.describe("on desktop", () => {
  test.beforeEach(({ page: _page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  });

  test("the catalog of every language carries it in lang and hreflang", async ({ page }) => {
    for (const { id, tag } of LANGUAGES) {
      const path = `/${id}/`;
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", tag);
      const alternates = await page
        .locator('link[rel="alternate"]')
        .evaluateAll((links) =>
          links.map((link) => [link.getAttribute("hreflang"), new URL(link.getAttribute("href") ?? "").pathname]),
        );
      expect(alternates, path).toEqual([
        ...LANGUAGES.map((language) => [language.hreflang, `/${language.id}/`]),
        ["x-default", "/pl/"],
      ]);
    }
  });

  for (const { id, prefix } of [
    ...LANGUAGES.map((language) => ({ id: language.id, prefix: `/${language.id}` })),
    { id: DEFAULT_LANGUAGE, prefix: "" },
  ]) {
    test(`the pages at ${prefix}/ carry the texts of ${id} only, and no script holds a dictionary`, async ({
      page,
    }) => {
      const own = longTexts(id);
      const foreign = LANGUAGES.flatMap((language) => (language.id === id ? [] : longTexts(language.id))).filter(
        (text) => !own.includes(text),
      );
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const scripts = new Map<string, Promise<string>>();
      page.on("response", (response) => {
        if (new URL(response.url()).pathname.endsWith(".js")) scripts.set(response.url(), response.text());
      });

      for (const path of ["/maze", "/", "/how-it-works"]) {
        const response = await page.goto(prefix + path);
        const html = (await response?.text()) ?? "";
        await expect(page.locator("astro-island").getByRole("button").first()).toBeVisible();
        expect(
          own.filter((text) => !html.includes(text)),
          `${path}: its own texts`,
        ).toEqual([]);
        expect(
          foreign.filter((text) => html.includes(text)),
          `${path}: texts of other languages`,
        ).toEqual([]);
      }

      expect(scripts.size).toBeGreaterThan(0);
      for (const [url, body] of scripts) {
        const code = await body;
        expect(
          [...own, ...foreign].filter((text) => code.includes(text)),
          url,
        ).toEqual([]);
      }
      expect(errors).toEqual([]);
    });
  }

  test("the switch on /pl/maze lists the languages, moves to /en/maze, remembers English and the footer is in English", async ({
    page,
  }) => {
    await page.goto("/pl/maze?from=e2e");
    await expect(page.getByRole("link", { name: "Jak to działa", exact: true })).toBeVisible();
    const onPolish = polishSwitch(page);
    await expect(onPolish).toHaveText("PL");
    await expect(onPolish).toHaveAttribute("title", "Język");
    const size = await boxOf(onPolish);
    expect(size.width).toBeGreaterThanOrEqual(44);
    expect(size.height).toBeGreaterThanOrEqual(44);

    const list = await openList(onPolish, "Język");
    // Alphabetically by the name of each language, not in the order of the registry.
    await expect(list.getByRole("link")).toHaveText([
      "Deutsch (DE)",
      "English (UK)",
      "Español (ES)",
      "Français (FR)",
      "Polski (PL)",
      "Português (PT)",
    ]);
    await expect(list.getByRole("button", { name: "Zamknij", exact: true })).toBeVisible();
    await expect(option(list, "Polski")).toHaveAttribute("aria-current", "true");
    const toEnglish = option(list, "English");
    await expect(toEnglish).not.toHaveAttribute("aria-current");
    await expect(toEnglish).toHaveAttribute("lang", "en-GB");
    await expect(toEnglish).toHaveAttribute("hreflang", "en");
    await expect(toEnglish).toHaveAttribute("href", "/en/maze?from=e2e");
    await expectTallRows(list);

    await toEnglish.click();
    await expect(page).toHaveURL(/\/en\/maze\?from=e2e$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
    expect(await rememberedLanguage(page)).toBe("en");

    await expect(page.getByRole("link", { name: "How it works", exact: true })).toHaveAttribute(
      "href",
      "/en/how-it-works",
    );
    await expect(page.getByRole("link", { name: "Share feedback (opens in a new tab)" })).toBeVisible();
    const allCards = page.getByRole("link", { name: "All cards", exact: true });
    await expect(allCards).toHaveAttribute("title", "All cards");
    await expect(allCards).toHaveAttribute("href", "/en/");
    await expect(page.getByRole("link", { name: "Jak to działa", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Generate" })).toBeVisible();

    const onEnglish = englishSwitch(page);
    await expect(onEnglish).toHaveText("EN");
    await expect(onEnglish).toHaveAttribute("title", "Language");
    const english = await openList(onEnglish, "Language");
    await expect(english.getByRole("button", { name: "Close", exact: true })).toBeVisible();
    await expect(option(english, "English")).toHaveAttribute("aria-current", "true");
    await expect(option(english, "Polski")).toHaveAttribute("lang", "pl");
    await expect(option(english, "Polski")).toHaveAttribute("href", "/pl/maze?from=e2e");
  });

  test("the language of the page can be chosen: it is remembered and the card stays on the screen", async ({
    page,
  }) => {
    // English is remembered, and a link leads to the Polish page.
    await page.addInitScript((key) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, "en");
    }, LANGUAGE_KEY);
    await page.goto("/pl/maze");
    await page.getByRole("button", { name: "Generuj" }).click();
    const maze = page.getByRole("img", { name: "Labirynt" });
    await expect(maze).toBeVisible();
    const drawn = await maze.innerHTML();

    const list = await openList(polishSwitch(page), "Język");
    await option(list, "Polski").click();
    await expect(list).toHaveCount(0);
    expect(await rememberedLanguage(page)).toBe("pl");
    expect(new URL(page.url()).pathname).toBe("/pl/maze");
    expect(await maze.innerHTML()).toBe(drawn);

    await page.goto("/maze");
    await expect(polishSwitch(page)).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/maze");
  });

  test("the list works from the keyboard, closes without a choice and does not open the profile window", async ({
    page,
  }) => {
    await seedProfile(page, "Ania");
    await page.goto("/pl/maze");
    const button = polishSwitch(page);
    const list = page.getByRole("dialog", { name: "Język", exact: true });

    await button.focus();
    await page.keyboard.press("Enter");
    await expect(list).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(option(list, "Polski")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(list).toHaveCount(0);
    await expect(button).toBeFocused();

    await button.click();
    await expect(list).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(list).toHaveCount(0);
    await expect(button).toBeFocused();
    expect(await rememberedLanguage(page)).toBeNull();
    expect(new URL(page.url()).pathname).toBe("/pl/maze");

    // The profile window opens and closes beside it, and the list still works after that.
    await page.getByRole("button", { name: "Ania", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Profil", exact: true })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await button.focus();
    await page.keyboard.press("Enter");
    await expect(option(list, "Polski")).toBeFocused();
    // Back from Polski over Français and Español.
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(option(list, "English")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/en\/maze$/);
    expect(await rememberedLanguage(page)).toBe("en");
  });

  test("a choice closes the list before the page is left, so Back does not bring it back open", async ({ page }) => {
    // Playwright's browser keeps no page for Back, so the page is held here instead: after the switch has handled the
    // click, the link is not followed.
    await page.addInitScript(() => {
      window.addEventListener("click", (event) => {
        if ((event.target as Element).closest("a") !== null) event.preventDefault();
      });
    });
    await page.goto("/pl/maze");
    const list = await openList(polishSwitch(page), "Język");
    await option(list, "English").click();
    await expect(list).toHaveCount(0);
    expect(await rememberedLanguage(page)).toBe("en");
    expect(new URL(page.url()).pathname).toBe("/pl/maze");
  });

  test("a visit to /en/… alone does not remember English", async ({ page }) => {
    await page.goto("/en/maze");
    await expect(englishSwitch(page)).toBeVisible();
    expect(await rememberedLanguage(page)).toBeNull();
    await page.goto("/maze");
    await expect(polishSwitch(page)).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/maze");
  });

  test("the Polish alias moves to the remembered English until Polski is chosen", async ({ page }) => {
    // F6: which documents painted, kept in this tab across the move (the Polish alias must not show before it).
    await page.addInitScript(() => {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const painted = JSON.parse(sessionStorage.getItem("e2e-painted") ?? "[]") as string[];
          painted.push(`${location.pathname} ${entry.name}`);
          sessionStorage.setItem("e2e-painted", JSON.stringify(painted));
        }
      }).observe({ type: "paint", buffered: true });
    });
    await page.goto("/pl/maze");
    await option(await openList(polishSwitch(page), "Język"), "English").click();
    await expect(page).toHaveURL(/\/en\/maze$/);

    await page.evaluate(() => {
      sessionStorage.removeItem("e2e-painted");
    });
    await page.goto("/maze?x=1#top");
    await expect(page).toHaveURL(/\/en\/maze\?x=1#top$/);
    await expect(page.getByRole("link", { name: "How it works", exact: true })).toBeVisible();
    const painted = () => page.evaluate(() => JSON.parse(sessionStorage.getItem("e2e-painted") ?? "[]") as string[]);
    // The probe sees the English page paint, and nothing of the alias painted before it.
    await expect.poll(painted).toContain("/en/maze first-contentful-paint");
    expect((await painted()).filter((entry) => entry.startsWith("/maze "))).toEqual([]);

    await option(await openList(englishSwitch(page), "Language"), "Polski").click();
    await expect(page).toHaveURL(/\/pl\/maze\?x=1$/);
    expect(await rememberedLanguage(page)).toBe("pl");

    await page.goto("/maze");
    await expect(page.getByRole("link", { name: "Jak to działa", exact: true })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/maze");
    // The same probe does see the alias paint when it stays.
    await expect.poll(painted).toContain("/maze first-contentful-paint");
  });

  test("a blocked store breaks neither the page nor the switch", async ({ page }) => {
    await page.addInitScript(() => {
      const blocked = () => {
        throw new DOMException("The store is blocked", "SecurityError");
      };
      Storage.prototype.getItem = blocked;
      Storage.prototype.setItem = blocked;
      Storage.prototype.removeItem = blocked;
    });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/maze");
    expect(new URL(page.url()).pathname).toBe("/maze");
    await page.getByRole("button", { name: "Generuj" }).click();
    await expect(page.getByRole("img", { name: "Labirynt" })).toBeVisible();

    await option(await openList(polishSwitch(page), "Język"), "English").click();
    await expect(page).toHaveURL(/\/en\/maze$/);
    await expect(page.getByRole("link", { name: "How it works", exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("the links of the profile window on /en/ lead to /en/…", async ({ page }) => {
    await seedProfile(page, "Ania");
    await page.goto("/en/");
    await page.getByRole("button", { name: "Ania", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Edit Ania" }).click();
    const used = dialog.getByRole("list", { name: "Cards with this profile’s settings" }).getByRole("link");
    await expect(used.first()).toBeVisible();
    // The folded "Default" row is closed, so its links are read from the DOM, not the accessibility tree.
    const hrefs = await dialog
      .locator("a[href]")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs.length).toBeGreaterThan(1);
    for (const href of hrefs) {
      expect(href).toMatch(/^\/en\/[a-z-]+$/);
    }
  });

  test("the switch stands beside the corner on the catalog and alone on Jak to działa", async ({ page }) => {
    await seedProfile(page, "Ania");
    await page.goto("/pl/");
    const corner = await boxOf(page.getByRole("button", { name: "Ania", exact: true }));
    const languageSwitch = await boxOf(polishSwitch(page));
    expect(overlaps(corner, languageSwitch)).toBe(false);
    expect(languageSwitch.x + languageSwitch.width).toBeLessThanOrEqual(corner.x);

    await page.goto("/pl/how-it-works");
    const list = await openList(polishSwitch(page), "Język");
    await expect(option(list, "English")).toHaveAttribute("href", "/en/how-it-works");
  });

  test("the switch and its open list are not printed", async ({ page }) => {
    for (const path of ["/pl/maze", "/pl/", "/pl/how-it-works"]) {
      await page.emulateMedia({ media: "screen" });
      await page.goto(path);
      await expect(polishSwitch(page), path).toBeVisible();
      await page.emulateMedia({ media: "print" });
      await expect(polishSwitch(page), path).toBeHidden();
      await page.emulateMedia({ media: "screen" });
      const list = await openList(polishSwitch(page), "Język");
      await page.emulateMedia({ media: "print" });
      await expect(list, path).toBeHidden();
    }
  });
});

test.describe("on a phone, with a profile that has the longest allowed name", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(!["phone-360", "pixel-7"].includes(testInfo.project.name), "phone layout");
    await seedProfile(page, LONG_NAME);
  });

  // The code on the switch has another width in every language, and the link to all cards is an icon.
  for (const { id, nativeName } of LANGUAGES) {
    test(`/${id}/maze: the switch, the corner and the link to all cards do not cover each other`, async ({ page }) => {
      await page.goto(`/${id}/maze`);
      const viewport = page.viewportSize();
      expect(viewport).not.toBeNull();
      const switchName = t(id, "language.switchName", { code: id.toUpperCase(), name: nativeName });
      const boxes = {
        switch: await boxOf(page.getByRole("button", { name: switchName, exact: true })),
        corner: await boxOf(page.getByRole("button", { name: LONG_NAME })),
        allCards: await boxOf(page.getByRole("link", { name: t(id, "nav.allCards") })),
      };
      expect(boxes.switch.width).toBeGreaterThanOrEqual(44);
      expect(boxes.switch.height).toBeGreaterThanOrEqual(44);
      const names = Object.keys(boxes) as (keyof typeof boxes)[];
      for (const [index, first] of names.entries()) {
        for (const second of names.slice(index + 1)) {
          expect(overlaps(boxes[first], boxes[second]), `${first} / ${second}`).toBe(false);
        }
        expect(boxes[first].x).toBeGreaterThanOrEqual(0);
        expect(boxes[first].x + boxes[first].width).toBeLessThanOrEqual(viewport?.width ?? 0);
      }
    });
  }

  test("the list fits the screen, its rows are 44 px tall, and a tap moves to the language", async ({ page }) => {
    await page.goto("/pl/maze");
    const viewport = page.viewportSize();
    const list = await openList(polishSwitch(page), "Język");
    const box = await boxOf(list);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport?.width ?? 0);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport?.height ?? 0);
    await expectTallRows(list);
    await option(list, "English").tap();
    await expect(page).toHaveURL(/\/en\/maze$/);
  });
});
