// Makieta GitHub 555 (punkt C): kandydaci do puli wzorów Poziomu 1 karty „Szlaczki”.
// Rysuje po dwa wiersze kropek na parametrach Poziomu 1 (krok 40–52 mm, wysokość/krok 0,2–0,42, maxHeight 20 mm) dla:
// obecnych 5 wzorów (odniesienie), gotowych wzorów spoza puli i nowych, narysowanych z gładkich łuków i skosów
// (bez kątów prostych, pętli i spiral). Używa tych samych modułów co produkt (`composeRow`, `rowGeometry`) i liczy
// reguły kropek jak test w `src/lib/pattern-lines/generate.test.ts`: skrzyżowania ścieżki i odstępy kropek, 400 losowań.
// Podpisy są tylko do rozmowy; karta ich nie ma. Makieta nie jest kodem produktu: nowe jednostki są tu opisane tak,
// żeby faza 2 mogła je przenieść do `patterns.ts` bez zmian (x 0..1, y 0..1, początek i koniec na y = 0).
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/gh555-szlaczki-poziom1/mockup.mts
// Zapisuje preview-poziom1.png i mockup-measure.txt obok skryptu.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { composeRow } from "../../../src/lib/pattern-lines/generate.ts";
import { patternLinesLevelById } from "../../../src/lib/pattern-lines/levels.ts";
import { PATTERNS, type PatternDef, type PatternId, type Pt } from "../../../src/lib/pattern-lines/patterns.ts";
import { dotProblems, dotSpecFor, rowGeometry, rowLength, selfCrossings } from "../../../src/lib/pattern-lines/paths.ts";

const OUT = dirname(fileURLToPath(import.meta.url));
const level = patternLinesLevelById("poziom1");
const spec = dotSpecFor("poziom1");
if (spec === null) throw new Error("poziom1 has no dot spec");

// ---- Nowe wzory (jednostki w układzie patterns.ts: x 0..1, y 0 (dół)..1 (góra), początek i koniec na y = 0) ----

