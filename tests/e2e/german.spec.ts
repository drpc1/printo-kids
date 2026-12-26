// Provenance: german-version (phase 4; S-73, GitHub 701)
// Protects what is German only and does not fit the shared walks of the translated languages (translations.ts):
// /de/money without a remembered currency starts in euro (black drawing with the € sign, pictures with "Farben" on) and
// lists euro first, a remembered currency wins over the language of the page, and a visit does not write one. The same
// for pounds is in english-money.spec.ts, the Polish defaults are in money.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

const LAST_USED_KEY = "printo-kids:last-used";

function button(page: Page, name: string): Locator {
  return page.getByRole("button", { name, exact: true });
}

async function rememberMoney(page: Page, money: Record<string, unknown>): Promise<void> {
  await page.addInitScript(
    ([key, value]) => {
      if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, value);
      }
    },
    [LAST_USED_KEY, JSON.stringify({ character: "none", cards: { pieniadze: money } })] as const,
  );
}

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

test("/de/money draws a card in euro, in black and in colour", async ({ page }) => {
  await page.goto("/de/money");
  await expect(button(page, "Währung: €")).toBeVisible();
  await button(page, "Erstellen").click();
  const sheet = page.getByRole("img", { name: "Geld vergleichen", exact: true });
  await expect(sheet).toBeVisible();

  const values = await sheet.locator("g[data-pile] text:not([data-currency-symbol])").allTextContents();
  expect(values.length).toBeGreaterThan(0);
  expect(await sheet.locator("[data-currency-symbol]").allTextContents()).toEqual(values.map(() => "€"));

  await page.getByRole("switch", { name: "Farben" }).click();
  const images = sheet.locator("image[data-money-image]");
  await expect(images).toHaveCount(values.length);
  const hrefs = await images.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
  expect(hrefs).toEqual(values.map((value) => `/money/${value}eur.png`));
});

test("the currency list of /de/money starts with euro", async ({ page }) => {
  await page.goto("/de/money");
  await button(page, "Währung: €").click();
  const options = page.getByRole("dialog", { name: "Währung" }).getByRole("button", { name: /Scheine/ });
  await expect(options).toHaveCount(4);
  await expect(options.first()).toContainText("Münzen und Scheine in Euro");
});

test("a remembered currency stays on /de/money", async ({ page }) => {
  await rememberMoney(page, { level: "latwy", currency: "pln" });
  await page.goto("/de/money");
  await expect(button(page, "Währung: zł")).toBeVisible();
});

test("remembered settings without a currency give euro on /de/money and zł on /pl/money, and are not written", async ({
  page,
}) => {
  await rememberMoney(page, { level: "sredni" });
  await page.goto("/de/money");
  await expect(button(page, "Währung: €")).toBeVisible();
  await page.goto("/pl/money");
  await expect(button(page, "Waluta: zł")).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), LAST_USED_KEY)).not.toContain("currency");
});
