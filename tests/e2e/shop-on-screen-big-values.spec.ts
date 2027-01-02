// Provenance: shop-on-screen (S-84, phase 1; PRD US-62)
// With "Kolory" on, the pictures of the money are too small to read on a phone, so in the "Sklepik" game every coin and
// note there carries one big digit with its value, upright and sideways, at every level and in every currency. Tablets,
// computers, the printed card, the black drawing and "Kto ma więcej" show the money as before. What counts is the size of
// a coin on the screen, so the spec sets its own windows and runs once. The expected value comes from the picture's file.
import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "sets its own window sizes");
});

const PHONES = [
  { width: 360, height: 640 },
  { width: 640, height: 360 },
  { width: 430, height: 932 },
  { width: 932, height: 430 },
] as const;
const LARGE = [
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Sklepik na ekranie" });
}

async function choose(page: Page, bar: string, option: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
}

async function openGame(page: Page, { level, currency, colors }: { level: number; currency: string; colors: boolean }) {
  await page.goto("/shop");
  await choose(page, "Waluta", currency);
  await choose(page, "Poziom", `Poziom ${level}`);
  if (colors) await page.getByRole("switch", { name: "Kolory" }).click();
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Sklepik" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

/** For every picture of money: the value in its file name and the texts drawn over it. */
function pieces(root: Locator): Promise<{ value: string; texts: string[]; centered: boolean }[]> {
  return root.locator("[data-money-image]").evaluateAll((images) =>
    images.map((image) => {
      const texts = [...(image.parentElement?.querySelectorAll("text") ?? [])];
      const picture = image.getBoundingClientRect();
      return {
        value: /\/money\/(\d+)/.exec(image.getAttribute("href") ?? "")?.[1] ?? "",
        texts: texts.map((text) => text.textContent),
        centered: texts.every((text) => {
          const box = text.getBoundingClientRect();
          return (
            Math.abs(box.x + box.width / 2 - picture.x - picture.width / 2) < 1 &&
            box.left >= picture.left &&
            box.right <= picture.right
          );
        }),
      };
    }),
  );
}

for (const currency of ["złote", "euro", "dolary", "funty"]) {
  for (const level of [1, 4]) {
    test(`${currency}, Poziom ${level}: one big digit on every piece on a phone, none on a larger screen`, async ({
      page,
    }) => {
      await page.setViewportSize(PHONES[0]);
      await openGame(page, { level, currency, colors: true });
      for (const size of PHONES) {
        await page.setViewportSize(size);
        const where = `${size.width}×${size.height}`;
        await expect(game(page).locator("[data-big-value]").first(), where).toBeAttached();
        const shown = await pieces(game(page));
        expect(shown.length, where).toBeGreaterThan(level);
        expect(shown, where).toEqual(shown.map(({ value }) => ({ value, texts: [value], centered: true })));
      }
      for (const size of LARGE) {
        await page.setViewportSize(size);
        await expect(game(page).locator("[data-big-value]"), `${size.width}×${size.height}`).toHaveCount(0);
        await expect(game(page).locator("[data-money-image]").first()).toBeAttached();
      }
      // The card behind the game is the one that prints.
      await page.setViewportSize(PHONES[0]);
      await expect(game(page).locator("[data-big-value]").first()).toBeAttached();
      await expect(page.locator("[data-big-value]")).toHaveCount((await pieces(game(page))).length);
    });
  }
}

test("the black drawing on a phone has no big digits", async ({ page }) => {
  await page.setViewportSize(PHONES[0]);
  await openGame(page, { level: 4, currency: "złote", colors: false });
  await expect(game(page).locator("[data-pile] circle").first()).toBeAttached();
  await expect(game(page).locator("[data-big-value]")).toHaveCount(0);
});

test("Kto ma więcej on a phone keeps its pictures", async ({ page }) => {
  await page.setViewportSize(PHONES[0]);
  await page.goto("/money");
  await page.getByRole("switch", { name: "Kolory" }).click();
  await page.getByRole("button", { name: "Generuj" }).click();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(page.getByRole("dialog").locator("[data-money-image]").first()).toBeAttached();
  await expect(page.locator("[data-big-value]")).toHaveCount(0);
});
