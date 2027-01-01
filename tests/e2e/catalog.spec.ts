// Provenance: card-catalog-home (phase 3); symmetry-first-printable (phase 4, US-05); sequences-first-printable (phase 3); picture-sudoku-first-printable (US-12); catalog-alpha-order (phase 2)
// Protects the card catalog on /: the card thumbnails open their generators, Symetria
// and Sekwencje show their card after Generuj and lead back with "Wszystkie karty", and the chosen child profile stays
// chosen across the round trip catalog -> generator -> catalog -> generator on both pages.
// The flow is the same on every screen size, so it runs on desktop Chromium only.
import { expect, test, type Page } from "@playwright/test";
import { thumbnailTagProblems } from "./thumbnail-tags";

const PROFILES_KEY = "printo-kids:child-profiles";

test("the catalog lists cards in alphabetical order when no profile is saved", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  // A saved profile rewrites each link's accessible name to "title, badge", so this visit stays unseeded.
  await page.goto("/");

  // The card list only: the footer link to "Jak to działa" is not a card.
  const links = page.getByRole("list").getByRole("link");
  const shown = await page
    .locator("a[data-card-title]")
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("data-card-title") ?? ""));
  expect(shown.length).toBeGreaterThan(0);
  const order = [...shown].sort((a, b) => a.localeCompare(b, "pl"));
  expect(shown).toEqual(order);
  await expect(links).toHaveCount(order.length);
  for (const [index, name] of order.entries()) {
    await expect(links.nth(index)).toHaveAccessibleName(name);
  }
});

test("the Labirynt card on the catalog opens the maze generator", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/");

  // Exact: "Labirynt liczbowy" also contains the word.
  const card = page.getByRole("link", { name: "Labirynt", exact: true });
  await expect(card).toBeVisible();
  await card.click();

  await expect(page).toHaveURL(/\/maze$/);
  await expect(page.getByRole("button", { name: "Generuj" })).toBeVisible();
});

