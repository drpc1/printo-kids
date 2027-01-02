// Podgląd fazy 2 (kroki 2.5 i 2.7), wszystko z kodu produktu. Uruchom z katalogu repo, z argumentem `karty` albo `progi`:
//   karty: po cztery karty na poziom z prawdziwego generatora, w kolorze i w szarości (podglad-karty.pdf i PNG);
//   progi: zagadki najbliższe progom, z błędnym kawałkiem wklejonym w dziurę (podglad-progi.pdf i PNG).
//   node --experimental-strip-types context/changes/missing-piece/podglad.mts karty
//   node --experimental-strip-types context/changes/missing-piece/podglad.mts progi 1.25 1.5
// Liczby po `progi` dokładają strony z parami, które zostałyby po podniesieniu obu progów brzegu tyle razy, i ich koszt.
// Gdy poprzedni PDF jest otwarty i zablokowany, zmienna WERSJA (np. `-2`) dopisuje się do nazwy nowego.
// Pliki podglądu nie wchodzą do repozytorium (.gitignore).
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeDrawing, picturePixels } from "../../../scripts/missing-piece-pixels.mjs";
import { seeded } from "../../../src/lib/count/test-random.ts";
import { cardDrawingById } from "../../../src/lib/drawings/catalog.ts";
import { answerOf } from "../../../src/lib/missing-piece/card.ts";
import { missingPieceEngine } from "../../../src/lib/missing-piece/engine.ts";
import { puzzleHoles } from "../../../src/lib/missing-piece/generate.ts";
import { layoutMissingPieceSheet, type SquareField } from "../../../src/lib/missing-piece/layout.ts";
import { MISSING_PIECE_LEVELS, type MissingPieceLevel } from "../../../src/lib/missing-piece/levels.ts";
import {
  edgeMisfit,
  LIMITS,
  mirrorDifference,
  pieceDifference,
  type Cell,
  type Grid,
  type PicturePixels,
} from "../../../src/lib/missing-piece/measure.ts";
import { familyOfPicture, MISSING_PIECE_PICTURES, pictureSquare } from "../../../src/lib/missing-piece/pictures.ts";
import { MISSING_PIECE_SHEET as SHEET } from "../../../src/lib/missing-piece/sheet.ts";
import { frame, INK, save, speech, text, type Page } from "./kartka.mts";

const OUT = dirname(fileURLToPath(import.meta.url));
const NAMES = { latwy: "łatwy", sredni: "średni", trudny: "trudny" } as const;
const CARDS_PER_LEVEL = 4;

/** Kwadrat obrazka albo jedno pole jego siatki, wpisane w pole kartki. */
function tile(pictureId: string, { x, y, size }: SquareField, cell?: Cell, grid: Grid = 3): string {
  const square = pictureSquare(pictureId);
  const side = cell === undefined ? square.side : square.side / grid;
  const box = [square.x + (cell?.col ?? 0) * side, square.y + (cell?.row ?? 0) * side, side, side].join(" ");
  const image = cardDrawingById(pictureId)?.raster?.image ?? "";
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${box}"><use href="${image}"/></svg>`;
}

const white = ({ x, y, size }: SquareField) => `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#fff"/>`;
const hollow = (field: SquareField) =>
  white(field) +
  frame(
    field.x,
    field.y,
    field.size,
    `stroke="${INK}" stroke-width="${SHEET.frameWidth}" stroke-dasharray="${SHEET.holeDash}"`,
  ) +
  text(
    field.x + field.size / 2,
    field.y + field.size * SHEET.questionBaseline,
    field.size * SHEET.questionSize,
    "?",
    'text-anchor="middle"',
  );

