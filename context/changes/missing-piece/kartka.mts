// Wspólne rysowanie kartek i arkuszy: pas z postacią, obrazek z siatką, kawałki, zapis do PDF i PNG.
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { cardDrawingById } from "../../../src/lib/drawings/catalog.ts";
import { characterContentLeft, characterContentRight, characterSheetSrc } from "../../../src/lib/sheet/character.ts";
import { layoutSpeechBand, SPEECH_BAND } from "../../../src/lib/sheet/speech.ts";
import { decode, pictureSquare, type Cell, type Grid } from "./miary.mts";

export const INK = "#111";
export const INSET = 10;
export const PAGE = { width: 210, height: 297 };

export const text = (x: number, y: number, size: number, value: string, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${INK}" ${extra}>${value}</text>`;
export const frame = (x: number, y: number, side: number, extra = `stroke="${INK}" stroke-width="0.5"`) =>
  `<rect x="${x}" y="${y}" width="${side}" height="${side}" fill="none" ${extra}/>`;

/** Wycinek kwadratu obrazka: pole siatki albo, bez `cell`, cały kwadrat. */
export function tile(id: string, x: number, y: number, size: number, cell?: Cell, grid: Grid = 3): string {
  const { left, top, side } = pictureSquare(id);
  const t = cell === undefined ? side : side / grid;
  const box = [left + (cell?.col ?? 0) * t, top + (cell?.row ?? 0) * t, t, t].join(" ");
  const image = cardDrawingById(id)?.raster?.image;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${box}"><use href="${image}"/></svg>`;
}

/** Obrazek z białą dziurą o przerywanym brzegu. */
export function holed(id: string, hole: Cell, x: number, y: number, size: number, grid: Grid): string {
  const t = size / grid;
  const [hx, hy] = [x + hole.col * t, y + hole.row * t];
  return [
    tile(id, x, y, size),
    `<rect x="${hx}" y="${hy}" width="${t}" height="${t}" fill="#fff"/>`,
    frame(x, y, size),
    frame(hx, hy, t, `stroke="${INK}" stroke-width="0.5" stroke-dasharray="1.5 1.2"`),
    text(hx + t / 2, hy + t * 0.67, t * 0.48, "?", 'text-anchor="middle"'),
  ].join("");
}

export function speech(value: string, id: string): string {
  const {
    character: c,
    bubble: b,
    tail,
    text: tx,
  } = layoutSpeechBand({
    pageWidth: PAGE.width,
    inset: INSET,
    top: INSET,
    text: value,
    contentLeft: characterContentLeft(id),
    contentRight: characterContentRight(id),
  });
  const s = SPEECH_BAND.bubbleStroke;
  return [
    `<image href="${characterSheetSrc(id)}" x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}"/>`,
    `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="${b.radius}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<path d="M ${tail.baseX} ${tail.baseTopY} L ${tail.tipX} ${tail.tipY} L ${tail.baseX} ${tail.baseBottomY}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<line x1="${tail.baseX + s}" y1="${tail.baseTopY + s}" x2="${tail.baseX + s}" y2="${tail.baseBottomY - s}" stroke="#fff" stroke-width="${s * 2.5}"/>`,
    ...tx.lines.map((l) =>
      text(tx.x, l.y + l.size * SPEECH_BAND.baselineShift, l.size, l.text, 'text-anchor="middle"'),
    ),
  ].join("");
}

export interface Page {
  file: string;
  svg: string;
  /** Rysunki w odcieniach szarości, liczonych jak w miarach. */
  gray?: boolean;
}

async function dataUri(path: string, gray: boolean): Promise<string> {
  const file = resolve("public", path.slice(1));
  const id = /^\/drawings\/(.+)\.png$/.exec(path)?.[1];
  let image = sharp(file);
  if (gray && id !== undefined) {
    const rgba = Uint8Array.from(await decode(id));
    for (let i = 0; i < rgba.length; i += 4)
      rgba.fill(Math.floor((299 * rgba[i] + 587 * rgba[i + 1] + 114 * rgba[i + 2] + 500) / 1000), i, i + 3);
    image = sharp(rgba, { raw: { width: 400, height: 400, channels: 4 } });
  } else if (gray) image = image.grayscale();
  return `data:image/png;base64,${(await image.png().toBuffer()).toString("base64")}`;
}

/** PNG każdej strony (`width` pikseli na szerokość A4) i, z `pdf`, jeden plik do druku 1:1. */
export async function save(pages: readonly Page[], out: string, width: number, pdf?: string) {
  const sheets = await Promise.all(
    pages.map(async ({ svg, gray = false }, number) => {
      const paths = [...new Set([...svg.matchAll(/href="(\/[^"]+)"/g)].map(([, path]) => path))];
      const uris = new Map(await Promise.all(paths.map(async (path) => [path, await dataUri(path, gray)] as const)));
      // Rysunek stoi na stronie w kilku kawałkach, a plik wchodzi raz: `use` wskazuje na obrazek z `defs`.
      const symbol = (path: string) => `s${number}-${paths.indexOf(path)}`;
      const defs = paths
        .filter((path) => svg.includes(`<use href="${path}"`))
        .map((path) => `<image id="${symbol(path)}" href="${uris.get(path) ?? ""}" width="100" height="100"/>`);
      const filled =
        `<defs>${defs.join("")}</defs>` +
        svg
          .replace(/<use href="([^"]+)"/g, (_, path: string) => `<use href="#${symbol(path)}"`)
          .replace(/href="(\/[^"]+)"/g, (_, path: string) => `href="${uris.get(path) ?? ""}"`);
      return `<svg class="page" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" font-family="Segoe UI, Arial, sans-serif">${filled}</svg>`;
    }),
  );
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 794, height: 1123 },
    deviceScaleFactor: width / 794,
  });
  await page.setContent(
    `<style>@page{size:A4;margin:0}*{margin:0}.page{display:block;width:210mm;height:297mm;break-after:page}.page:last-child{break-after:auto}</style>${sheets.join("")}`,
  );
  if (pdf !== undefined) await page.pdf({ path: resolve(out, pdf), preferCSSPageSize: true, printBackground: true });
  const nodes = page.locator("svg.page");
  const written: Promise<unknown>[] = [];
  for (const [i, { file }] of pages.entries()) {
    const png = await nodes.nth(i).screenshot();
    written.push(
      sharp(png)
        .png({ palette: true, quality: 90, effort: 4 })
        .toFile(resolve(out, `${file}.png`)),
    );
  }
  await Promise.all(written);
  await browser.close();
}