test("the chosen profile persists across the catalog round trip", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  // Seed once: the init script runs on every navigation and must not overwrite later changes.
  await page.addInitScript((key) => {
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(
        key,
        JSON.stringify({
          profiles: [
            { id: "profile-ania", name: "Ania", character: "none", level: "lat4" },
            { id: "profile-zosia", name: "Zosia", character: "kot", level: "lat7" },
          ],
        }),
      );
    }
  }, PROFILES_KEY);

  await page.goto("/maze");

  // Two profiles and none chosen: the dialog opens by itself and asks who is playing.
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Zosia", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Zosia", exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Wszystkie karty" }).click();
  await expect(page).toHaveURL(/\/$/);

  // The maze link reads "Labirynt, poz. …" with a profile; the anchor keeps "Labirynt liczbowy" out.
  await page.getByRole("link", { name: /^Labirynt(,|$)/ }).click();
  await expect(page).toHaveURL(/\/maze$/);

  await expect(page.getByRole("button", { name: "Zosia", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the Symetria card on the catalog opens the symmetry generator and leads back", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/");

  await page.getByRole("link", { name: "Symetria" }).click();
  await expect(page).toHaveURL(/\/symmetry$/);

  // client:only island: Generuj is absent until React mounts. The click waits for it.
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Symetria" })).toBeVisible();

  await page.getByRole("link", { name: "Wszystkie karty" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Symetria" })).toBeVisible();
});

test("the Sekwencje card on the catalog opens the sequence generator and leads back", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/");

  await page.getByRole("link", { name: "Sekwencje" }).click();
  await expect(page).toHaveURL(/\/sequences$/);

  // client:only island: Generuj is absent until React mounts. The click waits for it.
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Sekwencje" })).toBeVisible();

  await page.getByRole("link", { name: "Wszystkie karty" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Sekwencje" })).toBeVisible();
});

test("each Generuj on the sequence page draws a different card", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/sequences");

  const generuj = page.getByRole("button", { name: "Generuj" });
  const sheet = page.getByRole("img", { name: "Sekwencje" });
  await generuj.click();
  await expect(sheet).toBeVisible();

  // The page passes the card on screen to the generator, so the next card never repeats it.
  for (let round = 0; round < 3; round += 1) {
    const before = await sheet.innerHTML();
    await generuj.click();
    await expect.poll(() => sheet.innerHTML()).not.toBe(before);
  }
});

test("choosing a level on the sequence page draws a new card with that level's rows and fields", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/sequences");

  await page.getByRole("button", { name: "Generuj" }).click();
  const sheet = page.getByRole("img", { name: "Sekwencje" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator("g")).toHaveCount(42);

  // Fields per card: rows times fields per row (PRD table: 5×5, 6×7, 7×8, 7×8), and the empty ones the child fills in
  // (one per row; Poziom 2: three rows with two; Poziom 3: two per row; Poziom 4: three rows with three, four with two).
  const expected = {
    "1": { fields: 25, empty: 5 },
    "2": { fields: 42, empty: 9 },
    "3": { fields: 56, empty: 14 },
    "4": { fields: 56, empty: 17 },
  };
  for (const [label, { fields, empty }] of Object.entries(expected)) {
    const before = await sheet.innerHTML();
    await page.getByRole("button", { name: /^Poziom:/ }).click();
    await page.getByRole("button", { name: new RegExp(`^Poziom ${label}\\b`) }).click();
    await expect(page.getByRole("button", { name: `Poziom: ${label}` })).toBeVisible();
    await expect(sheet.locator("g")).toHaveCount(fields);
    await expect(sheet.locator("rect[stroke-dasharray]")).toHaveCount(empty);
    if (label !== "2") {
      await expect.poll(() => sheet.innerHTML()).not.toBe(before);
    }
  }
});

test("each Generuj on the symmetry page draws a different card", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/symmetry");

  const generuj = page.getByRole("button", { name: "Generuj" });
  const sheet = page.getByRole("img", { name: "Symetria" });
  await generuj.click();
  await expect(sheet).toBeVisible();

  // The page passes the card on screen to the generator, so the next card never repeats it.
  for (let round = 0; round < 3; round += 1) {
    const before = await sheet.innerHTML();
    await generuj.click();
    await expect.poll(() => sheet.innerHTML()).not.toBe(before);
  }
});

test("choosing a level on the symmetry page draws a new card of that level", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/symmetry");

  await page.getByRole("button", { name: "Generuj" }).click();
  const sheet = page.getByRole("img", { name: "Symetria" });
  await expect(sheet).toBeVisible();
  const before = await sheet.innerHTML();

  await page.getByRole("button", { name: "Poziom: 2" }).click();
  await page.getByRole("button", { name: /^Poziom 1\b/ }).click();

  await expect(page.getByRole("button", { name: "Poziom: 1" })).toBeVisible();
  await expect.poll(() => sheet.innerHTML()).not.toBe(before);
});

