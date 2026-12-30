// Arkusz do decyzji: 60 prostych ikon tak, jak rysuje je „Od najmniejszego” (jedna kredka) i „Który nie pasuje”,
// oraz najbardziej płaskie z obrazków PNG. Nie jest kodem produktu. Argument: katalog z aktualnym main.
import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(process.argv[2]);
const load = async (file: string) => {
  const built = await build({
    entryPoints: [resolve(ROOT, file)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    alias: { "@": resolve(ROOT, "src") },
    logLevel: "error",
  });
  return import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].contents).toString("base64")}`);
};
const { IconPicture } = await load("src/components/OddOneOutPicture.tsx");
const { SizeOrderRowPicture } = await load("src/components/SizeOrderRowPicture.tsx");
const { ICON_CATEGORIES, ICON_CATEGORY_NAMES, iconsOfCategory } = await import(
  pathToFileURL(resolve(ROOT, "src/lib/odd-one-out/icons.ts")).href
);
const css = readFileSync(resolve(ROOT, "src/styles/global.css"), "utf8");
const vars = [...css.matchAll(/--symmetry-(\w+):\s*([^;]+);/g)].map((m) => `--symmetry-${m[1]}:${m[2]}`).join(";");
const crayons = ["red", "orange", "green", "blue", "purple", "brown", "yellow"];
let n = 0;
const svg = (el: unknown) =>
  `<svg viewBox="0 0 100 100" width="78" height="78" overflow="visible">${renderToStaticMarkup(el as never)}</svg>`;
const icons = ICON_CATEGORIES.map(
  (c: string) =>
    `<h2>${ICON_CATEGORY_NAMES[c]}</h2><div class="g">${iconsOfCategory(c)
      .map(
        (i: { id: string; name: string }) =>
          `<div class="c"><div>${svg(h(SizeOrderRowPicture, { picture: { kind: "icon", id: i.id }, cx: 50, baseline: 96, height: 78, ink: `var(--symmetry-${crayons[n++ % 7]})`, colors: true }))}${svg(h(IconPicture, { iconId: i.id, cx: 50, cy: 50, size: 100, colors: true }))}</div>${i.name}</div>`,
      )
      .join("")}</div>`,
).join("");
const { CARD_DRAWINGS } = await import(pathToFileURL(resolve(ROOT, "src/lib/drawings/catalog.ts")).href);
const flat = process.argv[3]
  .split(",")
  .map((id) => {
    const p = CARD_DRAWINGS.find((d: { id: string }) => d.id === id);
    return `<div class="c"><img width="110" src="data:image/png;base64,${readFileSync(resolve(ROOT, "public" + p.raster.image)).toString("base64")}"><br>${id}</div>`;
  })
  .join("");
const page = (title: string, body: string, cols: number) =>
  `<style>:root{--foreground:#111;--card:#fff;${vars}}body{font:14px system-ui;margin:20px;width:1160px;color:#111}h1{font-size:20px}h2{font-size:17px;margin:14px 0 4px}.g{display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px}.c{text-align:center}.c svg{margin:4px}</style><h1>${title}</h1>${body}`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 800 } });
for (const [name, html] of [
  ["jednokolorowe-ikony", page("Z lewej „Od najmniejszego”, z prawej „Który nie pasuje”", icons, 6)],
  [
    "najbardziej-plaskie-rysunki",
    page("Najbardziej jednolite z pozostałych rysunków", `<div class="g">${flat}</div>`, 8),
  ],
]) {
  await tab.setContent(html);
  await tab.screenshot({ path: resolve(OUT, `${name}.png`), fullPage: true });
}
await browser.close();
console.log("ikon:", n);
