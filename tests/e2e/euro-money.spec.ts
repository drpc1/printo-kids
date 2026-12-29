// Provenance: german-version (phase 4; S-73, GitHub 701), spanish-version (phase 4; S-74, GitHub 702),
// french-version (phase 4; S-76, GitHub 704), portuguese-version (phase 4; S-75, GitHub 703)
// Protects the money card of the languages that start in euro: /de/money, /es/money, /fr/money and /pt/money
// without a remembered currency draw a card in euro (black drawing with the € sign, pictures with the colours on) and
// list euro first, a remembered currency wins over the language of the page, and a visit does not write one. The same for pounds is in
// english-money.spec.ts, the Polish defaults are in money.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { t } from "../../src/i18n/t.ts";
import { cardTitle } from "../../src/lib/cards.ts";

const LAST_USED_KEY = "printo-kids:last-used";

function button(page: Page, name: string): Locator {
  return page.getByRole("button", { name, exact: true });
}

/** The languages whose pages start in euro. A new one adds its id here. */
const EURO_LANGUAGES = ["de", "es", "fr", "pt"] as const;

type EuroLanguage = (typeof EURO_LANGUAGES)[number];

/** The bar button of the currency, by its accessible name: "Währung: €". */
function currencyButton(page: Page, language: EuroLanguage, sign: string): Locator {
  return button(page, t(language, "bar.choiceName", { label: t(language, "bar.currency"), value: sign }));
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

for (const id of EURO_LANGUAGES) {
  test(`/${id}/money draws a card in euro, in black and in colour`, async ({ page }) => {
    await page.goto(`/${id}/money`);
    await expect(currencyButton(page, id, "€")).toBeVisible();
    await button(page, t(id, "cardPage.generate")).click();
    const sheet = page.getByRole("img", { name: cardTitle(id, "pieniadze"), exact: true });
    await expect(sheet).toBeVisible();

    const values = await sheet.locator("g[data-pile] text:not([data-currency-symbol])").allTextContents();
    expect(values.length).toBeGreaterThan(0);
    expect(await sheet.locator("[data-currency-symbol]").allTextContents()).toEqual(values.map(() => "€"));

    await page.getByRole("switch", { name: t(id, "bar.colors") }).click();
    const images = sheet.locator("image[data-money-image]");
    await expect(images).toHaveCount(values.length);
    const hrefs = await images.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
    expect(hrefs).toEqual(values.map((value) => `/money/${value}eur.png`));
  });

  test(`the currency list of /${id}/money starts with euro`, async ({ page }) => {
    await page.goto(`/${id}/money`);
    await currencyButton(page, id, "€").click();
    const descriptions = (["pln", "eur", "usd", "gbp"] as const).map((currency) =>
      t(id, `currency.${currency}.description`),
    );
    const options = page
      .getByRole("dialog", { name: t(id, "bar.currency") })
      .getByRole("button", { name: new RegExp(descriptions.join("|")) });
    await expect(options).toHaveCount(4);
    await expect(options.first()).toContainText(t(id, "currency.eur.description"));
  });

  test(`a remembered currency stays on /${id}/money`, async ({ page }) => {
    await rememberMoney(page, { level: "latwy", currency: "pln" });
    await page.goto(`/${id}/money`);
    await expect(currencyButton(page, id, "zł")).toBeVisible();
  });

  test(`remembered settings without a currency give euro on /${id}/money and zł on /pl/money, and are not written`, async ({
    page,
  }) => {
    await rememberMoney(page, { level: "sredni" });
    await page.goto(`/${id}/money`);
    await expect(currencyButton(page, id, "€")).toBeVisible();
    await page.goto("/pl/money");
    await expect(button(page, "Waluta: zł")).toBeVisible();
    expect(await page.evaluate((key) => localStorage.getItem(key), LAST_USED_KEY)).not.toContain("currency");
  });
}
