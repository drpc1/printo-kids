// Wspólne rysowanie dla `makieta.mts` i `cennik.mts` (S-82): komponenty kartek z produktu, zapis do PNG i PDF 1:1.
import { readFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { drawingById } from "./rysunki.mts";
import type { Currency } from "./towary.mts";

const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(OUT, "../../..");
export const INK = "#111";
export const FONT = 'font-family="ui-sans-serif, system-ui, sans-serif"';

// Osobna nazwa pliku dla każdego procesu, żeby makieta i cennik mogły iść równolegle.
const bundle = resolve(OUT, `.komponenty-${process.pid}.mjs`);
await build({
  stdin: {
    contents: `export { PictureInField } from "@/components/ShadowPicture";
export { MoneyPile } from "@/components/MoneyPile";`,
    resolveDir: ROOT,
    loader: "ts",
  },
  bundle: true,
  format: "esm",
  platform: "node",
  jsx: "automatic",
  packages: "external",
  alias: { "@": resolve(ROOT, "src") },
  outfile: bundle,
});
const { PictureInField, MoneyPile } = await import(pathToFileURL(bundle).href);
rmSync(bundle);

/** Rysunek towaru w kwadracie: kolorowy albo jako czarny cień. */
export function picture(id: string, x: number, y: number, size: number, shadow: boolean): string {
  return renderToStaticMarkup(
    createElement(PictureInField, { picture: drawingById(id), field: { x, y, size }, shadow }),
  );
}

/** Kupka z „Kto ma więcej” powiększona `scale` razy, w ramce o podanych wymiarach w milimetrach kartki. */
export function pile(
  values: number[],
  at: { x: number; y: number; width: number; height: number },
  scale: number,
  padding: number,
  colors: boolean,
  currency: Currency,
): string {
  const width = at.width / scale;
  const height = at.height / scale;
  const area = { x: 0, y: 0, width, height, innerWidth: width - 2 * padding, innerHeight: height - 2 * padding };
  const drawn = renderToStaticMarkup(createElement(MoneyPile, { values, area, colors, currency }));
  return `<g transform="translate(${at.x} ${at.y}) scale(${scale})">${drawn}</g>`;
}

export const text = (x: number, y: number, size: number, value: string, extra = "") =>
  `<text x="${x}" y="${y}" ${FONT} font-size="${size}" fill="${INK}" ${extra}>${value}</text>`;

export const sheet = (parts: string[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297">${parts.join("")}</svg>`;

/** Zapisuje każdą kartkę jako PNG i wszystkie razem jako PDF A4 1:1. `pixels`: dłuższy bok wstawianych obrazków. */
export async function save(pdf: string, sheets: { file: string; svg: string }[], pixels: number): Promise<void> {
  const css = readFileSync(resolve(ROOT, "src/styles/global.css"), "utf8");
  const colors = new Map(
    [...css.matchAll(/--(picture-[a-z]+):\s*(#[0-9a-f]+);/gi)].map(([, name, hex]) => [name, hex]),
  );
  colors.set("foreground", INK);
  colors.set("card", "#fff");
  // Postacie to WebP, którego librsvg nie czyta w SVG, więc każdy obrazek wchodzi jako PNG.
  const paths = new Set(sheets.flatMap(({ svg }) => [...svg.matchAll(/href="(\/[^"]+)"/g)].map(([, path]) => path)));
  const files = new Map<string, string>();
  await Promise.all(
    [...paths].map(async (path) => {
      files.set(
        path,
        (
          await sharp(resolve(ROOT, `public${path}`))
            .resize(pixels, pixels, { fit: "inside", withoutEnlargement: true })
            .png()
            .toBuffer()
        ).toString("base64"),
      );
    }),
  );
  const ready = sheets.map(({ file, svg }) => ({
    file,
    svg: svg
      .replace(/var\(--([a-z-]+)\)/g, (_, name: string) => {
        const hex = colors.get(name);
        if (hex === undefined) throw new Error(`Brak koloru ${name}`);
        return hex;
      })
      .replace(/href="(\/[^"]+)"/g, (_, path: string) => `href="data:image/png;base64,${files.get(path)}"`)
      .replaceAll("ui-sans-serif, system-ui, sans-serif", "Segoe UI, Arial, sans-serif"),
  }));
  const writePdf = async (): Promise<void> => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      const style = "@page{size:A4;margin:0}body{margin:0}svg{display:block;width:210mm;height:297mm;break-after:page}";
      await page.setContent(`<style>${style}</style>${ready.map(({ svg }) => svg).join("")}`);
      await page.pdf({ path: resolve(OUT, pdf), preferCSSPageSize: true, printBackground: true });
    } finally {
      await browser.close();
    }
  };
  await Promise.all([
    writePdf(),
    ...ready.map(({ file, svg }) =>
      sharp(Buffer.from(svg), { density: 300, unlimited: true })
        .resize(1240)
        .flatten({ background: "#fff" })
        .png({ palette: true })
        .toFile(resolve(OUT, `${file}.png`)),
    ),
  ]);
  console.log(`${pdf}: ${sheets.length} stron, ${Math.round(performance.now())} ms`);
}
