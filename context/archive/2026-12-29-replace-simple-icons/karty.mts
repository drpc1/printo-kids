// Zrzuty gotowych kart z działającej strony, w kolorze i w czerni. Nie jest kodem produktu.
// Uruchom z katalogu repo, gdy strona działa: node --experimental-strip-types context/archive/2026-12-29-replace-simple-icons/karty.mts http://localhost:4397
import { Buffer } from "node:buffer";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.argv[2];
const PAGES = [
  { path: "size-order", name: "Od najmniejszego", level: "średni", file: "od-najmniejszego.png" },
  { path: "odd-one-out", name: "Który nie pasuje", level: "trudny", file: "ktory-nie-pasuje.png" },
];
const browser = await chromium.launch();
await Promise.all(
  PAGES.map(async ({ path, name, level, file }) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1400 }, deviceScaleFactor: 1.2 });
    await page.goto(`${base}/pl/${path}`);
    await page.getByRole("button", { name: "Generuj" }).click();
    await page.getByRole("button", { name: /^Poziom:/ }).click();
    await page.getByRole("button", { name: new RegExp(`^${level}(?=\\s|$)`) }).click();
    const shots: Buffer[] = [];
    const card = page.getByRole("img", { name });
    for (let turn = 0; turn < 4; turn += 1) {
      if (turn === 2) await page.getByRole("switch", { name: "Kolory" }).click();
      await page.getByRole("button", { name: "Generuj" }).click();
      // Obrazki wczytują się po pokazaniu karty; zrzut czeka na wszystkie.
      const wait = await card.evaluate(async (svg) => {
        const start = performance.now();
        const files = Array.from(svg.querySelectorAll("image"), (image) => image.getAttribute("href") ?? "");
        await Promise.all(
          [...new Set(files)].map((file) => {
            const image = new Image();
            image.src = file;
            return image.decode();
          }),
        );
        return performance.now() - start;
      });
      await page.waitForTimeout(300);
      console.log(file, `obrazki po ${wait.toFixed(0)} ms`);
      shots.push(await card.screenshot());
    }
    const size = await sharp(shots[0]).metadata();
    await sharp({ create: { width: size.width * 4 + 30, height: size.height, channels: 3, background: "#999" } })
      .composite(shots.map((input, index) => ({ input, left: index * (size.width + 10), top: 0 })))
      .png()
      .toFile(fileURLToPath(new URL(file, import.meta.url)));
    console.log(file, size.width, size.height);
  }),
);
await browser.close();
