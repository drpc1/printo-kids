// Provenance: events-characters (GitHub 513, US-03, FR-012, FR-030)
// Protects the windows of the special-event characters: inside the window of an occasion the pick list has its
// characters in the same group as the season ones (alphabetical, under one line), and a pick speaks the instruction on a card; outside it they are
// not on the list, but a remembered one stays selected and on the card. Miś has two windows. The date is the device
// clock, fixed here.
import { expect, test, type Page } from "@playwright/test";

const LAST_USED_KEY = "printo-kids:last-used";

async function openWith(page: Page, character: string): Promise<void> {
  await page.goto("/");
  await page.evaluate(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [LAST_USED_KEY, JSON.stringify({ character })],
  );
  await page.goto("/symmetry");
}

async function listLabels(page: Page): Promise<string[]> {
  await page.getByRole("button", { name: /^Postać:/ }).click();
  const names = await page.getByRole("dialog").getByRole("button").allTextContents();
  return names.map((name) => name.trim()).filter((name) => name !== "");
}

test.describe("Event characters", () => {
  test.skip(({ isMobile }) => isMobile, "layout-independent flow");

  test("on 14 February the list has Miś and Amorek among the winter characters, and a pick speaks the instruction", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(2027, 1, 14, 12, 0, 0));
    await openWith(page, "none");
    const labels = await listLabels(page);
    expect(labels.slice(0, 6)).toEqual(["Brak", "Amorek", "Bałwanek", "Miś", "Niedźwiedź polarny", "Pingwin"]);
    await expect(page.getByRole("dialog").locator('[data-slot="separator"]')).toHaveCount(1);

    await page.getByRole("dialog").getByRole("button", { name: "Amorek" }).click();
    await expect(page.getByRole("button", { name: "Postać: Amorek" })).toBeVisible();
    await page.getByRole("button", { name: "Generuj" }).click();
    await expect(
      page.getByRole("img", { name: "Symetria" }).locator('image[href="/characters/amorek.webp"]'),
    ).toHaveCount(1);
  });

  test("on 20 November Miś is on the list for Dzień Pluszowego Misia, Amorek is not", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 10, 20, 12, 0, 0));
    await openWith(page, "none");
    const labels = await listLabels(page);
    expect(labels.slice(0, 5)).toEqual(["Brak", "Jeż", "Lis", "Miś", "Wiewiórka"]);
    expect(labels).not.toContain("Amorek");
  });

  test("on 20 January Babcia and Dziadek are on the list", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 0, 20, 12, 0, 0));
    await openWith(page, "none");
    const labels = await listLabels(page);
    expect(labels).toContain("Babcia");
    expect(labels).toContain("Dziadek");
    expect(labels).not.toContain("Miś");
  });

  test("on 10 April the list has Zajączek and Kurczaczek among the spring characters", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 3, 10, 12, 0, 0));
    await openWith(page, "none");
    const labels = await listLabels(page);
    expect(labels.slice(0, 6)).toEqual(["Brak", "Bocian", "Kurczaczek", "Motyl", "Pszczółka", "Zajączek"]);
    await expect(page.getByRole("dialog").locator('[data-slot="separator"]')).toHaveCount(1);
  });

  test("on 10 July a remembered Zajączek stays selected, on the list and on the card", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 6, 10, 12, 0, 0));
    await openWith(page, "zajaczek");
    await expect(page.getByRole("button", { name: "Postać: Zajączek" })).toBeVisible();
    const labels = await listLabels(page);
    expect(labels).toContain("Zajączek");
    expect(labels).not.toContain("Kurczaczek");
    await page.getByRole("dialog").getByRole("button", { name: "Zajączek" }).click();
    await page.getByRole("button", { name: "Generuj" }).click();
    await expect(
      page.getByRole("img", { name: "Symetria" }).locator('image[href="/characters/zajaczek.webp"]'),
    ).toHaveCount(1);
  });

  test("on 20 May the list has Mama and Miś z balonem among the spring characters", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 4, 20, 12, 0, 0));
    await openWith(page, "none");
    const labels = await listLabels(page);
    expect(labels.slice(0, 6)).toEqual(["Brak", "Bocian", "Mama", "Miś z balonem", "Motyl", "Pszczółka"]);
    await expect(page.getByRole("dialog").locator('[data-slot="separator"]')).toHaveCount(1);
  });

  test("on 25 October the list has Duszek, Nietoperz and Pająk na nitce, and a pick speaks the instruction", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(2026, 9, 25, 12, 0, 0));
    await openWith(page, "none");
    const labels = await listLabels(page);
    expect(labels.slice(0, 7)).toEqual(["Brak", "Duszek", "Jeż", "Lis", "Nietoperz", "Pająk na nitce", "Wiewiórka"]);
    await page.getByRole("dialog").getByRole("button", { name: "Duszek" }).click();
    await page.getByRole("button", { name: "Generuj" }).click();
    await expect(
      page.getByRole("img", { name: "Symetria" }).locator('image[href="/characters/duszek.webp"]'),
    ).toHaveCount(1);
  });

  test("on 1 September the list has Sowa and both characters with a backpack, on 1 July none of the events", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(2026, 8, 1, 12, 0, 0));
    await openWith(page, "none");
    let labels = await listLabels(page);
    expect(labels).toEqual(expect.arrayContaining(["Sowa", "Chłopiec z plecakiem", "Dziewczynka z plecakiem"]));
    await page.keyboard.press("Escape");
    await page.clock.setFixedTime(new Date(2027, 6, 1, 12, 0, 0));
    await openWith(page, "none");
    labels = await listLabels(page);
    expect(labels).toEqual(expect.not.arrayContaining(["Sowa", "Mama", "Tata", "Duszek"]));
  });
});
