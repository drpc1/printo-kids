// Arkusz wszystkich prostych ikon karty „Który nie pasuje” (src/lib/odd-one-out/icons), w kolorze i bez, z nazwami,
// do przejrzenia i wybrania tych do wymiany. Nie jest kodem produktu. Pisze do tego folderu proste-ikonki.pdf i PNG.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/simple-icons-sheet/sheet.mts
import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ICON_CATEGORIES, ICON_CATEGORY_NAMES, iconsOfCategory } from "../../../src/lib/odd-one-out/icons.ts";

const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(OUT, "../../..");
const TEXT = 'font-family="ui-sans-serif, system-ui, sans-serif" fill="#111"';
const INSET = 10;
const SIDE = 20; // mm, mniej więcej jak na Poziomach 1 i 3 „Policz”
const COLUMNS = 4;
const CELL = { w: 47.5, h: SIDE + 7 };

// Prawdziwy komponent karty, zbudowany w pamięci (szybciej niż serwer Vite).
const built = await build({
  entryPoints: [resolve(ROOT, "src/components/OddOneOutPicture.tsx")],
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "@": resolve(ROOT, "src") },
  logLevel: "error",
});
const code = Buffer.from(built.outputFiles[0].contents).toString("base64");
const { IconPicture } = await import(`data:text/javascript;base64,${code}`);
const icon = (iconId: string, x: number, y: number, colors: boolean) =>
  renderToStaticMarkup(createElement(IconPicture, { iconId, cx: x + SIDE / 2, cy: y + SIDE / 2, size: SIDE, colors }));

const pages: string[] = [];
let parts: string[] = [];
let y = INSET;
let total = 0;
function flush() {
  if (parts.length > 0)
    pages.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297">${parts.join("")}</svg>`);
  parts = [];
  y = INSET;
}
for (const category of ICON_CATEGORIES) {
  const icons = iconsOfCategory(category);
  // Kategoria nie dzieli się między strony.
  if (y + 7 + Math.ceil(icons.length / COLUMNS) * CELL.h > 297 - INSET) flush();
  parts.push(
    `<text x="${INSET}" y="${y + 4.5}" ${TEXT} font-size="4.5" font-weight="700">${ICON_CATEGORY_NAMES[category]}</text>`,
  );
  y += 7;
  icons.forEach(({ id }, index) => {
    const x = INSET + (index % COLUMNS) * CELL.w;
    const top = y + Math.floor(index / COLUMNS) * CELL.h;
    parts.push(
      icon(id, x, top, true),
      icon(id, x + SIDE + 2, top, false),
      `<text x="${x}" y="${top + SIDE + 3.8}" ${TEXT} font-size="3.2">${id}</text>`,
    );
    total += 1;
  });
  y += Math.ceil(icons.length / COLUMNS) * CELL.h + 2;
}
flush();

const css = readFileSync(resolve(ROOT, "src/styles/global.css"), "utf8");
const tokens = [...css.matchAll(/--symmetry-[a-z]+:\s*[^;]+;/gi)].map(([token]) => token).join("");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
await page.setContent(
  `<!doctype html><meta charset="utf-8"><style>:root{--foreground:#111;--card:#fff;${tokens}}@page{size:A4;margin:0}body{margin:0}svg{display:block;width:210mm;height:297mm;break-after:page}svg:last-child{break-after:auto}</style>${pages.join("")}`,
);
await page.pdf({ path: resolve(OUT, "proste-ikonki.pdf"), preferCSSPageSize: true, printBackground: true });
for (let index = 0; index < pages.length; index += 1) {
  await page
    .locator("body > svg")
    .nth(index)
    .screenshot({ path: resolve(OUT, `proste-ikonki-${index + 1}.png`) });
}
await browser.close();
console.log(`${total} ikon, ${pages.length} strony`);
