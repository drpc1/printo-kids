/* global document */
// Renders banner-de.html to the 1600×400 header image of the German feedback form.
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 400 } });
await page.goto(new URL("banner-de.html", import.meta.url).href, { waitUntil: "load" });
const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
if (broken.length) throw new Error(`Images not loaded: ${broken.join(", ")}`);
await page.screenshot({ path: fileURLToPath(new URL("banner-de.png", import.meta.url)) });
await browser.close();
