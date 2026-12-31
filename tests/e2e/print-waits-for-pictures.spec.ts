// Provenance: print-waits-for-pictures
// Protects the paper from empty places: Drukuj pressed right after Generuj, before the browser has the pictures of the
// card, must not print a card with holes. The picture requests are held here until the test releases them, so nothing
// depends on how fast the machine is. window.print is a stub that notes which pictures of the sheet were not loaded at
// that moment, so the real print dialog is not covered.
import { expect, test, type Page } from "@playwright/test";

interface PrintLog {
  /** For each print: the addresses of the sheet's pictures that were not loaded when it was called. */
  missing: string[][];
}

const PICTURES = /\/(drawings|shadows|money)\/.+\.(png|webp|jpe?g|svg)$/;

async function open(page: Page, path: string): Promise<void> {
  await page.addInitScript(() => {
    const log: PrintLog = { missing: [] };
    (window as unknown as { printLog: PrintLog }).printLog = log;
    // An SVG <image> has no `complete`, so its own load event is the only proof. Load events do not bubble: capture.
    const loaded = new WeakMap<Element, string | null>();
    document.addEventListener(
      "load",
      (event) => {
        if (event.target instanceof SVGImageElement) {
          loaded.set(event.target, event.target.getAttribute("href"));
        }
      },
      true,
    );
    window.print = () => {
      log.missing.push(
        [...document.querySelectorAll("#worksheet-home image")]
          .filter((image) => loaded.get(image) !== image.getAttribute("href"))
          .map((image) => image.getAttribute("href") ?? ""),
      );
    };
  });
  await page.goto(path);
}

/** Holds every picture request until the returned function is called. */
async function holdPictures(page: Page): Promise<() => void> {
  let release = (): void => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(PICTURES, async (route) => {
    await released;
    await route.continue();
  });
  return release;
}

const prints = (page: Page): Promise<string[][]> =>
  page.evaluate(() => (window as unknown as { printLog: PrintLog }).printLog.missing);
const drukuj = (page: Page) => page.getByRole("button", { name: "Drukuj", exact: true });
const pictures = (page: Page) =>
  page.locator('#worksheet-home image:is([href^="/drawings/"], [href^="/shadows/"], [href^="/money/"])');

/** Draws a card with pictures that are files. "Który nie pasuje" has them on "trudny", in some rows of some cards. */
async function generate(page: Page, path: string): Promise<void> {
  if (path === "/odd-one-out") {
    await page.getByRole("button", { name: /^Poziom:/ }).click();
    await page.getByRole("button", { name: /^trudny(?=\s|$)/ }).click();
  }
  await expect(async () => {
    await page.getByRole("button", { name: "Generuj" }).click();
    expect(await pictures(page).count()).toBeGreaterThan(0);
  }).toPass();
}

/** Presses Drukuj as a parent in a hurry does, without waiting for the button to be active. */
async function pressAtOnce(page: Page): Promise<void> {
  await drukuj(page).click({ force: true });
}

for (const path of ["/odd-one-out", "/size-order", "/count", "/shadows", "/shop"]) {
  test(`${path}: Drukuj right after Generuj never prints a card with empty places`, async ({ page }) => {
    const release = await holdPictures(page);
    await open(page, path);
    await generate(page, path);
    await pressAtOnce(page);
    expect(await prints(page)).toEqual([]);
    await expect(drukuj(page)).toBeDisabled();

    release();
    await drukuj(page).click();
    expect(await prints(page)).toEqual([[]]);
  });
}

test("/money: colors switched on with a card shown make Drukuj wait for the new pictures", async ({ page }) => {
  const release = await holdPictures(page);
  await open(page, "/money");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(drukuj(page)).toBeEnabled();
  await page.getByRole("switch", { name: "Kolory" }).click();
  await expect(pictures(page)).not.toHaveCount(0);
  await pressAtOnce(page);
  expect(await prints(page)).toEqual([]);

  release();
  await drukuj(page).click();
  expect(await prints(page)).toEqual([[]]);
});

test("a picture that fails to load does not block Drukuj", async ({ page }) => {
  await page.route(PICTURES, (route) => route.abort("internetdisconnected"));
  await open(page, "/shadows");
  await generate(page, "/shadows");
  await drukuj(page).click();
  expect(await prints(page)).toHaveLength(1);
});

test("a picture that never answers blocks Drukuj for a while only", async ({ page }) => {
  await page.clock.install();
  await holdPictures(page);
  await open(page, "/shadows");
  await generate(page, "/shadows");
  await expect(drukuj(page)).toBeDisabled();
  await page.clock.fastForward(11_000);
  await expect(drukuj(page)).toBeEnabled();
});
