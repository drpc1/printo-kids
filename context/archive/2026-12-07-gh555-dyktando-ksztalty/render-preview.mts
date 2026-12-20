// Renders previews of the candidate dictation shapes (shapes-colored.json) for approval: preview-jedzenie.png and
// preview-ksztalty.png. Every shape shows each drawn level twice: a black silhouette (as the dictation prints it, holes
// filled) and the colored drawing (as "Skopiuj obrazek" shows it).
// Usage (from the repo root): node --experimental-strip-types context/changes/gh555-dyktando-ksztalty/render-preview.mts
// Writes the PNGs next to this file through Playwright chromium. Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";
import { chromium } from "@playwright/test";

const FILL: Record<string, string> = {
  r: "#d33",
  g: "#3a3",
  y: "#eb3",
  b: "#36c",
  o: "#e83",
  s: "#999",
  k: "#222",
  n: "#843",
};
const UNIT = { lat5: 22, lat6: 17, lat7: 12 } as const;
const LEVEL_NAME = { lat5: "łatwy (8 kolumn)", lat6: "średni (12 kolumn)", lat7: "trudny (18 kolumn)" } as const;
const CATEGORY_LABEL: Record<string, string> = { jedzenie: "Jedzenie", ksztalty: "Kształty" };
type Level = keyof typeof UNIT;

interface Drawn {
  name: string;
  categories: string[];
  levels: Partial<Record<Level, { rows: string[] }>>;
}
const dir = import.meta.dirname;
const shapes = JSON.parse(fs.readFileSync(nodePath.join(dir, "shapes-colored.json"), "utf8")) as Record<string, Drawn>;

/** Empty cells the silhouette closes in; the dictation fills them. */
function closed(rows: readonly string[]): Set<string> {
  const height = rows.length;
  const width = rows[0].length;
  const reached = new Set<string>(["-1,-1"]);
  const queue: [number, number][] = [[-1, -1]];
  for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
    for (const [c, r] of [
      [next[0] + 1, next[1]],
      [next[0] - 1, next[1]],
      [next[0], next[1] + 1],
      [next[0], next[1] - 1],
    ]) {
      const open = c >= -1 && c <= width && r >= -1 && r <= height && (rows[r]?.[c] ?? ".") === ".";
      if (open && !reached.has(`${c},${r}`)) {
        reached.add(`${c},${r}`);
        queue.push([c, r]);
      }
    }
  }
  const holes = new Set<string>();
  rows.forEach((row, r) => {
    [...row].forEach((letter, c) => {
      if (letter === "." && !reached.has(`${c},${r}`)) holes.add(`${c},${r}`);
    });
  });
  return holes;
}

function svg(rows: readonly string[], unit: number, mode: "color" | "black"): string {
  const holes = closed(rows);
  const rects: string[] = [];
  rows.forEach((row, r) => {
    [...row].forEach((letter, c) => {
      let fill = "#fff";
      if (letter !== ".") fill = mode === "black" ? "#222" : FILL[letter];
      else if (mode === "black" && holes.has(`${c},${r}`)) fill = "#222";
      rects.push(
        `<rect x="${c * unit}" y="${r * unit}" width="${unit}" height="${unit}" fill="${fill}" stroke="#ddd" stroke-width="0.5"/>`,
      );
    });
  });
  return `<svg width="${rows[0].length * unit}" height="${rows.length * unit}" style="background:#fff;border:1px solid #888">${rects.join("")}</svg>`;
}

function page(category: string): string {
  let body = "";
  for (const [id, shape] of Object.entries(shapes)) {
    if (!shape.categories.includes(category)) continue;
    const levels = (Object.keys(UNIT) as Level[]).filter((level) => shape.levels[level] !== undefined);
    body += `<div style="margin:14px 0;padding:10px;background:#fff;border:1px solid #bbb"><div style="font-size:20px"><b>${shape.name}</b> <small>(${id})</small> — poziomy: ${levels.map((level) => LEVEL_NAME[level]).join(", ")}</div><div style="display:flex;gap:36px;align-items:flex-end;margin-top:8px">`;
    for (const level of levels) {
      const rows = shape.levels[level]!.rows;
      body += `<div style="text-align:center"><div style="display:flex;gap:10px;align-items:flex-end">${svg(rows, UNIT[level], "black")}${svg(rows, UNIT[level], "color")}</div><small>${LEVEL_NAME[level]}, ${rows[0].length}×${rows.length}: sylwetka i kolory</small></div>`;
    }
    body += "</div></div>";
  }
  return `<!doctype html><meta charset=utf-8><body style="font-family:Segoe UI,sans-serif;margin:16px;background:#f2f2f2;width:max-content"><h1 style="font-size:24px">GH 555 — nowe kształty dyktanda: ${CATEGORY_LABEL[category]}</h1>${body}</body>`;
}

const browser = await chromium.launch();
try {
  const tab = await browser.newPage({ viewport: { width: 1500, height: 800 } });
  for (const category of ["jedzenie", "ksztalty"]) {
    await tab.setContent(page(category));
    const file = nodePath.join(dir, `preview-${category}.png`);
    await tab.screenshot({ path: file, fullPage: true });
    console.log(`written ${file}`);
  }
} finally {
  await browser.close();
}
