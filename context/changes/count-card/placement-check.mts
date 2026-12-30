// Makieta historyczna sprzed zmiany replace-simple-icons; uruchomi się na kodzie z commitu 7b1ba72f, nie jest
// sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Pomiar do planu S-79: układanie „siatka, potem potrząśnięcie”. Nie jest kodem produktu.
// Start: obrazki w losowych komórkach siatki (zawsze legalny). Potem losowe przesunięcia, przyjmowane tylko wtedy,
// gdy obrazek zostaje w polu i nie zbliża się do innych bardziej niż odstęp poziomu.
// Uruchom z katalogu repo: node --experimental-strip-types context/changes/count-card/placement-check.mts
import { ICONS } from "../../../src/lib/odd-one-out/icons.ts";
import { iconBounds } from "../../../src/lib/size-order/layout.ts";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Pola i wymiary jak w mockup.mts (z postacią; wysokość pola liczona od pasa 26 mm).
const LEVELS = [
  { id: 1, area: { w: 98, h: 52.75 }, side: 21, gap: 4, counts: [5] },
  { id: 2, area: { w: 118, h: 52.75 }, side: 14, gap: 3, counts: [10] },
  { id: 3, area: { w: 180, h: 175 }, side: 19, gap: 3.5, counts: [10, 9, 8, 7] },
  { id: 4, area: { w: 180, h: 175 }, side: 14, gap: 3.5, counts: [20, 19, 18] },
];
const SWEEPS = 200;

const aspects = ICONS.map((icon) => {
  const b = iconBounds(icon);
  return (b.x1 - b.x0) / (b.y1 - b.y0);
});

let seed = 1;
const rand = (): number => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};
const pick = (n: number): number => Math.floor(rand() * n);

function clear(box: Box, others: readonly Box[], self: number, gap: number): boolean {
  return others.every(
    (p, i) =>
      i === self ||
      box.x + box.w + gap <= p.x ||
      p.x + p.w + gap <= box.x ||
      box.y + box.h + gap <= p.y ||
      p.y + p.h + gap <= box.y,
  );
}

function place(sizes: readonly { w: number; h: number }[], level: (typeof LEVELS)[number]): Box[] {
  const { area, side, gap } = level;
  const cols = Math.floor((area.w + gap) / (side + gap));
  const rows = Math.floor((area.h + gap) / (side + gap));
  if (cols * rows < sizes.length) throw new Error("Za mało komórek");
  const cells = Array.from({ length: cols * rows }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const cw = (area.w - side) / Math.max(cols - 1, 1);
  const ch = (area.h - side) / Math.max(rows - 1, 1);
  const boxes = sizes.map((s, i) => ({
    x: (cells[i] % cols) * cw + (side - s.w) / 2,
    y: Math.floor(cells[i] / cols) * ch + (side - s.h) / 2,
    ...s,
  }));
  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    boxes.forEach((box, i) => {
      // Co czwarty ruch to skok w dowolne miejsce, reszta to małe przesunięcie.
      const jump = rand() < 0.25;
      const next = {
        ...box,
        x: jump ? rand() * (area.w - box.w) : box.x + (rand() - 0.5) * side,
        y: jump ? rand() * (area.h - box.h) : box.y + (rand() - 0.5) * side,
      };
      if (next.x < 0 || next.y < 0 || next.x + next.w > area.w || next.y + next.h > area.h) return;
      if (clear(next, boxes, i, gap)) boxes[i] = next;
    });
  }
  return boxes;
}

const size = (aspect: number, side: number) =>
  aspect >= 1 ? { w: side, h: side / aspect } : { w: side * aspect, h: side };

for (const level of LEVELS) {
  const runs = 500;
  let failures = 0;
  let aligned = 0;
  let total = 0;
  let moved = 0;
  const started = process.cpuUsage().user;
  for (let run = 0; run < runs; run++) {
    // Co piąta próba bierze same kwadratowe obrazki, czyli najgorszy przypadek.
    const sizes = level.counts.flatMap((count) => {
      const s = size(run % 5 === 0 ? 1 : aspects[pick(aspects.length)], level.side);
      return Array.from({ length: count }, () => s);
    });
    const boxes = place(sizes, level);
    if (!boxes.every((b, i) => clear(b, boxes, i, level.gap - 1e-9))) failures++;
    // „Ustawione w linii”: inny obrazek ma środek na tej samej wysokości z dokładnością do 0,5 mm.
    boxes.forEach((b, i) => {
      total++;
      if (boxes.some((p, j) => j !== i && Math.abs(p.y + p.h / 2 - b.y - b.h / 2) < 0.5)) aligned++;
      moved += 1;
    });
  }
  console.log(
    `Poziom ${level.id}: ${runs} ułożeń, złych ${failures}, w linii z innym ${Math.round((100 * aligned) / total)}%, ` +
      `CPU ${((process.cpuUsage().user - started) / 1000 / runs).toFixed(1)} ms na ${moved / runs} obrazków`,
  );
}
