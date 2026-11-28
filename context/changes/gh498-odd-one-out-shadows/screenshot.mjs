// Robi PNG z mockup.html (po uruchomieniu mockup.mts). Z katalogu repo: node context/changes/gh498-odd-one-out-shadows/screenshot.mjs
import { chromium } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const OUT = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1250, height: 900 } });
await page.goto(pathToFileURL(resolve(OUT, "mockup.html")).href);
const sections = await page.$$("section");
for (const [index, section] of sections.entries()) {
  await section.screenshot({ path: resolve(OUT, `mockup-${"abcd"[index]}.png`) });
}
await browser.close();
