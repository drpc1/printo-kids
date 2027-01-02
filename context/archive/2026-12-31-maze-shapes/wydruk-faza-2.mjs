/* eslint-disable -- jednorazowy skrypt wydruku, nie kod produktu */
// Karty próbne fazy 2 w jednym pliku PDF: prawdziwy generator, układ i rysunek (ShapedMazeSheet), bez makiety.
// Uruchom w katalogu repozytorium: node context/archive/2026-12-31-maze-shapes/wydruk-faza-2.mjs
// Przy tych samych ziarnach powstają te same karty. Drukuj w skali 100%, bez dopasowania do strony.
import { readFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright-core";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const out = resolve(here, "wydruk-faza-2.pdf");

// [kształt, numer poziomu, postać]
const PAGES = [
  ["kolo", 2, "kot"],
  ["kolo", 3, "pies"],
  ["serce", 2, "rakieta"],
  ["serce", 3, "kot"],
  ["szesciany", 2, "pies"],
  ["szesciany", 3, "rakieta"],
  ["duzyszescian", 2, "kot"],
  ["duzyszescian", 3, "pies"],
  ["plaster", 3, "rakieta"],
  ["szesciany", 6, "kot"],
  ["duzyszescian", 6, "pies"],
];

// Komponent jest w TSX i korzysta z aliasu "@/", więc przed użyciem składa go esbuild. Plik tymczasowy stoi w katalogu
// repozytorium, żeby Node znalazł "#dictionaries" i Reacta.
const bundle = resolve(root, "node_modules/.cache-wydruk-faza-2.mjs");
await build({
  stdin: {
    contents: `
      import { createElement } from "react";
      import { renderToStaticMarkup } from "react-dom/server";
      import { ShapedMazeSheet } from "@/components/ShapedMazeSheet";
      import { mazeEngine } from "@/lib/maze/engine";
      import { LEVELS } from "@/lib/maze/levels";
      import { characterSheetSrc } from "@/lib/sheet/character";
      export { createElement, renderToStaticMarkup, ShapedMazeSheet, mazeEngine, LEVELS, characterSheetSrc };
    `,
    resolveDir: root,
    loader: "ts",
  },
  bundle: true,
  format: "esm",
  platform: "node",
  jsx: "automatic",
  tsconfig: resolve(root, "tsconfig.json"),
  outfile: bundle,
  banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' },
});

try {
  // useLanguage czyta język strony z <html lang>.
  globalThis.document = { documentElement: { lang: "pl" } };
  const app = await import(pathToFileURL(bundle).href);

  const sheets = PAGES.map(([shape, name, characterId], index) => {
    const level = app.LEVELS.find((candidate) => candidate.name === name).id;
    const result = app.mazeEngine.generate({ level, shape }, mulberry32(20261231 + index));
    const { card } = result;
    const svg = app.renderToStaticMarkup(
      app.createElement(app.ShapedMazeSheet, { maze: card, characterId, ownImageHref: null }),
    );
    const src = app.characterSheetSrc(characterId);
    const image = readFileSync(resolve(root, `public${src}`)).toString("base64");
    return svg.replace(`href="${src}"`, `href="data:image/webp;base64,${image}"`);
  });

  // Kolory są z prawdziwego arkusza stylów; rozmiar jest ten sam co w klasach druku kartki.
  const css = readFileSync(resolve(root, "src/styles/global.css"), "utf8");
  const tokens = [...css.matchAll(/^ {2}(--(?:card|foreground|maze-cube-left|maze-cube-right)): ([^;]+);/gm)]
    .filter(([, token], index, all) => all.findIndex((other) => other[1] === token) === index)
    .map(([, token, value]) => `${token}: ${value};`);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html lang="pl"><title>Labirynt: próba kształtów</title><style>
    @page { size: A4; margin: 0; }
    :root { ${tokens.join(" ")} }
    body { margin: 0; }
    svg { display: block; width: 210mm; height: 297mm; overflow: hidden; break-after: page; }
    svg:last-child { break-after: auto; }
  </style><body>${sheets.join("")}</body></html>`);
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
  await browser.close();
  console.log(`${out}: ${sheets.length} kart`);
} finally {
  rmSync(bundle, { force: true });
}

function mulberry32(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