const sample = (f: (t: number) => Pt, n: number): Pt[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const c = (x: number, y: number): Pt => ({ x, y, corner: true });
function withCornerEnds(points: Pt[]): Pt[] {
  points[0].corner = true;
  points[points.length - 1].corner = true;
  return points;
}

// Płetwa: prosty skos w górę, potem gładki łuk w dół (szczyt jest rogiem, dół wraca poziomo).
function fin(): Pt[] {
  const peak = 0.4;
  const down = sample((t) => ({ x: peak + t * (1 - peak), y: (1 + Math.cos(t * Math.PI)) / 2 }), 28);
  return withCornerEnds([c(0, 0), ...down.map((p, i) => (i === 0 ? { ...p, corner: true } : p))]);
}

// Pochylona górka: łuk ze szczytem przesuniętym w lewo, jakby wiatr go pchnął.
function lean(): Pt[] {
  return withCornerEnds(sample((t) => ({ x: t, y: Math.sin(Math.PI * Math.pow(t, 0.6)) }), 40));
}

// Dzwonek: gładki, wąski czubek na szerokiej, łagodnej podstawie (sin do potęgi 2: stopy płaskie, brak ostrych rogów).
function bell(): Pt[] {
  return withCornerEnds(sample((t) => ({ x: t, y: Math.pow(Math.sin(Math.PI * t), 2) }), 40));
}

// Skośne ząbki: zygzak z łagodnym skosem w górę i stromym w dół (bez pionu, więc bez kąta prostego).
function skewZig(): Pt[] {
  return [c(0, 0), c(0.68, 1), c(1, 0)];
}

const NEW_PATTERNS: readonly PatternDef[] = [
  { id: "fin" as PatternId, name: "płetwy", unit: fin, sharp: 0.9 },
  { id: "lean" as PatternId, name: "pochylone górki", unit: lean },
  { id: "bell" as PatternId, name: "dzwonki", unit: bell },
  { id: "skewZig" as PatternId, name: "skośne ząbki", unit: skewZig, sharp: 0.85 },
];

// Rejestracja w czasie działania skryptu (tylko tu): `patternById` w produkcie szuka w tablicy `PATTERNS`.
(PATTERNS as PatternDef[]).push(...NEW_PATTERNS);

const REFERENCE: PatternId[] = ["line", "wave", "zigzag", "arcs", "cups"];
const READY: PatternId[] = ["arcFlat", "waveFlat", "zigFlat", "trapez", "saw", "pointed"];
const NEWONES: PatternId[] = NEW_PATTERNS.map((p) => p.id);

function nameOf(id: PatternId): string {
  return (PATTERNS as PatternDef[]).find((p) => p.id === id)?.name ?? id;
}

// ---- Reguły: 400 losowań na kandydata, jak test w generate.test.ts ----

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Measure {
  id: PatternId;
  draws: number;
  crossings: number;
  dotProblemDraws: number;
  outOfRow: number;
}

function measure(id: PatternId): Measure {
  const random = mulberry32(id.length * 31 + level.rows);
  const length = rowLength();
  const m: Measure = { id, draws: 400, crossings: 0, dotProblemDraws: 0, outOfRow: 0 };
  for (let seed = 0; seed < 400; seed += 1) {
    const row = composeRow(id, level, random);
    const { path, dots } = rowGeometry(row, level, true);
    if (path.some((p) => p.x < -1e-9 || p.x > length + 1e-9 || Math.abs(p.y) > level.maxHeight / 2 + 1e-9)) {
      m.outOfRow += 1;
    }
    const crossing = selfCrossings(path);
    if (crossing !== 0) m.crossings += 1;
    if (dotProblems(dots, spec!.radius, spec!.spacing, crossing === 0).length > 0) m.dotProblemDraws += 1;
  }
  return m;
}

const ALL: PatternId[] = [...REFERENCE, ...READY, ...NEWONES];
const measures = ALL.map(measure);
const pad = (s: string | number, n: number) => String(s).padEnd(n);
const table = [
  `${pad("kandydat", 10)}${pad("nazwa", 24)}${pad("losowań", 9)}${pad("skrzyżowania", 14)}${pad("problemy kropek", 17)}poza wierszem`,
  ...measures.map(
    (m) =>
      `${pad(m.id, 10)}${pad(nameOf(m.id), 24)}${pad(m.draws, 9)}${pad(m.crossings, 14)}${pad(m.dotProblemDraws, 17)}${m.outOfRow}`,
  ),
].join("\n");
console.log(table);
writeFileSync(join(OUT, "mockup-measure.txt"), `${table}\n`);
const failing = measures.filter((m) => m.crossings > 0 || m.dotProblemDraws > 0);
if (failing.length > 0) {
  console.error(`FAIL: ${failing.map((m) => m.id).join(", ")}`);
}

// ---- Podgląd PNG ----

const PX = 2.6; // px na mm
const ROW_W = rowLength();
const ROW_H = level.maxHeight + 8; // mm na wiersz (wzór + obwódka startu)
const GROUP: { title: string; ids: PatternId[]; tag: string }[] = [
  { title: "Obecne w puli Poziomu 1 (odniesienie)", ids: REFERENCE, tag: "ref" },
  { title: "Gotowe wzory spoza puli Poziomu 1", ids: READY, tag: "gotowe" },
  { title: "Nowe, narysowane z łuków i skosów", ids: NEWONES, tag: "nowe" },
];

function rowSvg(id: PatternId, random: () => number): string {
  const row = composeRow(id, level, random);
  const g = rowGeometry(row, level, true);
  const w = ROW_W * PX;
  const h = ROW_H * PX;
  const cy = h / 2;
  const d = g.path.map((p, i) => `${i === 0 ? "M" : "L"}${(p.x * PX).toFixed(1)} ${(cy + p.y * PX).toFixed(1)}`).join(" ");
  const dots = g.dots
    .map((p) => `<circle cx="${(p.x * PX).toFixed(1)}" cy="${(cy + p.y * PX).toFixed(1)}" r="${(g.dotRadius * PX).toFixed(2)}" fill="#111"/>`)
    .join("");
  const ring =
    g.startRing === null
      ? ""
      : `<circle cx="${(g.startRing.x * PX).toFixed(1)}" cy="${(cy + g.startRing.y * PX).toFixed(1)}" r="${(g.startRing.radius * PX).toFixed(2)}" fill="none" stroke="#111" stroke-width="1"/>`;
  return `<svg width="${w.toFixed(0)}" height="${h.toFixed(0)}" viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}"><path d="${d}" fill="none" stroke="#ddd" stroke-width="${(0.8 * PX).toFixed(1)}"/>${dots}${ring}</svg>`;
}

function candidateHtml(id: PatternId, tag: string): string {
  const random = mulberry32(1000 + id.charCodeAt(0) * 7 + id.length);
  return `<div class="cand ${tag}"><div class="label"><b>${id}</b> · ${nameOf(id)}</div>${rowSvg(id, random)}${rowSvg(id, random)}</div>`;
}

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;padding:14px;background:#fff;font-family:Arial,Helvetica,sans-serif;width:${Math.round(ROW_W * PX * 2 + 60)}px}
h2{font-size:15px;margin:14px 0 6px;color:#333;border-bottom:1px solid #999}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 24px}
.cand{padding:2px 0}
.label{font-size:13px;color:#444;margin-bottom:0}
.nowe .label{color:#06c}
</style></head><body>
${GROUP.map((g) => `<h2>${g.title}</h2><div class="grid">${g.ids.map((id) => candidateHtml(id, g.tag)).join("")}</div>`).join("")}
</body></html>`;

const browser = await chromium.launch();
try {
  const tab = await browser.newPage({ viewport: { width: Math.round(ROW_W * PX * 2 + 60), height: 800 } });
  await tab.setContent(html);
  await tab.screenshot({ path: join(OUT, "preview-poziom1.png"), fullPage: true });
} finally {
  await browser.close();
}
console.log(`Zapisano ${join(OUT, "preview-poziom1.png")}`);
if (failing.length > 0) process.exit(1);
