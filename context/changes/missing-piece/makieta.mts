// Makieta karty „Brakujący element”: kartki 1:1, z których użytkowniczka wybiera liczbę zagadek, wielkość obrazka i to, co
// utrudnia wyższe poziomy. Nie jest kodem produktu. Pisze makieta.pdf i makieta-*.png. Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/missing-piece/makieta.mts
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { seeded } from "../../../src/lib/count/test-random.ts";
import { PARTS, VERSION_FAMILIES } from "./czesci.mts";
import { frame, holed, INSET, PAGE, save, speech, text, tile, type Page } from "./kartka.mts";
import {
  areDistinct,
  diff,
  familyOf,
  ink,
  isAllowedWrong,
  LIMITS,
  MODES,
  ownWrong,
  pixelsOf,
  sameCell,
  seam,
  triples,
  type Cell,
  type Grid,
  type Origin,
  type PieceRef,
} from "./miary.mts";

const INSTRUCTION = "Którego kawałka brakuje? Zakreśl go.";
const TOP = 44;
const BOTTOM = PAGE.height - INSET;
const RIGHT = PAGE.width - INSET;

interface Variant {
  file: string;
  title: string;
  grid: Grid;
  origin: Origin;
  /** Dziura tylko z listy części, jak na najłatwiejszym poziomie. */
  named: boolean;
  /** Bok obrazka w mm. */
  size: number;
  /** Rysunek, pole dziury i, przy kawałkach z rodziny, trzy inne rysunki. */
  puzzles: [string, number, number, string[]?][];
  gray?: boolean;
}

// Te same rysunki na wszystkich kartkach, żeby porównywać tylko to, co się zmienia.
const EASY: Variant["puzzles"] = [
  ["lokomotywy-3", 0, 1],
  ["koty-1", 2, 0],
  ["czajniki-6", 2, 1],
  ["ryby-tropikalne-9", 0, 1],
];
const easy = { grid: 3, origin: "own", named: true } as const;
const VARIANTS: Variant[] = [
  { ...easy, file: "makieta-1-dwie", title: "łatwy, 2 zagadki", size: 90, puzzles: EASY.slice(0, 2) },
  { ...easy, file: "makieta-2-trzy", title: "łatwy, 3 zagadki", size: 70, puzzles: EASY.slice(0, 3) },
  { ...easy, file: "makieta-3-cztery", title: "łatwy, 4 zagadki", size: 55, puzzles: EASY },
  {
    ...easy,
    file: "makieta-4-trzy-szare",
    title: "łatwy, 3 zagadki, szarość",
    size: 70,
    puzzles: EASY.slice(0, 3),
    gray: true,
  },
  {
    ...easy,
    file: "makieta-5-dowolna-dziura",
    title: "trudniej: dowolna dziura",
    named: false,
    size: 70,
    puzzles: [
      ["lokomotywy-3", 1, 2],
      ["koty-1", 1, 2],
      ["czajniki-6", 1, 1],
    ],
  },
  {
    file: "makieta-6-z-rodziny",
    title: "trudniej: kawałki z innych rysunków tej samej rzeczy",
    grid: 3,
    origin: "kin",
    named: true,
    size: 70,
    puzzles: [
      ["lokomotywy-3", 0, 1, ["lokomotywy-9", "lokomotywy-11", "lokomotywy-12"]],
      ["koty-1", 2, 0, ["koty-3", "koty-5", "koty-7"]],
      ["czajniki-6", 2, 1, ["czajniki-3", "czajniki-5", "czajniki-1"]],
    ],
  },
  {
    file: "makieta-7-siatka-4",
    title: "trudniej: mniejszy kawałek (siatka 4×4)",
    grid: 4,
    origin: "own",
    named: false,
    size: 70,
    puzzles: [
      ["lokomotywy-3", 0, 1],
      ["koty-1", 3, 0],
      ["czajniki-6", 2, 1],
    ],
  },
];

interface Puzzle {
  pictureId: string;
  hole: Cell;
  pieces: PieceRef[];
}
const isRight = (p: Puzzle, piece: PieceRef) => piece.pictureId === p.pictureId && sameCell(piece.cell, p.hole);

/** Zagadka z wybranych (rodzina) albo wylosowanych (ten sam obrazek) błędnych kawałków; dobry stoi na miejscu `place`. */
async function puzzleOf(v: Variant, index: number, place: number, random: () => number): Promise<Puzzle> {
  const [pictureId, col, row, others] = v.puzzles[index];
  const hole = { col, row };
  const picture = await pixelsOf(pictureId);
  let wrong: PieceRef[] = (others ?? []).map((id) => ({ pictureId: id, cell: hole }));
  if (v.origin === "own") {
    const part = PARTS.find((p) => p.pictureId === pictureId && sameCell(p, hole));
    const allowed = ownWrong(picture, hole, v.grid).filter(
      (c) => !(v.named && part?.without?.some((w) => sameCell(w, c))),
    );
    const found = triples(allowed, (a, b) => areDistinct(picture, a, picture, b, v.grid));
    if (found.length === 0) throw new Error(`${v.file}, ${pictureId}: brak trzech dobrych błędnych kawałków`);
    wrong = found[Math.floor(random() * found.length)].map((cell) => ({ pictureId, cell }));
  }
  wrong.splice(place, 0, { pictureId, cell: hole });
  return { pictureId, hole, pieces: wrong };
}

