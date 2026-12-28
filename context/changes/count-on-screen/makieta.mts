// Makieta historyczna: rysuje kartę „Policz” z prostymi ikonami, sprzed zmiany count-shadow-pictures. Uruchomi się
// na kodzie z commitu d21f53ee; nie jest sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Makieta „Policz” na ekranie (S-80): wkłada karty z prawdziwego generatora do makieta-szablon.html, zapisuje makieta.html,
// a potem mierzy ją i robi zrzuty w zrzuty/. Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/count-on-screen/makieta.mts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { iconSize } from "../../../src/lib/count/card.ts";
import { generateCountCard } from "../../../src/lib/count/generate.ts";
import { COUNT_LEVELS } from "../../../src/lib/count/levels.ts";
import { seeded } from "../../../src/lib/count/test-random.ts";
import { iconBounds } from "../../../src/lib/odd-one-out/icon-bounds.ts";
import { iconById, type IconFigure } from "../../../src/lib/odd-one-out/icons.ts";

const OUT = dirname(fileURLToPath(import.meta.url));
const CARDS_PER_LEVEL = 5;

function figureSvg(f: IconFigure): string {
  const fill = f.tone === "ink" ? "var(--foreground)" : "var(--card)";
  const turn = (cx: number, cy: number, angle?: number) =>
    angle === undefined ? "" : ` transform="rotate(${angle} ${cx} ${cy})"`;
  switch (f.kind) {
    case "circle":
      return `<circle cx="${f.cx}" cy="${f.cy}" r="${f.r}" fill="${fill}"/>`;
    case "ellipse":
      return `<ellipse cx="${f.cx}" cy="${f.cy}" rx="${f.rx}" ry="${f.ry}" fill="${fill}"${turn(f.cx, f.cy, f.rotate)}/>`;
    case "rect":
      return `<rect x="${f.x}" y="${f.y}" width="${f.width}" height="${f.height}" rx="${f.rx ?? 0}" fill="${fill}"${turn(f.x + f.width / 2, f.y + f.height / 2, f.rotate)}/>`;
    case "polygon":
      return `<polygon points="${f.points.map((p) => p.join(",")).join(" ")}" fill="${fill}"/>`;
    case "line":
      return `<line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" stroke="${fill}" stroke-width="${f.strokeWidth}" stroke-linecap="round"/>`;
    case "path":
      return f.strokeWidth === undefined
        ? `<path d="${f.d}" fill="${fill}"/>`
        : `<path d="${f.d}" fill="none" stroke="${fill}" stroke-width="${f.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
}

const icons: Record<string, { width: number; height: number; svg: string }> = {};
const data: Record<string, unknown> = { icons };
COUNT_LEVELS.forEach((level, index) => {
  const cards = Array.from({ length: CARDS_PER_LEVEL }, (_, seed) => {
    const card = generateCountCard(seeded(100 * index + seed + 1), level);
    if (card === null) throw new Error(`Brak karty: ${level.id}`);
    for (const { iconId } of card.groups) {
      const icon = iconById(iconId);
      if (icon === undefined) throw new Error(`Nie ma ikony ${iconId}`);
      const b = iconBounds(icon);
      const figures = icon.figures.map(figureSvg).join("");
      icons[iconId] = {
        width: b.x1 - b.x0,
        height: b.y1 - b.y0,
        svg: `<g transform="translate(${-b.x0} ${-b.y0})">${figures}</g>`,
      };
    }
    return {
      groups: card.groups.map(({ iconId, count, choices }) => ({ icon: iconId, count, choices })),
      pictures: card.groups.flatMap((group, at) =>
        group.spots.map((spot) => ({
          icon: group.iconId,
          group: at,
          ...spot,
          ...iconSize(group.iconId, level.iconMm),
        })),
      ),
    };
  });
  data[index + 1] = { mixed: level.mixed, iconMm: level.iconMm, gap: level.gapMm, ...level.field, cards };
});

const template = readFileSync(resolve(OUT, "makieta-szablon.html"), "utf8");
if (!template.includes("/*DATA*/null")) throw new Error("Szablon nie ma miejsca na dane");
const page = resolve(OUT, "makieta.html");
writeFileSync(
  page,
  template.replace("/*DATA*/null", () => JSON.stringify(data)),
);

const SCREENS = [
  { name: "telefon-360x640", width: 360, height: 640 },
  { name: "telefon-390x780", width: 390, height: 780 },
  { name: "telefon-poziomo-740x360", width: 740, height: 360 },
  { name: "tablet-768x1024", width: 768, height: 1024 },
  { name: "komputer-1280x720", width: 1280, height: 720 },
];
const VARIANTS = [
  [1, "kropki"],
  [1, "zakresl"],
  [2, "kropki"],
  [2, "zakresl"],
  [2, "wpisz"],
  [3, "wpisz"],
  [4, "wpisz"],
] as const;

mkdirSync(resolve(OUT, "zrzuty"), { recursive: true });
const browser = await chromium.launch();
const url = (level: number, mode: string, state: string) =>
  `${pathToFileURL(page).href}?level=${level}&mode=${mode}&state=${state}`;

/** Bok obrazka i pola stuknięcia (najmniejszy na karcie) oraz to, co wystaje poza ekran albo na siebie nachodzi. */
async function measure(screen: (typeof SCREENS)[number]): Promise<string[]> {
  const context = await browser.newContext({ viewport: screen });
  const tab = await context.newPage();
  const lines: string[] = [];
  for (const [level, mode] of VARIANTS) {
    await tab.goto(url(level, mode, "mid"));
    const found = await tab.evaluate(() => {
      const rect = (e: Element) => e.getBoundingClientRect();
      const pics = [...document.querySelectorAll(".pic")];
      const longer = (e: Element) => Math.max(rect(e).width, rect(e).height);
      const shorter = (e: Element) => Math.min(rect(e).width, rect(e).height);
      const parts = [...document.querySelectorAll(".corner button,.tile,.field svg,.body,.turn,.keypad,.round")];
      const out = parts.filter((e) => {
        const r = rect(e);
        return r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5;
      });
      const overlaps = parts.flatMap((a, i) =>
        parts.slice(i + 1).flatMap((b) => {
          const [p, q] = [rect(a), rect(b)];
          const w = Math.min(p.right, q.right) - Math.max(p.left, q.left);
          const h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
          return w > 0.5 && h > 0.5 ? [`${a.className}×${b.className}`] : [];
        }),
      );
      const buttons = [...document.querySelectorAll(".choice,.key,.tile")].map(shorter);
      return {
        icon: Math.round(Math.max(...pics.map((p) => longer(p.querySelector(".ink") as Element)))),
        hit: Math.round(Math.min(...pics.map((p) => shorter(p.querySelector(".hit") as Element)))),
        button: Math.round(Math.min(...buttons)),
        out: out.map((e) => String(e.className)),
        overlaps,
      };
    });
    const bad = [
      found.out.length > 0 ? `POZA EKRANEM ${found.out.join(", ")}` : "",
      found.overlaps.length > 0 ? `NACHODZI ${found.overlaps.join(", ")}` : "",
    ].filter(Boolean);
    lines.push(
      `${screen.name} P${level} ${mode}: obrazek ${found.icon} px, stuknięcie ${found.hit} px, przycisk ${found.button} px${bad.length > 0 ? ` | ${bad.join(" | ")}` : ""}`,
    );
    await tab.screenshot({ path: resolve(OUT, "zrzuty", `${screen.name}-p${level}-${mode}.png`) });
  }
  await context.close();
  return lines;
}

const report = (await Promise.all(SCREENS.map(measure))).flat();
console.log(report.join("\n"));
await browser.close();
