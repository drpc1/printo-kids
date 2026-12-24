// Provenance: seasons-characters (GitHub 512, US-03, FR-012, FR-030)
// Protects the calendar windows of the spring (1.03-31.05), summer (1.06-31.08) and autumn (1.09-30.11) characters:
// inside its window each season is on the pick list right after Brak with one line under the seasonal rows, a pick
// speaks the instruction on a card, and a remembered one stays selected and on the card outside its window.
// The date is the device clock, fixed here.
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

test.describe("seasons characters", () => {
  test.skip(({ isMobile }) => isMobile, "layout-independent flow");

  const seasons = [
    {
      name: "spring",
      date: new Date(2027, 4, 20, 12),
      labels: ["Brak", "Bocian", "Mama", "Miś z balonem", "Motyl", "Pszczółka"],
    },
    { name: "summer", date: new Date(2027, 6, 10, 12), labels: ["Brak", "Biedronka", "Krab"] },
    { name: "autumn", date: new Date(2026, 9, 10, 12), labels: ["Brak", "Jeż", "Lis", "Wiewiórka"] },
  ];

  for (const season of seasons) {
    test(`in ${season.name} the list offers its characters after Brak under one line`, async ({ page }) => {
      await page.clock.setFixedTime(season.date);
      await openWith(page, "none");
      const labels = await listLabels(page);
      expect(labels.slice(0, season.labels.length)).toEqual(season.labels);
      expect(labels).toContain("Wróżka");
      await expect(page.getByRole("dialog").locator('[data-slot="separator"]')).toHaveCount(1);
    });
  }

  test("a pick of Lis speaks the instruction on a card", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 9, 10, 12));
    await openWith(page, "none");
    await listLabels(page);
    await page.getByRole("dialog").getByRole("button", { name: "Lis" }).click();
    await expect(page.getByRole("button", { name: "Postać: Lis" })).toBeVisible();
    await page.getByRole("button", { name: "Generuj" }).click();
    await expect(page.getByRole("img", { name: "Symetria" }).locator('image[href="/characters/lis.webp"]')).toHaveCount(
      1,
    );
  });

  test("on 1 June Pszczółka is gone from the list, but a remembered one stays selected", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 5, 1, 12));
    await openWith(page, "none");
    expect(await listLabels(page)).not.toContain("Pszczółka");
    await page.keyboard.press("Escape");

    await openWith(page, "pszczolka");
    await expect(page.getByRole("button", { name: "Postać: Pszczółka" })).toBeVisible();
    const labels = await listLabels(page);
    expect(labels.slice(0, 5)).toEqual(["Brak", "Biedronka", "Krab", "Miś z balonem", "Pszczółka"]);
    await expect(page.getByRole("dialog").getByRole("button", { name: "Pszczółka" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
