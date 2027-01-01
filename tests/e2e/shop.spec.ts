// Provenance: shop-card (S-82, US-57, US-58, FR-070, FR-071)
// Protects the "Sklepik" page: a parent gets from the catalog to a card where every price has one pile, a new level or
// currency lays out a new card while "Kolory" keeps it, the currency follows the language of the page until the parent
// picks one, the bar comes back after a reload, and on a phone Generuj, Drukuj and Profil do not cover each other. It does not
// prove the printed page; the trial print in the plan does.
import { expect, test, type Locator, type Page } from "@playwright/test";

async function open(page: Page, path = "/shop"): Promise<void> {
  await page.goto(path);
}

async function generate(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "Generuj" }).click();
  const sheet = page.getByRole("img", { name: "Sklepik" });
  await expect(sheet).toBeVisible();
  return sheet;
}

async function choose(page: Page, bar: string, option: string, shown: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${shown}` })).toBeVisible();
}

/** What makes the card: the goods, the prices and which pile stands in which row. */
async function task(sheet: Locator): Promise<{ goods: string[]; prices: string[]; piles: string[] }> {
  return sheet.evaluate((svg) => {
    const all = (selector: string, attribute: string) =>
      [...svg.querySelectorAll(selector)].map((element) => element.getAttribute(attribute) ?? "");
    return {
      goods: all("[data-picture]", "data-picture"),
      prices: all("[data-price]", "data-price"),
      piles: all("[data-pile-of]", "data-pile-of"),
    };
  });
}

test("the catalog leads to a card with four goods and four piles", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await page.goto("/");
  await page.locator('a[data-card-title="Sklepik"]:visible').click();
  await expect(page).toHaveURL(/\/shop$/);

  const sheet = await generate(page);
  await expect(sheet.locator("[data-price]")).toHaveCount(4);
  await expect(sheet.locator("g[data-pile]")).toHaveCount(4);
  await expect(sheet.locator("circle[data-dot]")).toHaveCount(8);
});

test("every level lays out its pairs inside the 10 mm margin, with one pile per price", async ({ page }) => {
  await open(page);
  const sheet = await generate(page);

  for (const [level, pairs, min, max] of [
    [1, 4, 1, 5],
    [2, 4, 2, 10],
    [3, 5, 8, 20],
    [4, 5, 15, 50],
  ] as const) {
    await choose(page, "Poziom", `Poziom ${level}`, String(level));
    await expect(sheet.locator("[data-price]")).toHaveCount(pairs);

    const { prices, piles } = await task(sheet);
    expect(new Set(prices).size).toBe(pairs);
    expect([...piles].sort()).toEqual(prices.map((_, index) => String(index)));
    // Each pile is worth the price of its good, and no pile stands in the row of that good.
    const sums = await sheet
      .locator("[data-pile-of]")
      .evaluateAll((groups) =>
        groups.map((group) =>
          [...group.querySelectorAll("text:not([data-currency-symbol])")].reduce(
            (sum, text) => sum + Number(text.textContent),
            0,
          ),
        ),
      );
    for (const [row, good] of piles.entries()) {
      expect(sums[row]).toBe(Number(prices[Number(good)]));
      expect(Number(good)).not.toBe(row);
    }
    for (const price of prices.map(Number)) {
      expect(price).toBeGreaterThanOrEqual(min);
      expect(price).toBeLessThanOrEqual(max);
    }

    const margin = await sheet.locator("g[data-row] :is(image, path, rect, circle, text)").evaluateAll((elements) => {
      const svg = (elements[0] as SVGGraphicsElement).ownerSVGElement;
      if (svg === null) throw new Error("no sheet");
      const page = svg.getBoundingClientRect();
      const scale = 210 / page.width;
      const boxes = elements
        // The shapes inside a drawing are clipped to their field, which is measured by the field itself.
        .filter((element) => element.closest("[data-picture]") === null || element.tagName === "image")
        .map((element) => element.getBoundingClientRect());
      return {
        left: Math.min(...boxes.map((box) => (box.left - page.left) * scale)),
        right: Math.max(...boxes.map((box) => (box.right - page.left) * scale)),
        bottom: Math.max(...boxes.map((box) => (box.bottom - page.top) * scale)),
      };
    });
    expect(margin.left, `Poziom ${level}`).toBeGreaterThanOrEqual(10 - 0.5);
    expect(margin.right, `Poziom ${level}`).toBeLessThanOrEqual(200 + 0.5);
    expect(margin.bottom, `Poziom ${level}`).toBeLessThanOrEqual(287 + 0.5);
  }
});

test("colors keep the card; the level and the currency lay out a new one", async ({ page }) => {
  await open(page);
  const sheet = await generate(page);
  const goods = sheet.locator("[data-picture] image");
  const gray = sheet.locator('[data-picture] image[href$="-szary.png"]');
  await expect(gray).toHaveCount(await goods.count());
  await expect(sheet.locator("[data-shadow]")).toHaveCount(0);
  await expect(sheet.locator("image[data-money-image]")).toHaveCount(0);
  const black = await task(sheet);

  await page.getByRole("switch", { name: "Kolory" }).click();
  await expect(sheet.locator("image[data-money-image]").first()).toBeAttached();
  await expect(gray).toHaveCount(0);
  expect(await task(sheet)).toEqual(black);

  const before = await sheet.getAttribute("data-card-key");
  await choose(page, "Waluta", "euro", "€");
  await expect(sheet).not.toHaveAttribute("data-card-key", before ?? "");
  await expect(sheet.locator("[data-price]").first()).toHaveText(/^\d+ €$/);

  const inEuro = await sheet.getAttribute("data-card-key");
  await choose(page, "Poziom", "Poziom 3", "3");
  await expect(sheet).not.toHaveAttribute("data-card-key", inEuro ?? "");
  await expect(sheet.locator("[data-price]")).toHaveCount(5);
});

test("the currency follows the language of the page, and the price is written its way", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await open(page);
  await expect(page.getByRole("button", { name: "Waluta: zł" })).toBeVisible();
  const sheet = await generate(page);
  await expect(sheet.locator("[data-price]").first()).toHaveText(/^\d+ zł$/);

  await open(page, "/en/shop");
  await expect(page.getByRole("button", { name: "Currency: £" })).toBeVisible();
  await page.getByRole("button", { name: "Generate" }).click();
  await expect(page.getByRole("img", { name: "Little Shop" }).locator("[data-price]").first()).toHaveText(/^£\d+$/);
});

test("the level, the currency and the colors come back after a reload, apart from Kto ma więcej", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  await open(page);
  await choose(page, "Poziom", "Poziom 2", "2");
  await choose(page, "Waluta", "dolary", "$");
  await page.getByRole("switch", { name: "Kolory" }).click();

  await page.reload();
  await expect(page.getByRole("button", { name: "Poziom: 2" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Waluta: $" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Kolory" })).toBeChecked();

  await page.goto("/money");
  await expect(page.getByRole("button", { name: "Waluta: zł" })).toBeVisible();
});

test("Generuj, Drukuj and Profil do not cover each other and the page does not scroll sideways", async ({ page }) => {
  await open(page);
  await generate(page);

  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  expect(widths.scroll).toBeLessThanOrEqual(widths.inner);
  const generateBox = await page.getByRole("button", { name: "Generuj" }).boundingBox();
  const printBox = await page.getByRole("button", { name: "Drukuj" }).boundingBox();
  const profileBox = await page.getByRole("button", { name: "Profil", exact: true }).boundingBox();
  if (generateBox === null || printBox === null || profileBox === null) {
    throw new Error("a button has no box");
  }
  const boxes = [generateBox, printBox, profileBox];
  for (const [index, first] of boxes.entries()) {
    for (const second of boxes.slice(index + 1)) {
      const apart =
        first.x + first.width <= second.x ||
        second.x + second.width <= first.x ||
        first.y + first.height <= second.y ||
        second.y + second.height <= first.y;
      expect(apart).toBe(true);
    }
  }
});
