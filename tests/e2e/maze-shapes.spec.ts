// Provenance: maze-shapes (phase 3; US-59, US-08, US-22)
// Protects the "Kształt" choice of the maze page: every shape draws a new card and comes back after a reload, with and
// without a profile, Poziom 1 offers only the squares and the honeycomb, a profile switch draws the new profile's
// shape, and a character change or a second Drukuj treats a shaped card like the squares. The logic does not depend on
// the screen size, so it runs on desktop Chromium only; the bar on a phone is covered by phone-settings-rows.
import { expect, test, type Page } from "@playwright/test";

const PROFILES_KEY = "printo-kids:child-profiles";
const ACTIVE_KEY = "printo-kids:active-profile";
const LAST_USED_KEY = "printo-kids:last-used";

const SHAPES = ["Plaster miodu", "Koło", "Serce", "Sześciany", "Duży sześcian"];

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

const sheet = (page: Page) => page.getByRole("img", { name: "Labirynt" });
const shapeButton = (page: Page) => page.getByRole("button", { name: /^Kształt:/ });

/** The drawing of the card without the character, so two cards compare by their walls. */
async function walls(page: Page): Promise<string> {
  await expect(sheet(page)).toBeVisible();
  return sheet(page).evaluate((svg) =>
    Array.from(svg.querySelectorAll("path, line"), (element) => element.outerHTML).join(""),
  );
}

/** The squares are drawn line by line, every other shape as paths. */
async function expectShaped(page: Page, shaped: boolean): Promise<void> {
  await expect(sheet(page)).toBeVisible();
  await expect(sheet(page).locator("path")).toHaveCount(shaped ? 3 : 0);
}

async function generate(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(sheet(page)).toBeVisible();
}

async function chooseShape(page: Page, name: string): Promise<void> {
  await shapeButton(page).click();
  // A row carries a description, so match from the start of its name.
  await page.getByRole("button", { name: new RegExp(`^${name} `) }).click();
  await expect(page.getByRole("button", { name: `Kształt: ${name}` })).toBeVisible();
}

async function chooseLevel(page: Page, level: number): Promise<void> {
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await page.getByRole("button", { name: new RegExp(`^Poziom ${String(level)} `) }).click();
  await expect(page.getByRole("button", { name: `Poziom: ${String(level)}` })).toBeVisible();
}

/** Seeds localStorage on the site's origin, then opens the maze page. */
async function seedAndOpen(page: Page, seed: Record<string, unknown>): Promise<void> {
  await page.goto("/");
  await page.evaluate((entries) => {
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    }
  }, seed);
  await page.goto("/maze");
}

const profile = (id: string, name: string, level: string, shape: string) => ({
  id,
  name,
  character: "none",
  cards: { labirynt: { level, shape } },
});

for (const withProfile of [false, true]) {
  test(`every shape draws a new card and comes back after a reload, ${withProfile ? "with" : "without"} a profile`, async ({
    page,
  }) => {
    if (withProfile) {
      await seedAndOpen(page, {
        [PROFILES_KEY]: { profiles: [profile("profile-ola", "Ola", "lat5", "kwadraty")] },
        [ACTIVE_KEY]: "profile-ola",
      });
    } else {
      await page.goto("/maze");
    }
    await expect(page.getByRole("button", { name: "Kształt: Kwadraty" })).toBeVisible();
    await generate(page);
    await expectShaped(page, false);

    for (const name of SHAPES) {
      const before = await walls(page);
      await chooseShape(page, name);
      await expect.poll(() => walls(page)).not.toBe(before);
      await expectShaped(page, true);

      await page.reload();
      await expect(page.getByRole("button", { name: `Kształt: ${name}` })).toBeVisible();
      await generate(page);
      await expectShaped(page, true);
    }

    await chooseShape(page, "Kwadraty");
    await expectShaped(page, false);
  });
}

test("Poziom 1 offers only the squares and the honeycomb, and the heart comes back on Poziom 2", async ({ page }) => {
  await page.goto("/maze");
  await generate(page);
  await chooseShape(page, "Serce");

  await chooseLevel(page, 1);
  await expect(page.getByRole("button", { name: "Kształt: Kwadraty" })).toBeVisible();
  await expectShaped(page, false);
  await shapeButton(page).click();
  const rows = page.getByRole("dialog").getByRole("button", { pressed: false });
  await expect(rows).toHaveText([/^Plaster miodu/]);
  await expect(page.getByRole("dialog").getByRole("button", { pressed: true })).toHaveText(/^Kwadraty/);
  await page.keyboard.press("Escape");

  await chooseLevel(page, 2);
  await expect(page.getByRole("button", { name: "Kształt: Serce" })).toBeVisible();
  await expectShaped(page, true);
});

test("the row of Poziom 6 speaks of the corners only for the squares", async ({ page }) => {
  await page.goto("/maze");
  const row = page.getByRole("button", { name: /^Poziom 6 / });
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await expect(row).toContainText("start i meta w rogach");
  await page.keyboard.press("Escape");

  await chooseShape(page, "Koło");
  await page.getByRole("button", { name: /^Poziom:/ }).click();
  await expect(row).toContainText("najwęższe alejki, najdłuższa droga");
  await expect(row).not.toContainText("w rogach");
});

test("a profile switch with a card on screen draws the new profile's shape and level", async ({ page }) => {
  await seedAndOpen(page, {
    [PROFILES_KEY]: {
      profiles: [profile("profile-ania", "Ania", "lat5", "serce"), profile("profile-zosia", "Zosia", "lat7", "kolo")],
    },
    [ACTIVE_KEY]: "profile-ania",
  });
  await expect(page.getByRole("button", { name: "Kształt: Serce" })).toBeVisible();
  await generate(page);
  const before = await walls(page);

  await page.getByRole("button", { name: "Ania", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Zosia/ }).first().click();

  await expect(page.getByRole("button", { name: "Kształt: Koło" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Poziom: 5" })).toBeVisible();
  await expect.poll(() => walls(page)).not.toBe(before);
  await expectShaped(page, true);
});

test("on a shaped card a character change keeps the walls and the second Drukuj asks", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { printCalls: number }).printCalls = 0;
    window.print = () => {
      (window as unknown as { printCalls: number }).printCalls += 1;
    };
  });
  await seedAndOpen(page, {
    [LAST_USED_KEY]: { character: "kot", cards: { labirynt: { level: "lat5", shape: "kolo" } } },
  });
  await expect(page.getByRole("button", { name: "Kształt: Koło" })).toBeVisible();
  await generate(page);
  await expectShaped(page, true);
  const before = await walls(page);

  await page.getByRole("button", { name: /^Postać:/ }).click();
  await page.getByRole("button", { name: "Dinozaur" }).click();
  await expect(page.getByRole("button", { name: "Postać: Dinozaur" })).toBeVisible();
  expect(await walls(page)).toBe(before);

  const printCalls = () => page.evaluate(() => (window as unknown as { printCalls: number }).printCalls);
  await page.getByRole("button", { name: "Drukuj", exact: true }).click();
  await expect.poll(printCalls).toBe(1);
  await page.getByRole("button", { name: "Drukuj", exact: true }).click();
  await expect(page.getByText("Ta karta była już drukowana")).toBeVisible();
  expect(await printCalls()).toBe(1);
});
