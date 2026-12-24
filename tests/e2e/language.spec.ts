// Provenance: i18n-foundation (phase 3; F-04, GitHub 699)
// Protects the language versions together in the browser: the language of a page comes from its address (`lang` and
// `hreflang` on /pl/ and /en/), the switch beside the profile corner moves to the same page in the other language and
// remembers the choice, the Polish alias moves to the remembered language until "Polski" is chosen again, a blocked
// store breaks nothing, the links of the profile window keep the page's language, and on a phone the switch keeps clear
// of the profile corner and "Wszystkie karty". The switch is never printed. The proof slice (footer, "Wszystkie karty")
// is English on /en/… and Polish on /pl/…; S-72 translates the rest of the card pages phase by phase.
import { expect, test, type Locator, type Page } from "@playwright/test";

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

function englishSwitch(page: Page): Locator {
  return page.getByRole("link", { name: "EN English", exact: true });
}

function polishSwitch(page: Page): Locator {
  return page.getByRole("link", { name: "PL Polski", exact: true });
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

  test("/pl/ and /en/ carry their language in lang and hreflang", async ({ page }) => {
    for (const [path, lang] of [
      ["/pl/", "pl"],
      ["/en/", "en-GB"],
    ] as const) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      const alternates = await page
        .locator('link[rel="alternate"]')
        .evaluateAll((links) =>
          links.map((link) => [link.getAttribute("hreflang"), new URL(link.getAttribute("href") ?? "").pathname]),
        );
      expect(alternates, path).toEqual([
        ["pl", "/pl/"],
        ["en", "/en/"],
        ["x-default", "/pl/"],
      ]);
    }
  });

  test("the switch on /pl/maze moves to /en/maze, remembers English and the footer is in English", async ({ page }) => {
    await page.goto("/pl/maze?from=e2e");
    await expect(page.getByRole("link", { name: "Jak to działa", exact: true })).toBeVisible();
    const toEnglish = englishSwitch(page);
    await expect(toEnglish).toHaveText("EN");
    await expect(toEnglish).toHaveAttribute("lang", "en-GB");
    await expect(toEnglish).toHaveAttribute("title", "Language");
    const size = await boxOf(toEnglish);
    expect(size.width).toBeGreaterThanOrEqual(44);
    expect(size.height).toBeGreaterThanOrEqual(44);

    await toEnglish.click();
    await expect(page).toHaveURL(/\/en\/maze\?from=e2e$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
    expect(await page.evaluate((key) => localStorage.getItem(key), LANGUAGE_KEY)).toBe("en");

    await expect(page.getByRole("link", { name: "How it works", exact: true })).toHaveAttribute(
      "href",
      "/en/how-it-works",
    );
    await expect(page.getByRole("link", { name: "Share feedback (opens in a new tab)" })).toBeVisible();
    const allCards = page.getByRole("link", { name: "All cards", exact: true });
    await expect(allCards).toHaveAttribute("title", "All cards");
    await expect(allCards).toHaveAttribute("href", "/en/");
    await expect(page.getByRole("link", { name: "Jak to działa", exact: true })).toHaveCount(0);
    // The card page is in English too (S-72).
    await expect(page.getByRole("button", { name: "Generate" })).toBeVisible();

    const toPolish = polishSwitch(page);
    await expect(toPolish).toHaveText("PL");
    await expect(toPolish).toHaveAttribute("lang", "pl");
    await expect(toPolish).toHaveAttribute("title", "Język");
    await expect(toPolish).toHaveAttribute("href", "/pl/maze?from=e2e");
  });

  test("a visit to /en/… alone does not remember English", async ({ page }) => {
    await page.goto("/en/maze");
    await expect(polishSwitch(page)).toBeVisible();
    expect(await page.evaluate((key) => localStorage.getItem(key), LANGUAGE_KEY)).toBeNull();
    await page.goto("/maze");
    await expect(englishSwitch(page)).toBeVisible();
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
    await englishSwitch(page).click();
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

    await polishSwitch(page).click();
    await expect(page).toHaveURL(/\/pl\/maze\?x=1$/);
    expect(await page.evaluate((key) => localStorage.getItem(key), LANGUAGE_KEY)).toBe("pl");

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

    await englishSwitch(page).click();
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
    const languageSwitch = await boxOf(englishSwitch(page));
    expect(overlaps(corner, languageSwitch)).toBe(false);
    expect(languageSwitch.x + languageSwitch.width).toBeLessThanOrEqual(corner.x);

    await page.goto("/pl/how-it-works");
    await expect(englishSwitch(page)).toHaveAttribute("href", "/en/how-it-works");
  });

  test("the switch is not printed", async ({ page }) => {
    for (const path of ["/pl/maze", "/pl/", "/pl/how-it-works"]) {
      await page.emulateMedia({ media: "screen" });
      await page.goto(path);
      await expect(englishSwitch(page), path).toBeVisible();
      await page.emulateMedia({ media: "print" });
      await expect(englishSwitch(page), path).toBeHidden();
    }
  });
});

test.describe("on a phone, with a profile that has the longest allowed name", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(!["phone-360", "pixel-7"].includes(testInfo.project.name), "phone layout");
    await seedProfile(page, LONG_NAME);
  });

  test("the switch, the corner and Wszystkie karty do not cover each other", async ({ page }) => {
    await page.goto("/pl/maze");
    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();
    const boxes = {
      switch: await boxOf(englishSwitch(page)),
      corner: await boxOf(page.getByRole("button", { name: LONG_NAME })),
      allCards: await boxOf(page.getByRole("link", { name: "Wszystkie karty" })),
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
});
