// Arkusz katalogu karty „Cienie” (S-47, faza 1) do akceptacji: każda rodzina w rzędzie, przy każdym obrazku jego
// cień i nazwa, a na osobnym arkuszu najbliższe pary cieni (najmniejsza różnica), żeby ocenić próg.
// Bierze prawdziwy katalog (src/lib/shadows/) i barwy z src/styles/global.css (--picture-*); nie jest kodem produktu.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/shadows-card/catalog.mts
// Pisze catalog-warianty.svg, catalog-rozne.svg, catalog-pary.svg i catalog.html (PNG robi się z nich osobno).
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SHADOW_FAMILIES, SHADOW_PICTURES } from "../../../src/lib/shadows/families.ts";
import type { ShadowPicture } from "../../../src/lib/shadows/picture-format.ts";
import { pictureAt } from "./render.mts";
import { MIN_SHADOW_DIFFERENCE, shadowDifference, shadowMask } from "../../../src/lib/shadows/raster.ts";

const OUT = dirname(fileURLToPath(import.meta.url));
const FONT = 'font-family="Arial, Helvetica, sans-serif"';
const CELL_W = 170;
const PIC = 72;

function familiesSheet(level: "trudny" | "sredni", title: string): string {
  const families = SHADOW_FAMILIES.filter((family) => family.level === level);
  const rowH = PIC + 50;
  const width = 30 + 8 * CELL_W;
  const height = 60 + families.length * rowH;
  const parts: string[] = [`<text x="20" y="34" ${FONT} font-size="22" font-weight="bold">${title}</text>`];
  families.forEach((family, r) => {
    const top = 60 + r * rowH;
    parts.push(`<text x="20" y="${top + 14}" ${FONT} font-size="15" font-weight="bold" fill="#555">${family.label}</text>`);
    family.pictures.forEach((picture, c) => {
      const x = 20 + c * CELL_W;
      parts.push(pictureAt(picture, x, top + 20, PIC, false), pictureAt(picture, x + PIC + 6, top + 20, PIC, true));
      parts.push(`<text x="${x + PIC + 3}" y="${top + PIC + 36}" ${FONT} font-size="12" text-anchor="middle">${picture.label}</text>`);
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#fff"/>${parts.join("")}</svg>`;
}

function pairsSheet(): { svg: string; lines: string[] } {
  const masks = SHADOW_PICTURES.map((picture) => shadowMask(picture));
  const pairs: { d: number; a: ShadowPicture; b: ShadowPicture }[] = [];
  for (let i = 0; i < masks.length; i++) {
    for (let j = i + 1; j < masks.length; j++) {
      pairs.push({ d: shadowDifference(masks[i], masks[j]), a: SHADOW_PICTURES[i], b: SHADOW_PICTURES[j] });
    }
  }
  pairs.sort((p, q) => p.d - q.d);
  const top = pairs.slice(0, 12);
  const colW = 260;
  const rowH = PIC + 40;
  const width = 30 + 4 * colW;
  const height = 70 + 3 * rowH;
  const parts: string[] = [
    `<text x="20" y="34" ${FONT} font-size="20" font-weight="bold">Najbliższe pary cieni (próg ${Math.round(MIN_SHADOW_DIFFERENCE * 100)}%)</text>`,
  ];
  top.forEach((pair, k) => {
    const x = 20 + (k % 4) * colW;
    const y = 60 + Math.floor(k / 4) * rowH;
    parts.push(pictureAt(pair.a, x, y, PIC, true), pictureAt(pair.b, x + PIC + 10, y, PIC, true));
    parts.push(
      `<text x="${x}" y="${y + PIC + 18}" ${FONT} font-size="12">${pair.a.label} / ${pair.b.label}: ${(pair.d * 100).toFixed(1)}%</text>`,
    );
  });
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#fff"/>${parts.join("")}</svg>`,
    lines: top.map((pair) => `${pair.a.label} / ${pair.b.label}: ${(pair.d * 100).toFixed(1)}%`),
  };
}

writeFileSync(resolve(OUT, "catalog-warianty.svg"), familiesSheet("trudny", "Rodziny wariantów jednej rzeczy (trudny)"));
writeFileSync(resolve(OUT, "catalog-rozne.svg"), familiesSheet("sredni", "Rodziny różnych rzeczy o podobnym kształcie (średni)"));
const pairs = pairsSheet();
writeFileSync(resolve(OUT, "catalog-pary.svg"), pairs.svg);
writeFileSync(
  resolve(OUT, "catalog.html"),
  `<!doctype html><meta charset="utf-8"><title>S-47 katalog cieni</title>
<style>body{font:14px Arial;margin:16px;background:#eee}img{max-width:100%;background:#fff;box-shadow:0 1px 4px #0003;margin:8px 0;display:block}</style>
<p>${SHADOW_PICTURES.length} obrazków w ${SHADOW_FAMILIES.length} rodzinach. Przy każdym obrazku jego cień.</p>
<img src="catalog-warianty.svg"><img src="catalog-rozne.svg"><img src="catalog-pary.svg">`,
);
console.log(`wrote 3 SVG + catalog.html; closest pairs:\n${pairs.lines.slice(0, 5).join("\n")}`);
