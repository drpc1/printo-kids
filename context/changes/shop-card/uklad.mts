// Poziomy, kupki i reguły 1–7 z `plan.md` w wersji na makietę „Sklepiku” (S-82). Nie jest kodem produktu.
import { layoutPile } from "../../../src/lib/money/layout.ts";
import { MIN_PICTURE_SHADOW_DIFFERENCE } from "../../../src/lib/odd-one-out/pictures.ts";
import { drawingDifference } from "./rysunki.mts";
import { GOODS, type Currency, type Good } from "./towary.mts";

export const CURRENCIES: readonly Currency[] = ["pln", "eur", "usd", "gbp"];

export interface Level {
  id: 1 | 2 | 3 | 4;
  pairs: number;
  min: number;
  max: number;
  nominals: readonly number[];
  minPieces: number;
  maxPieces: number;
  /** Ile razy monety i banknoty są większe niż na „Kto ma więcej”. */
  scale: number;
}

export const LEVELS: readonly Level[] = [
  { id: 1, pairs: 4, min: 1, max: 5, nominals: [1, 2, 5], minPieces: 1, maxPieces: 5, scale: 1.5 },
  { id: 2, pairs: 4, min: 2, max: 10, nominals: [1, 2, 5], minPieces: 2, maxPieces: 5, scale: 1.5 },
  { id: 3, pairs: 5, min: 8, max: 20, nominals: [1, 2, 5, 10], minPieces: 2, maxPieces: 6, scale: 1.2 },
  { id: 4, pairs: 5, min: 15, max: 50, nominals: [1, 2, 5, 10, 20], minPieces: 2, maxPieces: 6, scale: 1.2 },
];

/** Milimetry kartki A4. */
export const PAGE = { width: 210, height: 297, inset: 10, tasksTop: 44, frameWidth: 76, framePadding: 3, rowGap: 5 };

export const rowHeight = (level: Level): number => (PAGE.height - PAGE.inset - PAGE.tasksTop) / level.pairs;
export const frameHeight = (level: Level): number => rowHeight(level) - PAGE.rowGap;

export const sumOf = (pile: readonly number[]): number => pile.reduce((a, b) => a + b, 0);

/** Dolar nie ma nominału 2. */
const nominalsOf = (level: Level, currency: Currency): number[] =>
  level.nominals.filter((value) => !(currency === "usd" && value === 2));

export function pileFits(pile: readonly number[], level: Level, currency: Currency): boolean {
  const inner = PAGE.frameWidth / level.scale - 2 * PAGE.framePadding;
  const height = layoutPile(pile, inner, currency).height + 2 * PAGE.framePadding;
  return height * level.scale <= frameHeight(level);
}

const onlyOnes = (pile: readonly number[]): boolean => pile.every((value) => value === 1);

/** Kupki, które poziom dopuszcza w danej walucie. */
export function legalPiles(level: Level, currency: Currency): number[][] {
  const nominals = nominalsOf(level, currency);
  const found: number[][] = [];
  const add = (from: number, pile: number[]): void => {
    const shape = level.id !== 1 || onlyOnes(pile) || pile.length === 1;
    if (pile.length >= level.minPieces && sumOf(pile) >= level.min && shape && pileFits(pile, level, currency)) {
      found.push(pile);
    }
    if (pile.length === level.maxPieces) return;
    nominals.slice(from).forEach((value, index) => {
      if (sumOf(pile) + value <= level.max) add(from + index, [...pile, value]);
    });
  };
  add(0, []);
  return found;
}

export interface Item {
  good: Good;
  pictureId: string;
  price: number;
  pile: number[];
}
export interface Card {
  level: Level;
  currency: Currency;
  items: Item[];
  /** Której rzeczy kupka stoi w danym rzędzie prawej kolumny. */
  pileOrder: number[];
}

const differences = new Map<string, number>();
function shadowDifference(a: string, b: string): number {
  const key = [a, b].sort().join("|");
  const known = differences.get(key) ?? drawingDifference(a, b);
  differences.set(key, known);
  return known;
}

