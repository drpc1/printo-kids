// Provenance: english-version (phase 5; S-72, GitHub 700)
// Protects the pounds of the "Which has more" card: /en/money without a remembered currency starts in pounds (black
// drawing with the £ sign, pictures with Colours on) and lists them first, while a remembered currency wins over the
// language of the page, for a profile and for the device, in both directions. An old profile without a currency gets
// the one of the page's language, and only opening the page does not write it. The Polish defaults are in money.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

const PROFILES_KEY = "printo-kids:child-profiles";
const ACTIVE_KEY = "printo-kids:active-profile";
const LAST_USED_KEY = "printo-kids:last-used";

async function seedProfile(page: Page, money: Record<string, unknown>): Promise<void> {
  await page.addInitScript(
    ([profilesKey, activeKey, settings]) => {
      if (localStorage.getItem(profilesKey) === null) {
        const cards = { pieniadze: JSON.parse(settings) as unknown };
        const profile = { id: "profile-ola", name: "Ola", character: "none", cards };
        localStorage.setItem(profilesKey, JSON.stringify({ profiles: [profile] }));
        localStorage.setItem(activeKey, profile.id);
      }
    },
    [PROFILES_KEY, ACTIVE_KEY, JSON.stringify(money)] as const,
  );
}

async function generate(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "Generate", exact: true }).click();
  const sheet = page.getByRole("img", { name: "Which has more", exact: true });
  await expect(sheet).toBeVisible();
  return sheet;
}

function bar(page: Page, name: string): Locator {
  return page.getByRole("button", { name, exact: true });
}

test("without a profile /en/money draws a card in pounds, in black and in colour", async ({ page }) => {
  await page.goto("/en/money");
  await expect(bar(page, "Currency: £")).toBeVisible();
  const sheet = await generate(page);

  const values = await sheet.locator("g[data-pile] text:not([data-currency-symbol])").allTextContents();
  expect(values.length).toBeGreaterThan(0);
  for (const value of values) {
    expect(["1", "2", "5"]).toContain(value);
  }
  expect(await sheet.locator("[data-currency-symbol]").allTextContents()).toEqual(values.map(() => "£"));

  await page.getByRole("switch", { name: "Colours" }).click();
  const images = sheet.locator("image[data-money-image]");
  await expect(images).toHaveCount(values.length);
  const hrefs = await images.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
  expect(hrefs).toEqual(values.map((value) => `/money/${value}gbp.png`));
  // The digits of the pound pictures are large, so they need no badge like the dollars.
  await expect(sheet.locator("[data-value-badge]")).toHaveCount(0);
});

test.describe("remembered currency", () => {
  test.beforeEach(({ page: _page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
  });

  test("the currency list starts with pounds, and the hard level ends at £50", async ({ page }) => {
    await page.goto("/en/money");
    await bar(page, "Currency: £").click();
    const options = page
      .getByRole("dialog", { name: "Currency" })
      .getByRole("button", { name: /coins and notes|notes/ });
    await expect(options).toHaveCount(4);
    await expect(options.first()).toContainText("coins and notes in pounds");
    await options.first().click();

    await bar(page, "Level: medium").click();
    const levels = page.getByRole("dialog", { name: "Choose a level" });
    await expect(levels).toContainText("£1 and £2 coins, £5 note");
    await expect(levels).toContainText("coins and notes up to £50");
  });

  test("złoty chosen for a profile on /pl/money stay on /en/money", async ({ page }) => {
    await seedProfile(page, { level: "latwy", currency: "eur" });
    await page.goto("/pl/money");
    await bar(page, "Waluta: €").click();
    await page.getByRole("button", { name: /^złote(?=\s|$)/ }).click();
    await expect(bar(page, "Waluta: zł")).toBeVisible();

    await page.goto("/en/money");
    await expect(bar(page, "Currency: zł")).toBeVisible();
    const sheet = await generate(page);
    await expect(sheet.locator("[data-currency-symbol]")).toHaveCount(0);
  });

  test("without a profile a currency chosen on /en/money stays on /pl/money", async ({ page }) => {
    await page.goto("/en/money");
    await bar(page, "Currency: £").click();
    await page.getByRole("button", { name: /^dollars(?=\s|$)/ }).click();
    await expect(bar(page, "Currency: $")).toBeVisible();

    await page.goto("/pl/money");
    await expect(bar(page, "Waluta: $")).toBeVisible();
  });

  test("last-used parameters without a currency follow the language of the page", async ({ page }) => {
    await page.addInitScript((key) => {
      localStorage.setItem(key, JSON.stringify({ character: "none", cards: { pieniadze: { level: "latwy" } } }));
    }, LAST_USED_KEY);
    await page.goto("/en/money");
    await expect(bar(page, "Currency: £")).toBeVisible();
    await page.goto("/pl/money");
    await expect(bar(page, "Waluta: zł")).toBeVisible();
  });

  test("an old profile without a currency follows the language of the page, and a visit does not write one", async ({
    page,
  }) => {
    await seedProfile(page, { level: "latwy", colors: false });
    await page.goto("/en/money");
    await expect(bar(page, "Currency: £")).toBeVisible();
    await expect(bar(page, "Level: easy")).toBeVisible();
    await generate(page);

    await page.goto("/pl/money");
    await expect(bar(page, "Waluta: zł")).toBeVisible();
    const stored = await page.evaluate((key) => localStorage.getItem(key), PROFILES_KEY);
    expect(stored).not.toContain("currency");
  });
});