test("the profile chosen on the symmetry page persists across the catalog round trip", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  // Seed once: the init script runs on every navigation and must not overwrite later changes.
  await page.addInitScript((key) => {
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(
        key,
        JSON.stringify({
          profiles: [
            { id: "profile-ania", name: "Ania", character: "none", level: "lat4" },
            { id: "profile-zosia", name: "Zosia", character: "kot", level: "lat7" },
          ],
        }),
      );
    }
  }, PROFILES_KEY);

  await page.goto("/symmetry");

  // Two profiles and none chosen: the dialog opens by itself on the symmetry page too.
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();

  // Closed without a choice, Generuj waits for the child, as on the maze page.
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Generuj" })).toBeDisabled();

  await page.getByRole("button", { name: "Profil", exact: true }).click();
  await dialog.getByRole("button", { name: "Ania", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Ania", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Symetria" })).toBeVisible();

  await page.getByRole("link", { name: "Wszystkie karty" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.getByRole("link", { name: "Symetria" }).click();
  await expect(page).toHaveURL(/\/symmetry$/);

  await expect(page.getByRole("button", { name: "Ania", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the Sudoku card on the catalog opens the sudoku generator and leads back", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.addInitScript((key) => {
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(
        key,
        JSON.stringify({
          profiles: [
            { id: "profile-ania", name: "Ania", character: "none", level: "lat4" },
            { id: "profile-zosia", name: "Zosia", character: "kot", level: "lat7" },
          ],
        }),
      );
    }
  }, PROFILES_KEY);
  await page.goto("/");

  await page.getByRole("link", { name: "Sudoku" }).click();
  await expect(page).toHaveURL(/\/sudoku$/);

  // Two profiles and none chosen: the dialog opens by itself and asks who is playing.
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Zosia", exact: true }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Sudoku" })).toBeVisible();

  await page.getByRole("link", { name: "Wszystkie karty" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "Sudoku" }).click();
  await expect(page).toHaveURL(/\/sudoku$/);
  await expect(page.getByRole("button", { name: "Zosia", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

const ACTIVE_KEY = "printo-kids:active-profile";

const ANIA = {
  id: "profile-ania",
  name: "Ania",
  character: "kot",
  level: "lat6",
  cards: {
    symetria: { level: "lat6", colors: true, category: "wszystkie" },
    sudoku: { size: 6, level: "sredni", symbols: "shapes", colors: false },
    nonogram: { level: "sredni", category: "zwierzeta" },
  },
};
const ZOSIA = { id: "profile-zosia", name: "Zosia", character: "none", level: "lat3" };

async function seedProfiles(page: Page, profiles: unknown[], active: string | null): Promise<void> {
  // Seed once: the init script runs on every navigation and must not overwrite later changes.
  await page.addInitScript(
    ([profilesKey, activeKey, stored, activeId]) => {
      if (localStorage.getItem(profilesKey) === null) {
        localStorage.setItem(profilesKey, JSON.stringify({ profiles: stored }));
        if (activeId !== null) {
          localStorage.setItem(activeKey, activeId);
        }
      }
    },
    [PROFILES_KEY, ACTIVE_KEY, profiles, active] as const,
  );
}

test("the catalog shows the remembered level on the cards the chosen profile used", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await seedProfiles(page, [ANIA, ZOSIA], ANIA.id);
  await page.goto("/");

  await expect(page.getByRole("button", { name: "Ania", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Labirynt, poz. 4" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Symetria, poz. 3" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sudoku, 6×6 · średni" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Nonogram, średni" })).toBeVisible();
  // Cards the profile never used carry no badge.
  await expect(page.getByRole("link", { name: /^Sekwencje$/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Dyktando graficzne$/ })).toBeVisible();
});

test("the catalog stays plain with several profiles and none chosen, and with no profile", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await seedProfiles(page, [ANIA, ZOSIA], null);
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Labirynt", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toBeVisible();
  await expect(page.locator("[data-badge-for]:not([hidden])")).toHaveCount(0);

  await page.evaluate((key) => {
    localStorage.setItem(key, "none");
  }, ACTIVE_KEY);
  await page.reload();
  await expect(page.getByRole("link", { name: "Labirynt", exact: true })).toBeVisible();
  await expect(page.locator("[data-badge-for]:not([hidden])")).toHaveCount(0);
});

test("the profile corner on the catalog does not open by itself with several profiles and none chosen", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await seedProfiles(page, [ANIA, ZOSIA], null);
  await page.goto("/");

  await expect(page.getByRole("button", { name: "Profil", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("choosing, clearing and deleting a profile on the catalog updates the corner and the badges at once", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await seedProfiles(page, [ANIA, ZOSIA], null);
  await page.goto("/");

  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Profil", exact: true }).click();
  await dialog.getByRole("button", { name: "Ania", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Ania", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Labirynt, poz. 4" })).toBeVisible();

  await page.getByRole("button", { name: "Ania", exact: true }).click();
  await dialog.getByRole("button", { name: "Zosia", exact: true }).click();
  await expect(page.getByRole("button", { name: "Zosia", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Labirynt, poz. 1" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Symetria", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Zosia", exact: true }).click();
  await dialog.getByRole("button", { name: "Bez profilu" }).click();
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toBeVisible();
  await expect(page.locator("[data-badge-for]:not([hidden])")).toHaveCount(0);

  await page.getByRole("button", { name: "Profil", exact: true }).click();
  await dialog.getByRole("button", { name: "Usuń Ania" }).click();
  await dialog.getByRole("button", { name: "Usuń", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "Ania", exact: true })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Zosia", exact: true }).click();
  await expect(page.getByRole("button", { name: "Zosia", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Labirynt, poz. 1" })).toBeVisible();
});

test("a profile added on the catalog is chosen, and stays chosen on a card page", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await seedProfiles(page, [ANIA, ZOSIA], null);
  await page.goto("/");

  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Profil", exact: true }).click();
  await dialog.getByRole("button", { name: "Dodaj profil" }).click();
  await dialog.getByLabel("Imię:").fill("Ola");
  await dialog.getByRole("button", { name: "Utwórz" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Ola", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Labirynt, poz. 3" })).toBeVisible();

  await page.getByRole("link", { name: "Labirynt, poz. 3" }).click();
  await expect(page).toHaveURL(/\/maze$/);
  await expect(page.getByRole("button", { name: "Ola", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the profile corner on the catalog edits the favorite character", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await seedProfiles(page, [ANIA, ZOSIA], ZOSIA.id);
  await page.goto("/");

  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Zosia", exact: true }).click();
  await dialog.getByRole("button", { name: "Edytuj Zosia" }).click();
  await dialog.getByRole("button", { name: /^Postać:/ }).click();
  await dialog.getByRole("button", { name: "Pies" }).click();
  await expect(dialog.getByRole("button", { name: "Postać: Pies" })).toBeVisible();
});

test("the corner follows a profile changed in another tab or restored from the back-forward cache", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await seedProfiles(page, [ANIA, ZOSIA], ANIA.id);
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Ania", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Labirynt, poz. 4" })).toBeVisible();

  // Another tab chooses Zosia: the storage event reaches this tab, and the badges and the corner follow together.
  await page.evaluate((key) => {
    localStorage.setItem(key, "profile-zosia");
    window.dispatchEvent(new StorageEvent("storage", { key }));
  }, ACTIVE_KEY);
  await expect(page.getByRole("button", { name: "Zosia", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Labirynt, poz. 1" })).toBeVisible();

  // A card page chose no profile while this page sat in the cache; pageshow with persisted brings it back.
  await page.evaluate((key) => {
    localStorage.setItem(key, "none");
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  }, ACTIVE_KEY);
  await expect(page.getByRole("button", { name: "Profil", exact: true })).toBeVisible();
  await expect(page.locator("[data-badge-for]:not([hidden])")).toHaveCount(0);
});

test("on a phone the profile corner and the catalog heading do not overlap", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "phone layout");
  await seedProfiles(page, [ANIA, ZOSIA], ANIA.id);
  await page.goto("/");

  const corner = await page.getByRole("button", { name: "Ania", exact: true }).boundingBox();
  const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
  expect(corner).not.toBeNull();
  expect(heading).not.toBeNull();
  expect(corner?.y !== undefined && heading?.y !== undefined && corner.y + corner.height <= heading.y).toBe(true);
});

test("a level changed on a card page shows on the catalog after going back", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await seedProfiles(page, [ANIA, ZOSIA], ANIA.id);
  await page.goto("/nonogram");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /^trudny/ })
    .click();

  await page.getByRole("link", { name: "Wszystkie karty" }).click();
  await expect(page.getByRole("link", { name: "Nonogram, trudny" })).toBeVisible();
});

test("the catalog is titled PrintoKids; each generator page has the card name as heading and in its tab title", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/");
  await expect(page).toHaveTitle("PrintoKids");

  const pages = await page
    .locator("a[data-card-title]")
    .evaluateAll((anchors) =>
      anchors.map((anchor) => [anchor.getAttribute("href") ?? "", anchor.getAttribute("data-card-title") ?? ""]),
    );
  expect(pages.length).toBeGreaterThan(0);
  for (const [path, title] of pages) {
    await page.goto(path);
    await expect(page).toHaveTitle(`PrintoKids - ${title}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  }
});

// Provenance: card-tags-filter (phase 2, S-43)
// The "Co dziś ćwiczymy?" chips narrow the catalog to the cards with one skill. One choice, "Wszystkie" by default, never kept.
test("the skill chips narrow the catalog, keep a card under both its skills and reset to Wszystkie", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/");

  const group = page.getByRole("group", { name: "Co dziś ćwiczymy?" });
  const all = group.getByRole("button", { name: "Wszystkie", exact: true });
  const links = page.locator("a[data-card-title]");
  await expect(all).toHaveAttribute("aria-pressed", "true");
  const total = await links.count();
  expect(total).toBeGreaterThan(0);
  await expect(page.locator("a[data-card-title]:visible")).toHaveCount(total);

  const shown = () =>
    page
      .locator("a[data-card-title]:visible")
      .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("data-card-title") ?? ""));

  await group.getByRole("button", { name: "Czas i pieniądze" }).click();
  await expect(group.getByRole("button", { name: "Czas i pieniądze" })).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  expect(await shown()).toEqual(["Kto ma więcej", "Sklepik", "Zegar"]);

  // "Kto ma więcej" has two skills, so it stays under "Liczby" too.
  await group.getByRole("button", { name: "Liczby" }).click();
  expect(await shown()).toEqual(["Krzyżówka matematyczna", "Kto ma więcej", "Labirynt liczbowy", "Policz", "Sklepik"]);

  await all.click();
  await expect(page.locator("a[data-card-title]:visible")).toHaveCount(total);
});

// The on-screen tag is not a skill: it marks the cards with a game view, and its own switch keeps only those.
const ON_SCREEN_CARDS = [
  "Cienie",
  "Kodowanie",
  "Krzyżówka matematyczna",
  "Kto ma więcej",
  "Który nie pasuje",
  "Labirynt liczbowy",
  "Od najmniejszego",
  "Policz",
  "Sekwencje",
  "Sklepik",
  "Sudoku",
  "Zegar",
];

test("on every screen size the tags of a thumbnail stand in one column in the top right corner, Interaktywna first", async ({
  page,
}) => {
  await page.goto("/");
  expect(await thumbnailTagProblems(page)).toEqual([]);
});

test("the Interaktywna tag marks the cards with a game view and the Interaktywne karty switch keeps only them", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/");

  const group = page.getByRole("group", { name: "Co dziś ćwiczymy?" });
  const toggle = group.getByRole("switch", { name: "Interaktywne karty" });
  const links = page.locator("a[data-card-title]");
  const total = await links.count();
  const sorted = (titles: string[]) => titles.sort((a, b) => a.localeCompare(b, "pl"));
  const shown = () =>
    page
      .locator("a[data-card-title]:visible")
      .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("data-card-title") ?? ""));

  // The tag sits on the thumbnail of exactly these cards, first in the column of tags.
  const tagged = await page
    .locator("li[data-on-screen]")
    .evaluateAll((items) => items.map((item) => item.querySelector("a")?.getAttribute("data-card-title") ?? ""));
  expect(sorted(tagged)).toEqual(ON_SCREEN_CARDS);
  await expect(page.locator("[data-on-screen-tag]")).toHaveCount(ON_SCREEN_CARDS.length);
  await expect(page.locator("[data-on-screen-tag]").first()).toHaveText("Interaktywna");
  await expect(page.locator("[data-on-screen-tag]").first().locator("svg")).toHaveCount(1);
  expect(
    await page
      .locator("[data-on-screen-tag]")
      .first()
      .evaluate((tag) => tag.parentElement?.firstElementChild === tag),
  ).toBe(true);

  // No chip for it any more: the chips are the skills.
  expect(await group.getByRole("button").allTextContents()).not.toContain("Interaktywne");

  // The switch starts off and keeps only the tagged cards.
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  expect(sorted(await shown())).toEqual(ON_SCREEN_CARDS);

  // It combines with a skill chip.
  await group.getByRole("button", { name: "Logika" }).click();
  const logic = await shown();
  expect(sorted(logic)).toEqual(["Kodowanie", "Który nie pasuje", "Sekwencje", "Sudoku"]);
  expect(logic).not.toContain("Labirynt");
  expect(logic).not.toContain("Nonogram");

  // Off again: back to the skill cards.
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  expect(await shown()).toContain("Labirynt");

  await group.getByRole("button", { name: "Wszystkie", exact: true }).click();
  await expect(page.locator("a[data-card-title]:visible")).toHaveCount(total);

  // Not kept: coming back starts with the switch off at Wszystkie.
  await toggle.click();
  await group.getByRole("button", { name: "Logika" }).click();
  await page.goto("/how-it-works");
  await page.goBack();
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await expect(group.getByRole("button", { name: "Wszystkie", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("a[data-card-title]:visible")).toHaveCount(total);
});

test("the skill choice is not kept: coming back to the catalog starts at Wszystkie", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/");

  const group = page.getByRole("group", { name: "Co dziś ćwiczymy?" });
  const total = await page.locator("a[data-card-title]").count();
  await group.getByRole("button", { name: "Rysowanie" }).click();
  await expect(page.locator("a[data-card-title]:visible")).toHaveCount(5);

  await page.getByRole("link", { name: "Symetria" }).click();
  await expect(page).toHaveURL(/\/symmetry$/);
  await page.getByRole("link", { name: "Wszystkie karty" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(group.getByRole("button", { name: "Wszystkie", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("a[data-card-title]:visible")).toHaveCount(total);

  // A page restored from the cache with a chip chosen is reset by pageshow.
  await group.getByRole("button", { name: "Logika" }).click();
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect(group.getByRole("button", { name: "Wszystkie", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("a[data-card-title]:visible")).toHaveCount(total);
});

test("a level badge stays on a card after narrowing the catalog", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await seedProfiles(page, [ANIA, ZOSIA], ANIA.id);
  await page.goto("/");

  await page.getByRole("group", { name: "Co dziś ćwiczymy?" }).getByRole("button", { name: "Logika" }).click();
  await expect(page.getByRole("link", { name: "Labirynt, poz. 4" })).toBeVisible();
});

test("on a phone the skill chips wrap, stay on screen and keep clear of the heading and the profile corner", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "phone layout");
  await seedProfiles(page, [ANIA, ZOSIA], ANIA.id);
  await page.goto("/");

  const group = page.getByRole("group", { name: "Co dziś ćwiczymy?" });
  const groupBox = await group.boundingBox();
  const corner = await page.getByRole("button", { name: "Ania", exact: true }).boundingBox();
  const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
  expect(groupBox).not.toBeNull();
  expect(corner).not.toBeNull();
  expect(heading).not.toBeNull();
  expect(groupBox !== null && heading !== null && groupBox.y >= heading.y + heading.height).toBe(true);
  expect(groupBox !== null && corner !== null && groupBox.y >= corner.y + corner.height).toBe(true);

  const viewport = page.viewportSize();
  for (const chip of await group.getByRole("button").all()) {
    const box = await chip.boundingBox();
    expect(box).not.toBeNull();
    expect(box !== null && viewport !== null && box.x >= 0 && box.x + box.width <= viewport.width).toBe(true);
  }

  // Two columns of thumbnails, as before the chips.
  const firstTwo = await page.locator("li[data-skills] a").evaluateAll((anchors) => {
    return anchors.slice(0, 3).map((anchor) => Math.round(anchor.getBoundingClientRect().top));
  });
  expect(firstTwo[0]).toBe(firstTwo[1]);
  expect(firstTwo[2]).toBeGreaterThan(firstTwo[1] ?? 0);
});