/** Reguły 1–9 z plan.md; pusta lista, gdy kartka jest dobra. */
async function problemsOf(v: Variant, puzzles: readonly Puzzle[]): Promise<string[]> {
  const found: string[] = [];
  const rule = (n: number, ok: boolean, what: string) => {
    if (!ok) found.push(`${v.file}: reguła ${n}, ${what}`);
  };
  rule(1, puzzles.length === v.puzzles.length, "liczba zagadek");
  rule(2, new Set(puzzles.map((p) => familyOf(p.pictureId))).size === puzzles.length, "powtórzona rodzina");
  const places = puzzles.map((p) => p.pieces.findIndex((piece) => isRight(p, piece)));
  rule(9, new Set(places).size > 1, "dobre kawałki na tym samym miejscu");
  for (const p of puzzles) {
    const picture = await pixelsOf(p.pictureId);
    const wrong = p.pieces.filter((piece) => !isRight(p, piece));
    rule(4, p.pieces.length === 4 && wrong.length === 3, `${p.pictureId}: cztery kawałki, jeden dobry`);
    const part = PARTS.find((x) => x.pictureId === p.pictureId && sameCell(x, p.hole));
    if (v.named) rule(3, part !== undefined, `${p.pictureId}: dziury nie ma na liście części`);
    for (const [i, piece] of p.pieces.entries()) {
      const name = `${p.pictureId}, kawałek ${piece.pictureId} ${piece.cell.col},${piece.cell.row}`;
      const pixels = await pixelsOf(piece.pictureId);
      rule(3, ink(pixels, piece.cell, v.grid) >= LIMITS.ink, `${name}: ubogi`);
      for (const other of p.pieces.slice(i + 1))
        rule(
          5,
          areDistinct(pixels, piece.cell, await pixelsOf(other.pictureId), other.cell, v.grid),
          `${name}: podobny do ${other.pictureId} ${other.cell.col},${other.cell.row}`,
        );
      if (isRight(p, piece)) continue;
      const own = piece.pictureId === p.pictureId;
      rule(1, own === (v.origin === "own"), `${name}: złe pochodzenie`);
      if (own && v.named)
        rule(3, !part?.without?.some((w) => sameCell(w, piece.cell)), `${name}: skreślony na liście części`);
      if (!own) {
        const family = familyOf(piece.pictureId);
        rule(
          8,
          family === familyOf(p.pictureId) && VERSION_FAMILIES.has(family) && sameCell(piece.cell, p.hole),
          `${name}: nie to samo pole innego rysunku z rodziny`,
        );
      }
      const limit = LIMITS.seam[v.origin];
      for (const mode of MODES) {
        const fit = (tolerance: number) => seam(picture, p.hole, pixels, piece.cell, v.grid, mode, tolerance);
        const right = seam(picture, p.hole, picture, p.hole, v.grid, mode, 1);
        rule(6, fit(3) >= limit.misfit && fit(1) - right >= limit.lead, `${name}: brzeg pasuje (${mode})`);
        if (own)
          rule(
            7,
            diff(picture, p.hole, pixels, piece.cell, v.grid, mode, true) >= LIMITS.mirror,
            `${name}: odbicie dobrego (${mode})`,
          );
      }
      // Ta sama miara, z której korzysta lista części: obie drogi mają mówić to samo.
      if (!isAllowedWrong(picture, p.hole, pixels, piece.cell, v.grid, v.origin))
        found.push(`${v.file}: ${name} nie przechodzi isAllowedWrong`);
    }
  }
  return found;
}

function draw(v: Variant, puzzles: readonly Puzzle[], number: number): string {
  const height = (BOTTOM - TOP) / puzzles.length;
  const side = v.size / v.grid;
  const gap = Math.min(12, (height - 2 * side) / 2);
  const block = 2 * side + gap;
  const left = INSET + v.size;
  const px = left + (RIGHT - left - block) / 2;
  const parts = puzzles.map((p, i) => {
    const y = TOP + i * height;
    const py = y + (height - block) / 2;
    if (y + (height - v.size) / 2 < TOP || px + block > RIGHT || py < y)
      throw new Error(`${v.file}: układ się nie mieści`);
    return [
      i === 0
        ? ""
        : `<line x1="${INSET}" y1="${y}" x2="${RIGHT}" y2="${y}" stroke="#ccc" stroke-width="0.25" stroke-dasharray="1.5 1.5"/>`,
      holed(p.pictureId, p.hole, INSET + 1, y + (height - v.size) / 2, v.size, v.grid),
      ...p.pieces.map((piece, k) => {
        const x = px + (k % 2) * (side + gap);
        const top = py + Math.floor(k / 2) * (side + gap);
        return tile(piece.pictureId, x, top, side, piece.cell, v.grid) + frame(x, top, side);
      }),
    ].join("");
  });
  return (
    speech(INSTRUCTION, "kot") +
    parts.join("") +
    text(RIGHT, BOTTOM, 2.6, `Kartka ${number}: ${v.title}`, 'text-anchor="end" fill-opacity="0.6"')
  );
}

const pages: Page[] = [];
const problems: string[] = [];
for (const [i, v] of VARIANTS.entries()) {
  // Szara kartka ma to samo ziarno co kolorowa z tymi samymi zagadkami.
  const random = seeded(v.gray ? 2 : i + 1);
  const puzzles: Puzzle[] = [];
  for (const index of v.puzzles.keys()) puzzles.push(await puzzleOf(v, index, [2, 1, 3, 0][index], random));
  const found = await problemsOf(v, puzzles);
  console.log(`Kartka ${i + 1} (${v.title}): ${found.length === 0 ? "spełnia reguły 1–9" : `${found.length} błędów`}`);
  problems.push(...found);
  pages.push({ file: v.file, svg: draw(v, puzzles, i + 1), gray: v.gray });
}
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
await save(pages, dirname(fileURLToPath(import.meta.url)), 1240, "makieta.pdf");
console.log(`Zapisano makieta.pdf i ${pages.length} PNG`);