function cardPages(): Page[] {
  return MISSING_PIECE_LEVELS.flatMap((level, number) =>
    Array.from({ length: CARDS_PER_LEVEL }, (_, index) => {
      const { card } = missingPieceEngine.generate({ level: level.id }, seeded(100 * number + index + 1), null);
      const layout = layoutMissingPieceSheet(card, SHEET.bandHeight);
      const puzzles = card.puzzles.map(({ pictureId, pieces }, i) => {
        const places = layout.puzzles[i];
        return [
          tile(pictureId, places.picture),
          hollow(places.hole),
          frame(places.picture.x, places.picture.y, places.picture.size),
          ...pieces.map((piece, k) => {
            const place = places.pieces[k];
            return tile(pictureId, place, piece, level.grid) + frame(place.x, place.y, place.size);
          }),
        ].join("");
      });
      const dividers = layout.dividers.map(
        (y) =>
          `<line x1="${SHEET.inset}" y1="${y}" x2="${SHEET.pageWidth - SHEET.inset}" y2="${y}" stroke="#ccc" stroke-width="${SHEET.dividerWidth}" stroke-dasharray="${SHEET.dividerDash}"/>`,
      );
      const answers = answerOf(card).map((place) => place + 1);
      const label = `${NAMES[level.id]} ${index + 1} (${card.puzzles.map((p) => p.pictureId).join(", ")}); dobre: ${answers.join(", ")}`;
      const svg =
        speech("Którego kawałka brakuje? Zakreśl go.", "kot") +
        [...puzzles, ...dividers].join("") +
        text(200, 292, 2.6, label, 'text-anchor="end" fill-opacity="0.6"');
      return [false, true].map((gray) => ({
        file: `podglad-${level.id}-${index + 1}${gray ? "-szary" : ""}`,
        svg,
        gray,
      }));
    }).flat(),
  );
}

interface Near {
  pictureId: string;
  /** Trójki, w których stoi kawałek, jako klucze pól; do liczenia dziur po podniesieniu progu. */
  triples: string[][];
  hole: Cell;
  piece: Cell;
  /** Ile razy miara jest większa od progu; 1 to dokładnie próg. */
  edge: number;
  difference: number;
  mirror: number;
}

const MODES = ["color", "gray"] as const;
const key = ({ col, row }: Cell) => `${col},${row}`;

function nearOf(pictureId: string, pixels: PicturePixels, level: MissingPieceLevel): Near[] {
  const { grid } = level;
  return puzzleHoles(pictureId, level).flatMap(({ hole, wrong }) =>
    [...new Map(wrong.flat().map((piece) => [key(piece), piece])).values()].map((piece) => ({
      pictureId,
      triples: wrong.map((three) => three.map(key)),
      hole,
      piece,
      edge: Math.min(
        ...MODES.flatMap((mode) => [
          edgeMisfit(pixels, grid, hole, piece, mode, 3) / LIMITS.misfit,
          (edgeMisfit(pixels, grid, hole, piece, mode, 1) - edgeMisfit(pixels, grid, hole, hole, mode, 1)) /
            LIMITS.misfitLead,
        ]),
      ),
      difference:
        Math.min(...MODES.map((mode) => pieceDifference(pixels, grid, hole, piece, mode))) / LIMITS.difference,
      mirror: Math.min(...MODES.map((mode) => mirrorDifference(pixels, grid, hole, piece, mode))) / LIMITS.mirror,
    })),
  );
}

/** Strona z dwunastoma zagadkami: obrazek z dziurą, obok ten sam obrazek z błędnym kawałkiem w dziurze. */
function nearPage(
  title: string,
  file: string,
  items: readonly Near[],
  by: "edge" | "difference" | "mirror",
  grid: Grid,
) {
  const [small, big] = [24, 32];
  const cells = items.map((item, i) => {
    const [x, y] = [10 + (i % 2) * 97, 22 + Math.floor(i / 2) * 45];
    const at = (left: number, size: number, piece: Cell | null): string => {
      const field = size / grid;
      const place = { x: left + item.hole.col * field, y: y + item.hole.row * field, size: field };
      return (
        tile(item.pictureId, { x: left, y, size }) +
        (piece === null ? hollow(place) : white(place) + tile(item.pictureId, place, piece, grid)) +
        frame(left, y, size, 'stroke="#999" stroke-width="0.2"')
      );
    };
    const cell = ({ col, row }: Cell) => `${col + 1}/${row + 1}`;
    return {
      hole: at(x, small, null),
      pasted: at(x + small + 2, big, item.piece),
      gray: at(x + small + big + 4, big, item.piece),
      label: text(
        x,
        y + big + 4,
        3,
        `${i + 1}. ${item.pictureId}, dziura ${cell(item.hole)}, kawałek ${cell(item.piece)}: ${item[by].toFixed(2)} progu`,
      ),
    };
  });
  return {
    file,
    svg: [
      // Ta sama jasność co w miarach.
      '<filter id="szary" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' +
        ".299 .587 .114 0 0 ".repeat(3) +
        '0 0 0 1 0"/></filter>',
      text(10, 15, 5, title),
      ...cells.map((c) => c.hole + c.pasted + c.label),
      `<g filter="url(#szary)">${cells.map((c) => c.gray).join("")}</g>`,
    ].join(""),
  };
}

