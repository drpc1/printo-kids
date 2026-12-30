// Arkusz „ikona → zamiennik” z zamienniki.ts. Nie jest kodem produktu. Argument: katalog z aktualnym main.
import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { REPLACEMENTS } from "./zamienniki.ts";

interface Named {
  id: string;
  name: string;
}
const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(process.argv[2]);
const module = (file: string) => import(pathToFileURL(resolve(ROOT, file)).href);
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
const { ICON_CATEGORIES, ICON_CATEGORY_NAMES, iconsOfCategory } = await module("src/lib/odd-one-out/icons.ts");
const { cardDrawingById } = await module("src/lib/drawings/catalog.ts");
const css = readFileSync(resolve(ROOT, "src/styles/global.css"), "utf8");
const vars = [...css.matchAll(/--symmetry-(\w+):\s*([^;]+);/g)].map((m) => `--symmetry-${m[1]}:${m[2]}`).join(";");

const seen = new Set<string>();
const missing: string[] = [];
function cell({ id, name }: Named): string {
  if (!(id in REPLACEMENTS)) throw new Error(`brak wpisu: ${id}`);
  seen.add(id);
  const drawingId = REPLACEMENTS[id];
  const old = `<svg viewBox="0 0 100 100" width="56" height="56">${renderToStaticMarkup(createElement(IconPicture, { iconId: id, cx: 50, cy: 50, size: 100, colors: true }))}</svg>`;
  let next = '<div class="new">dorysować</div>';
  if (drawingId === null) missing.push(name);
  else {
    const image = cardDrawingById(drawingId)?.raster?.image;
    if (image === undefined) throw new Error(`brak rysunku: ${drawingId}`);
    next = `<img width="96" height="96" src="data:image/png;base64,${readFileSync(resolve(ROOT, `public${image}`)).toString("base64")}">`;
  }
  return `<div class="c"><div class="p">${old}<span>→</span>${next}</div>${name}</div>`;
}
const body = ICON_CATEGORIES.map(
  (c: string) => `<h2>${ICON_CATEGORY_NAMES[c]}</h2><div class="g">${iconsOfCategory(c).map(cell).join("")}</div>`,
).join("");
const html = `<style>:root{--foreground:#111;--card:#fff;${vars}}body{font:14px system-ui;margin:20px;width:1160px;color:#111}h2{font-size:17px;margin:14px 0 4px}.g{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}.c{text-align:center}.p{display:flex;align-items:center;justify-content:center;gap:5px;height:100px}.new{width:86px;height:86px;border:2px dashed #b00;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#b00}</style>${body}`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 800 } });
await tab.setContent(html);
await tab.screenshot({ path: resolve(OUT, "zamienniki.png"), fullPage: true });
await browser.close();
const extra = Object.keys(REPLACEMENTS).filter((id) => !seen.has(id));
console.log(
  `ikon: ${seen.size}; do dorysowania: ${missing.length} (${missing.join(", ")}); nadmiarowe: ${extra.join(", ") || "brak"}`,
);