/** Złamane reguły 1–7 z planu; pusta lista znaczy, że karta jest dobra. */
export function problems({ level, currency, items, pileOrder }: Card): string[] {
  const broken = new Set<string>();
  const nominals = nominalsOf(level, currency);
  if (items.length !== level.pairs || pileOrder.length !== level.pairs) broken.add("1 liczba par");
  for (const { good, pictureId, price, pile } of items) {
    const [low, high] = good.prices[currency];
    if (price < level.min || price > level.max) broken.add("1 zakres cen");
    if (pile.length < level.minPieces || pile.length > level.maxPieces) broken.add("1 liczba sztuk");
    if (pile.some((value) => !nominals.includes(value))) broken.add("1 nominały");
    if (sumOf(pile) !== price) broken.add("2 kupka inna niż cena");
    if (price < low || price > high || !good.pictureIds.includes(pictureId)) broken.add("3 cena towaru");
    if (level.id === 1 && !good.small) broken.add("3 nie drobiazg");
    if (level.id === 1 && !onlyOnes(pile) && pile.length > 1) broken.add("5 dodawanie na Poziomie 1");
    if (!pileFits(pile, level, currency)) broken.add("7 kupka za duża");
  }
  const repeats = (values: unknown[]) => new Set(values).size !== values.length;
  if (repeats(items.map(({ price }) => price))) broken.add("2 powtórzona cena");
  if (repeats(items.map(({ good }) => good.family))) broken.add("4 dwa z rodziny");
  if (repeats(items.map(({ good }) => good.kind))) broken.add("4 dwa jednego rodzaju");
  if (
    items.some((a, i) =>
      items.some((b, j) => j > i && shadowDifference(a.pictureId, b.pictureId) < MIN_PICTURE_SHADOW_DIFFERENCE),
    )
  ) {
    broken.add("4 podobne cienie");
  }
  if (level.id === 1) {
    if (!items.some(({ pile }) => pile.length === 1 && pile[0] > 1)) broken.add("5 brak pojedynczej sztuki");
    if (items.filter(({ pile }) => pile.length > 1).length < 2) broken.add("5 za mało kupek z jedynek");
  }
  if ([...pileOrder].sort((a, b) => a - b).some((value, index) => value !== index)) broken.add("6 kolejność");
  if (pileOrder.some((item, row) => item === row)) broken.add("6 kupka w swoim rzędzie");
  return [...broken];
}

/** Losuje karty, aż któraś spełni reguły; zwraca też numer próby. */
export function drawCard(random: () => number, level: Level, currency: Currency): { card: Card; tries: number } {
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
  const shuffled = <T,>(items: readonly T[]): T[] =>
    items
      .map((item) => [random(), item] as const)
      .sort((a, b) => a[0] - b[0])
      .map(([, item]) => item);
  const piles = legalPiles(level, currency);
  const inRange = (good: Good) =>
    piles.filter((pile) => sumOf(pile) >= good.prices[currency][0] && sumOf(pile) <= good.prices[currency][1]);
  const goods = GOODS.filter((good) => (level.id > 1 || good.small) && inRange(good).length > 0);
  for (let tries = 1; tries <= 2000; tries++) {
    const items: Item[] = [];
    for (const good of shuffled(goods)) {
      if (items.length === level.pairs) break;
      const prices = [...new Set(inRange(good).map(sumOf))].filter((price) => items.every((i) => i.price !== price));
      if (prices.length === 0 || items.some((i) => i.good.family === good.family)) continue;
      const price = pick(prices);
      const pile = pick(piles.filter((candidate) => sumOf(candidate) === price));
      items.push({ good, pictureId: pick(good.pictureIds), price, pile });
    }
    const card = { level, currency, items, pileOrder: shuffled(items.map((_, index) => index)) };
    if (problems(card).length === 0) return { card, tries };
  }
  throw new Error(`Poziom ${level.id} ${currency}: brak karty po 2000 prób`);
}
