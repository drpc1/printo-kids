// Provenance: shop-on-screen (S-84, phase 1; PRD US-62, FR-075)
// The "Sklepik" game view: "Rozwiąż na ekranie" opens the shown card on the whole screen with the same goods, prices and
// piles, the child joins a good and the pile worth its price with two taps, ✓ checks, wrong lines turn burgundy without
// the right pair, and a right check is praised. The goods are always in color, the money follows "Kolory", and the game
// saves nothing. The right pairs are worked out here from the prices and the values in the piles, not from
// `data-answer`, so a wrong answer in the code turns the test red. The line rules are tapped through in
// shadows-on-screen.spec.ts; the layout on phones and tablets is shop-on-screen-layout.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

function sheet(page: Page): Locator {
  return page.getByRole("img", { name: "Sklepik" });
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Sklepik na ekranie" });
}

async function choose(page: Page, bar: string, option: string, shown: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${shown}` })).toBeVisible();
}

async function generate(page: Page): Promise<void> {
  await page.goto("/shop");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(sheet(page)).toBeVisible();
}

async function openGame(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

function dot(page: Page, side: "good" | "pile", row: number): Locator {
  return game(page).locator(`[data-dot="${side}-${row}"]`);
}

/** The goods, prices and piles a card or a board shows, row by row. Money has to be the black drawing. */
async function task(root: Locator): Promise<{ goods: string[]; prices: number[]; piles: number[] }> {
  return root.evaluate((element) => {
    const all = (selector: string) => [...element.querySelectorAll(selector)];
    return {
      goods: all("[data-picture]").map((good) => good.getAttribute("data-picture") ?? ""),
      prices: all("[data-price]").map((price) => Number(price.getAttribute("data-price"))),
      piles: all("[data-pile-of]").map((pile) =>
        [...pile.querySelectorAll("text:not([data-currency-symbol])")].reduce(
          (sum, value) => sum + Number(value.textContent),
          0,
        ),
      ),
    };
  });
}

/** For every good, the row of the pile worth its price. */
async function rightRows(page: Page): Promise<number[]> {
  const { prices, piles } = await task(game(page));
  const rows = prices.map((price) => piles.indexOf(price));
  expect([...rows].sort()).toEqual(prices.map((_, row) => row));
  return rows;
}

async function join(page: Page, good: number, pile: number): Promise<void> {
  await dot(page, "good", good).click();
  await dot(page, "pile", pile).click();
}

async function joinAll(page: Page, rows: readonly number[]): Promise<void> {
  for (const [good, pile] of rows.entries()) {
    await join(page, good, pile);
  }
}

function stored(page: Page): Promise<string> {
  return page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
}

test("the game shows the goods, prices and piles of the card", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("button", { name: "Rozwiąż na ekranie" })).toHaveCount(0);
  await generate(page);
  const printed = await task(sheet(page));
  await openGame(page);
  expect(await task(game(page))).toEqual(printed);
  await expect(game(page).getByRole("button", { name: "Towar 1" })).toBeVisible();
  await expect(game(page).getByRole("button", { name: "Kupka pieniędzy 4" })).toBeVisible();
  await expect(game(page).getByRole("button", { name: "Sprawdź" })).toBeDisabled();
});

test("wrong lines turn burgundy, the eraser takes them off, the right piles are praised", async ({ page }) => {
  await page.goto("/shop");
  await choose(page, "Waluta", "euro", "€");
  await choose(page, "Poziom", "Poziom 3", "3");
  await generate(page);
  const before = await stored(page);
  await openGame(page);
  const rows = await rightRows(page);
  const check = game(page).getByRole("button", { name: "Sprawdź" });
  const line = (good: number) => game(page).locator(`[data-line="${good}"]`);

  await joinAll(page, [rows[1], rows[0], ...rows.slice(2)]);
  await check.click();
  await expect(game(page).locator("[data-line][data-wrong]")).toHaveCount(2);
  for (const good of [0, 1]) {
    await expect(line(good)).toHaveAttribute("stroke", "var(--destructive)");
  }
  await expect(line(2)).toHaveAttribute("stroke", "var(--primary)");
  await expect(check).toBeDisabled();
  await expect(game(page).locator("[data-praise]")).toHaveCount(0);

  await game(page).getByRole("button", { name: "Gumka" }).click();
  await dot(page, "good", 0).click();
  await dot(page, "good", 1).click();
  await expect(game(page).locator("[data-line]")).toHaveCount(rows.length - 2);
  await game(page).getByRole("button", { name: "Gumka" }).click();
  await join(page, 0, rows[0]);
  await join(page, 1, rows[1]);
  await check.click();
  await expect(game(page).locator("[data-praise]")).toBeAttached();

  const key = await game(page).locator("[data-card-key]").getAttribute("data-card-key");
  await game(page).getByRole("button", { name: "Nowa karta" }).click();
  await expect(game(page).locator("[data-line]")).toHaveCount(0);
  await expect(game(page).locator("[data-card-key]")).not.toHaveAttribute("data-card-key", key ?? "");
  await expect(game(page).locator("[data-card-key]")).toHaveAttribute("data-card-key", /^poziom3:eur:/);
  expect(await stored(page)).toBe(before);
});

test("leaving a game in progress asks first", async ({ page }) => {
  await generate(page);
  await openGame(page);
  await join(page, 0, 0);
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(game(page).locator("[data-line]")).toHaveCount(1);
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
});

test("the goods are in color, the money follows Kolory", async ({ page }) => {
  await generate(page);
  const images = () =>
    game(page)
      .locator("[data-picture] image")
      .evaluateAll((all) => all.map((image) => image.getAttribute("href") ?? ""));
  const expectColorGoods = async () => {
    await expect(game(page).locator("[data-picture]:not([data-shadow])")).toHaveCount(4);
    expect((await images()).filter((href) => /-(szary|cien)\.png$/.test(href))).toEqual([]);
  };

  await openGame(page);
  await expectColorGoods();
  await expect(game(page).locator("[data-money-image]")).toHaveCount(0);
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);

  await page.getByRole("switch", { name: "Kolory" }).click();
  await openGame(page);
  await expectColorGoods();
  await expect(game(page).locator("[data-money-image]").first()).toBeAttached();
  await expect(game(page).locator("[data-pile] circle")).toHaveCount(0);
});
