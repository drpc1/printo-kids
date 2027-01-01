// Ile dziur, rysunków i rodzin zostaje każdemu poziomowi po pominięciach, z regułami 3 oraz 5–7 z plan.md. Uruchom z
// katalogu repo; z argumentem zapisuje też listę dziur do pliku JSON:
//   node --experimental-strip-types context/changes/missing-piece/poziomy.mts [dziury.json]
import { writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { PARTS } from "./czesci.mts";
import {
  areDistinct,
  cellsOf,
  FAMILIES,
  familyOf,
  ownWrong,
  pixelsOf,
  sameCell,
  triples,
  type Cell,
} from "./miary.mts";
import { PROPOSED_SKIPS } from "./propozycje.mts";

export interface Hole {
  pictureId: string;
  hole: Cell;
  /** Błędne kawałki, które wchodzą do co najmniej jednej trójki. */
  wrong: Cell[];
  cards: number;
}

type Found = Record<3 | 4, Hole[]>;

/** Dziury jednego rysunku; każda para kawałków jest porównana raz, a trójki czytają gotowy wynik. */
async function holesOf(id: string): Promise<Found> {
  const picture = await pixelsOf(id);
  const found: Found = { 3: [], 4: [] };
  for (const grid of [3, 4] as const) {
    const index = (c: Cell) => c.row * grid + c.col;
    const known = new Map<number, boolean>();
    const distinct = (a: Cell, b: Cell) => {
      const key = Math.min(index(a), index(b)) * 16 + Math.max(index(a), index(b));
      let result = known.get(key);
      if (result === undefined) known.set(key, (result = areDistinct(picture, a, picture, b, grid)));
      return result;
    };
    for (const hole of cellsOf(grid)) {
      const cards = triples(ownWrong(picture, hole, grid), distinct);
      if (cards.length === 0) continue;
      found[grid].push({ pictureId: id, hole, wrong: [...new Set(cards.flat())], cards: cards.length });
    }
  }
  return found;
}

const ids = FAMILIES.flatMap((family) => family.pictures.map((picture) => picture.id));

if (!isMainThread) {
  const { start, step } = workerData as { start: number; step: number };
  const part: [number, Found][] = [];
  for (let i = start; i < ids.length; i += step) part.push([i, await holesOf(ids[i])]);
  parentPort?.postMessage(part);
  process.exit(0);
}

const step = Math.max(1, Math.min(6, availableParallelism() - 2));
const parts = await Promise.all(
  Array.from(
    { length: step },
    (_, start) =>
      new Promise<[number, Found][]>((done, fail) => {
        new Worker(new URL(import.meta.url), { workerData: { start, step } }).once("message", done).once("error", fail);
      }),
  ),
);
const all = parts.flat().sort(([a], [b]) => a - b);
const found: Found = { 3: all.flatMap(([, f]) => f[3]), 4: all.flatMap(([, f]) => f[4]) };

console.log(`Katalog karty: ${ids.length} rysunków, ${FAMILIES.length} rodzin`);
const report = (name: string, holes: readonly Hole[]) => {
  const pictures = new Set(holes.map((h) => h.pictureId));
  const perFamily = new Map<string, number>();
  for (const id of pictures) perFamily.set(familyOf(id), (perFamily.get(familyOf(id)) ?? 0) + 1);
  const single = [...perFamily.values()].filter((n) => n === 1).length;
  console.log(
    `${name}: ${holes.length} dziur, ${pictures.size} rysunków, ${perFamily.size} rodzin (w tym ${single} z jednym rysunkiem), ` +
      `${holes.filter((h) => h.cards === 1).length} dziur tylko z jedną trójką`,
  );
};
const isPart = (h: Hole) => PARTS.some((p) => p.pictureId === h.pictureId && sameCell(p, h.hole));
report("łatwy (3×3, lista części)", found[3].filter(isPart));
report("średni (3×3)", found[3]);
report("trudny (4×4)", found[4]);
const kept = (h: Hole) => !PROPOSED_SKIPS.has(h.pictureId);
console.log(`Po ${PROPOSED_SKIPS.size} proponowanych pominięciach (propozycje.mts):`);
report(
  "łatwy",
  found[3].filter((h) => isPart(h) && kept(h)),
);
report("średni", found[3].filter(kept));
report("trudny", found[4].filter(kept));
const needed = new Set([...found[3], ...found[4]].map((h) => h.pictureId));
console.log(`Średni i trudny razem: ${needed.size} rysunków`);
console.log(
  `Bez żadnej dziury 4×4: ${[...new Set(found[3].map((h) => h.pictureId))].filter((id) => !found[4].some((h) => h.pictureId === id)).join(", ")}`,
);
const lost = PARTS.filter((p) => !found[3].some((h) => h.pictureId === p.pictureId && sameCell(p, h.hole)));
if (lost.length > 0) {
  console.error(`Części bez trójki: ${lost.map((p) => p.pictureId).join(", ")}`);
  process.exit(1);
}
if (process.argv[2] !== undefined) writeFileSync(process.argv[2], JSON.stringify(found));
