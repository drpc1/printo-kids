// Makieta GitHub 498: rzędy reguły „kategoria” z rysunkami katalogu „Cienie” (do akceptacji autorki; nie jest kodem produktu).
// Uruchom z katalogu repo: node --experimental-strip-types context/changes/gh498-odd-one-out-shadows/mockup.mts
// Pisze mockup.html z obrazkami wskazanymi względnie (../../../public/shadows/...), więc otwiera się też bez serwera.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SHADOW_FAMILIES } from "../../../src/lib/shadows/families.ts";
import type { ShadowPicture } from "../../../src/lib/shadows/picture-format.ts";
import { pictureAt } from "../../archive/2026-11-20-shadows-card/render.mts";

const OUT = dirname(fileURLToPath(import.meta.url));

// Propozycja kategorii (rodziny katalogu „Cienie” → kategoria). Do zatwierdzenia przez autorkę.
const CATEGORIES: Record<string, string[]> = {
  Zwierzęta: ["zwierzeta", "psy", "koty", "zwierzatka", "dinozaury"],
  "Ptaki i owady": ["ptaki", "motyle", "chrzaszcze"],
  Morze: ["ryby-tropikalne", "morskie-kawaii", "plaszczki", "morskie-wydluzone"],
  Pojazdy: ["auta", "autka", "pojazdy-specjalne", "lokomotywy", "lodki"],
  Ubrania: ["ubrania", "korony"],
  Jedzenie: ["owoce", "warzywa"],
  Rośliny: ["kwiaty", "drzewa", "kaktusy"],
  "Domy i budowle": ["domki", "wieze"],
  Naczynia: ["kubki", "czajniki", "konewki"],
};

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = seeded(7);
const shuffle = <T,>(a: T[]): T[] =>
  a
    .map((v) => [rnd(), v] as const)
    .sort((x, y) => x[0] - y[0])
    .map((x) => x[1]);

const pool = (cat: string): ShadowPicture[] =>
  CATEGORIES[cat].flatMap((id) => SHADOW_FAMILIES.find((f) => f.id === id)!.pictures);

function picHtml(p: ShadowPicture, mode: "color" | "shadow" | "gray", size: number): string {
  const filter = mode === "gray" ? "filter:grayscale(1);" : "";
  if (p.raster) {
    const file = resolve(OUT, "../../../public" + (mode === "shadow" ? p.raster.shadow : p.raster.image));
    const src = "data:image/png;base64," + readFileSync(file).toString("base64");
    return `<img src="${src}" width="${size}" height="${size}" style="${filter}">`;
  }
  const g = pictureAt(p, 0, 0, size, mode === "shadow");
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="${filter}">${g}</svg>`;
}

function sheet(title: string, mode: "color" | "shadow" | "gray", n: number, rows: number): string {
  const cats = Object.keys(CATEGORIES);
  const out: string[] = [`<section><h2>${title}</h2><div class="a4">`, `<p class="cmd">Który nie pasuje? Zakreśl go.</p>`];
  const order = shuffle(cats);
  for (let r = 0; r < rows; r += 1) {
    const major = order[r % order.length];
    const minor = shuffle(cats.filter((c) => c !== major))[0];
    const many = shuffle(pool(major)).slice(0, n - 1);
    const one = shuffle(pool(minor))[0];
    const odd = Math.floor(rnd() * n);
    const items = [...many];
    items.splice(odd, 0, one);
    out.push(
      `<div class="row">${items.map((p, i) => `<div class="cell${i === odd ? " odd" : ""}">${picHtml(p, mode, 540 / n - 8)}</div>`).join("")}<span class="cap">${major} / ${minor}</span></div>`,
    );
  }
  out.push("</div></section>");
  return out.join("");
}

const html = `<!doctype html><meta charset="utf-8"><title>GitHub 498 makieta</title>
<style>body{font:14px Arial;margin:16px;background:#eee}section{display:inline-block;margin:8px;vertical-align:top}
.a4{width:560px;background:#fff;box-shadow:0 1px 4px #0003;padding:20px 18px}.row{display:flex;align-items:center;gap:0;border-bottom:1px solid #ddd;padding:6px 0;position:relative}
.cell.odd{outline:2px dashed #e33;outline-offset:-4px}.cap{position:absolute;right:0;top:0;font-size:10px;color:#888}.cmd{font-weight:bold}h2{font-size:15px;max-width:560px}</style>
${sheet("A. Trudny, 6 obrazków, kolorowe rysunki (czerwona przerywana = odpowiedź, tylko w makiecie)", "color", 6, 6)}
${sheet("B. To samo w skali szarości (jak na czarno-białej drukarce)", "gray", 6, 6)}
${sheet("C. Czarne cienie zamiast rysunków (maska z katalogu)", "shadow", 6, 6)}
${sheet("D. Średni, 5 obrazków, kolorowe", "color", 5, 5)}`;
writeFileSync(resolve(OUT, "mockup.html"), html);
console.log("ok");