async function nearPages(): Promise<Page[]> {
  const found = new Map(MISSING_PIECE_LEVELS.map((level) => [level.id, [] as Near[]]));
  for (const id of MISSING_PIECE_PICTURES) {
    const pixels = picturePixels(id, await decodeDrawing(id));
    for (const level of MISSING_PIECE_LEVELS) found.get(level.id)?.push(...nearOf(id, pixels, level));
  }
  const pages: Page[] = [];
  for (const level of MISSING_PIECE_LEVELS) {
    const all = found.get(level.id) ?? [];
    for (const [by, what] of [
      ["edge", "brzeg najbliżej progu"],
      ["difference", "najbardziej podobne do dobrego"],
      ["mirror", "najbliżej odbicia dobrego"],
    ] as const) {
      // Z każdego rysunku tylko najbliższa para, żeby strona pokazała dwanaście różnych.
      const nearest = new Map<string, Near>();
      for (const item of [...all].sort((a, b) => a[by] - b[by]))
        if (!nearest.has(item.pictureId)) nearest.set(item.pictureId, item);
      const items = [...nearest.values()].slice(0, 12);
      const title = `${NAMES[level.id]}: ${what} (kolor i szarość)`;
      pages.push(nearPage(title, `podglad-progi-${level.id}-${by}`, items, by, level.grid));
      console.log(`${level.id} ${by}: ${all.length} par, poniżej 1,1 progu ${all.filter((n) => n[by] < 1.1).length}`);
    }
    const edges = new Map(all.map((n) => [`${n.pictureId}@${key(n.hole)}@${key(n.piece)}`, n.edge]));
    /** Najbliższa progowi para na każdej z 500 kart z generatora. */
    const nearestOnCard = Array.from({ length: 500 }, (_, seed) => {
      const { card } = missingPieceEngine.generate({ level: level.id }, seeded(seed + 1), null);
      const found = card.puzzles.flatMap(({ pictureId, hole, pieces }) =>
        pieces.map((piece) => edges.get(`${pictureId}@${key(hole)}@${key(piece)}`) ?? Infinity),
      );
      return Math.min(...found);
    });
    for (const factor of [1, ...factors]) {
      const share = nearestOnCard.filter((edge) => edge < factor).length / nearestOnCard.length;
      console.log(`${level.id}: kart z parą poniżej ${factor} progu brzegu: ${(100 * share).toFixed(0)}%`);
      const kept = all.filter((item) => item.edge >= factor);
      const byHole = Map.groupBy(kept, (item) => `${item.pictureId}@${key(item.hole)}`);
      const holes = [...byHole.values()].filter((items) => {
        const pieces = new Set(items.map((item) => key(item.piece)));
        return items[0].triples.some((three) => three.every((piece) => pieces.has(piece)));
      });
      const pictures = new Set(holes.map(([item]) => item.pictureId));
      const families = new Set([...pictures].map(familyOfPicture));
      console.log(
        `${level.id}, próg brzegu × ${factor}: ${kept.length} par, ${holes.length} dziur, ${pictures.size} rysunków, ${families.size} rodzin`,
      );
      if (factor === 1) continue;
      const nearest = new Map<string, Near>();
      for (const item of kept.sort((a, b) => a.edge - b.edge))
        if (!nearest.has(item.pictureId)) nearest.set(item.pictureId, item);
      const title = `${NAMES[level.id]}: brzeg od ${factor} progu`;
      const items = [...nearest.values()].slice(0, 12);
      pages.push(nearPage(title, `podglad-progi-${level.id}-od-${factor}`, items, "edge", level.grid));
    }
  }
  return pages;
}

const what = process.argv[2];
const factors = process.argv.slice(3).map(Number);
if (what !== "karty" && what !== "progi") throw new Error("Podaj `karty` albo `progi`");
const pages = what === "karty" ? cardPages() : await nearPages();
const pdf = `podglad-${what}${process.env.WERSJA ?? ""}.pdf`;
await save(pages, OUT, 1240, pdf);
console.log(`Zapisano ${pdf} i ${pages.length} PNG`);
