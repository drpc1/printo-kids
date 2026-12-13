// Provenance: gh563-lato (GH 563, US-19, US-20, FR-029)
// Protects the window of the category "Lato" (1.06 to 31.08): in July it is on the symmetry bar after Wszystkie and
// Generuj draws a card from it, in September a remembered Lato reads as "Wszystkie". The date is the device clock, fixed.
import { expect, test, type Page } from "@playwright/test";

const LAST_USED_KEY = "printo-kids:last-used";

async function openWithLastUsed(page: Page, category: string): Promise<void> {
  await page.goto("/");
  await page.evaluate(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [
      LAST_USED_KEY,
      JSON.stringify({ character: "none", cards: { symetria: { level: "lat5", colors: false, category } } }),
    ],
  );
  await page.goto("/symmetry");
}

async function categoryLabels(page: Page): Promise<string[]> {
  await page.getByRole("button", { name: /^Kategoria:/ }).click();
  const names = await page.getByRole("dialog").getByRole("button").allTextContents();
  return names.map((name) => name.trim()).filter((name) => name !== "");
}

test.describe("category Lato", () => {
  test.skip(({ isMobile }) => isMobile, "layout-independent flow");

  test("on 10 July the bar offers Lato after Wszystkie and Generuj draws a card from it", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 6, 10, 12, 0, 0));
    await page.goto("/symmetry");

    const labels = await categoryLabels(page);
    expect(labels[0]).toMatch(/^Wszystkie/);
    expect(labels[1]).toMatch(/^Lato/);

    await page.getByRole("dialog").getByRole("button", { name: /^Lato/ }).click();
    await expect(page.getByRole("button", { name: "Kategoria: Lato" })).toBeVisible();
    await page.getByRole("button", { name: "Generuj" }).click();
    await expect(page.getByRole("img", { name: "Symetria" })).toBeVisible();
  });

  test("on 1 September the bar has no Lato and a remembered one reads as Wszystkie", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 8, 1, 12, 0, 0));
    await openWithLastUsed(page, "lato");
    await expect(page.getByRole("button", { name: "Kategoria: Wszystkie" })).toBeVisible();

    await page.getByRole("button", { name: /^Kategoria:/ }).click();
    await expect(page.getByRole("dialog").getByRole("button", { name: /^Lato/ })).toHaveCount(0);
  });
});
