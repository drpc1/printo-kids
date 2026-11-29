/* global console */
// Zrzuty karty „Który nie pasuje” na poziomie trudnym z kolorami i bez, z działającego `npm run dev` (port 4321).
// Z katalogu repo: node context/changes/gh498-odd-one-out-shadows/verify.mjs
import { chromium } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1400 } });
await page.goto("http://localhost:4321/odd-one-out");
await page.getByRole("button", { name: "Generuj" }).click();
await page.getByRole("button", { name: /^Poziom:/ }).click();
await page.getByRole("button", { name: /^trudny(?=\s|$)/ }).click();
const sheet = page.getByRole("img", { name: "Który nie pasuje" });
for (const colors of [false, true]) {
  const toggle = page.getByRole("switch", { name: "Kolory" });
  if ((await toggle.isChecked()) !== colors) {
    await toggle.click();
  }
  await page.waitForTimeout(400);
  const pictures = await sheet.locator("image").count();
  console.log(`colors ${colors}: <image> ${pictures}`);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.getByRole("button", { name: "Generuj" }).click();
    await page.waitForTimeout(300);
    await sheet.screenshot({ path: resolve(OUT, `card-trudny-${colors ? "kolory" : "cienie"}-${attempt}.png`) });
  }
}
await browser.close();
