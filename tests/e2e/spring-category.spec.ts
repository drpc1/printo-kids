// Provenance: seasons-spring-objects (GH 562, US-19, US-20, FR-029)
// Protects the window of the category "Wiosna" (1.03 to 31.05): in April it is on the symmetry bar after Wszystkie and
// Generuj draws a card from it, in June a remembered Wiosna reads as "Wszystkie". The date is the device clock, fixed.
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

test.describe("category Wiosna", () => {
  test.skip(({ isMobile }) => isMobile, "layout-independent flow");

  test("on 10 April the bar offers Wiosna after Wszystkie and Generuj draws a card from it", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 3, 10, 12, 0, 0));
    await page.goto("/symmetry");

    const labels = await categoryLabels(page);
    expect(labels[0]).toMatch(/^Wszystkie/);
    expect(labels[1]).toMatch(/^Wiosna/);

    await page
      .getByRole("dialog")
      .getByRole("button", { name: /^Wiosna/ })
      .click();
    await expect(page.getByRole("button", { name: "Kategoria: Wiosna" })).toBeVisible();
    await page.getByRole("button", { name: "Generuj" }).click();
    await expect(page.getByRole("img", { name: "Symetria" })).toBeVisible();
  });

  test("on 1 June the bar has no Wiosna and a remembered one reads as Wszystkie", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 5, 1, 12, 0, 0));
    await openWithLastUsed(page, "wiosna");
    await expect(page.getByRole("button", { name: "Kategoria: Wszystkie" })).toBeVisible();

    await page.getByRole("button", { name: /^Kategoria:/ }).click();
    await expect(page.getByRole("dialog").getByRole("button", { name: /^Wiosna/ })).toHaveCount(0);
  });
});
