// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Buduje makieta.html z makieta.tsx, mierzy pola i robi zrzuty w zrzuty/. Z katalogu repo:
//   node --experimental-strip-types context/changes/shop-on-screen/makieta.mts
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "esbuild";

const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(OUT, "../../..");
const { outputFiles } = await build({
  entryPoints: [resolve(OUT, "makieta.tsx")],
  bundle: true,
  minify: true,
  write: false,
  jsx: "automatic",
  charset: "utf8",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "@": resolve(ROOT, "src") },
});
// Strona leży w context/, a obrazki w public/, więc ścieżki „/drawings” i „/money” są względne.
const js = outputFiles[0].text
  .replaceAll("`/drawings/", "`../../../public/drawings/")
  .replaceAll("`/money/", "`../../../public/money/")
  .replaceAll("</script", "<\\/script");
const css = `
:root{--background:oklch(.9621 .0074 80.721);--foreground:oklch(.329 .0147 71.555);--card:#fff;--primary:oklch(.5284 .0483 135.7039);--destructive:oklch(.5143 .1132 25.9362);--border:oklch(.8436 .0177 84.5903)}
*{box-sizing:border-box}body{margin:0;font-family:ui-sans-serif,system-ui,sans-serif;color:var(--foreground);background:#ddd}
header{display:flex;flex-wrap:wrap;gap:8px 16px;padding:8px}select{font:inherit;padding:4px}
.view{background:var(--background);padding:6px;display:grid;gap:8px;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr);user-select:none;position:relative}
.view.wide{grid-template:minmax(0,1fr)/minmax(0,1fr) auto minmax(0,1fr)}
.corner{display:flex;gap:16px}.wide .corner{position:absolute;top:6px;left:6px;flex-direction:column}
.small{width:44px;height:44px;border:0;background:none;font-size:22px;color:inherit}
.place{position:relative;min-height:0}.wide .place{grid-column:2;height:100%}
.board{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.controls{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}.wide .controls{grid-column:3}
.tool{width:88px;height:88px;border-radius:16px;border:3px solid var(--border);background:var(--card);color:inherit;padding:14px}.wide .tool{width:56px;height:56px;padding:8px}
.tool.on{border-color:var(--primary);box-shadow:0 0 0 4px color-mix(in oklab,var(--primary) 40%,transparent)}.tool:disabled{opacity:.4}
.check{width:64px;height:64px;border-radius:50%;border:0;background:var(--primary);color:#fff;font-size:32px}.wide .check{width:80px;height:80px}.check:disabled{opacity:.25}
.praise{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:40px;pointer-events:none}.praise img{height:55%;max-width:60%;object-fit:contain}`;
writeFileSync(
  resolve(OUT, "makieta.html"),
  `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Makieta: Sklepik na ekranie</title><style>${css}</style><div id="root"></div><script>${js}</script></html>\n`,
);

mkdirSync(resolve(OUT, "zrzuty"), { recursive: true });
const browser = await chromium.launch();
const shots = [
  ["p1-pod", "poziom=poziom1&uklad=pod&wyglad=kolor"],
  ["p1-obok", "poziom=poziom1&uklad=obok&wyglad=kolor"],
  ["p4-pod", "poziom=poziom4&uklad=pod&wyglad=kolor"],
  ["p4-obok", "poziom=poziom4&uklad=obok&wyglad=kolor"],
  ["p4-pod-cien", "poziom=poziom4&uklad=pod&wyglad=cien"],
  ["p1-pod-cien", "poziom=poziom1&uklad=pod&wyglad=cien"],
  ["p4-pod-mieszany", "poziom=poziom4&uklad=pod&wyglad=mieszany"],
  ["p1-pod-mieszany", "poziom=poziom1&uklad=pod&wyglad=mieszany"],
  ["p4-pod-telefon-poziom-blad", "poziom=poziom4&uklad=pod&wyglad=kolor&ekran=telefon-poziom&stan=blad"],
  ["p4-pod-blad", "poziom=poziom4&uklad=pod&wyglad=kolor&stan=blad"],
  ["p4-obok-blad", "poziom=poziom4&uklad=obok&wyglad=kolor&stan=blad"],
  ["p1-pod-zaznaczenie", "poziom=poziom1&uklad=pod&wyglad=kolor&stan=zaznaczenie"],
  ["p1-pod-pochwala", "poziom=poziom1&uklad=pod&wyglad=kolor&stan=pochwala"],
  ["p4-pod-telefon-poziom", "poziom=poziom4&uklad=pod&wyglad=kolor&ekran=telefon-poziom"],
  ["p1-pod-tablet", "poziom=poziom1&uklad=pod&wyglad=kolor&ekran=tablet-pion"],
  ["p4-pod-tablet", "poziom=poziom4&uklad=pod&wyglad=kolor&ekran=tablet-pion"],
  ["p3-pod-dolary", "poziom=poziom3&uklad=pod&wyglad=kolor&waluta=usd"],
];
await Promise.all(
  shots.map(async ([name, query]) => {
    const page = await browser.newPage({ viewport: { width: 800, height: 1040 }, deviceScaleFactor: 2 });
    page.on("pageerror", (e) => console.log(name, e.message));
    await page.goto(`${pathToFileURL(resolve(OUT, "makieta.html"))}?zrzut&${query}`, { waitUntil: "networkidle" });
    const size = await page.evaluate(() => {
      const min = (selector, key) =>
        Math.round(Math.min(...[...document.querySelectorAll(selector)].map((e) => e.getBoundingClientRect()[key])));
      const view = document.querySelector(".view");
      return {
        pole: `${min("[data-dot]", "width")}×${min("[data-dot]", "height")}`,
        sztuka: min("[data-pile] image, [data-pile] circle", "height"),
        towar: min("[data-picture]", "width"),
        przewijanie: view.scrollHeight > view.clientHeight || view.scrollWidth > view.clientWidth,
        zepsute: [...document.querySelectorAll("image")].filter((e) => !e.href.baseVal.includes("public/")).length,
      };
    });
    console.log(name, JSON.stringify(size));
    await page.locator(".view").screenshot({ path: resolve(OUT, "zrzuty", `${name}.png`) });
    await page.close();
  }),
);
await browser.close();
