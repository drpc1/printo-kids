// The goods of the "Sklepik" card (S-82): the price list accepted by the user on 2026-12-30.
import type { MoneyCurrencyId } from "../money/currencies.ts";

export type PriceRange = readonly [number, number];

export interface Good {
  /**
   * The Polish name of the thing without diacritics; the parent never sees it. The same thing may stand in two drawing
   * families ("czapka"), and then both entries have the same id, so a card never shows it twice.
   */
  id: string;
  /** The drawing family of the pictures; a card has at most one good of a family. */
  familyId: string;
  pictureIds: readonly string[];
  /** Lowest and highest price of the good, in whole units of each currency. */
  prices: Record<MoneyCurrencyId, PriceRange>;
  /** A small thing, one of those Level 1 sells. */
  small: boolean;
}

function good(
  id: string,
  familyId: string,
  pictureIds: readonly string[],
  pln: PriceRange,
  eur: PriceRange,
  usd: PriceRange,
  gbp: PriceRange,
  small = false,
): Good {
  return { id, familyId, pictureIds, prices: { pln, eur, usd, gbp }, small };
}

export const GOODS: readonly Good[] = [
  good("jablko", "owoce", ["jablko-2"], [1, 2], [1, 1], [1, 2], [1, 1], true),
  good("gruszka", "owoce", ["gruszka-2"], [1, 3], [1, 2], [1, 2], [1, 1], true),
  good("cytryna", "owoce", ["cytryna-2"], [1, 2], [1, 1], [1, 1], [1, 1], true),
  good("pomarancza", "owoce", ["pomarancza-2"], [2, 3], [1, 2], [1, 2], [1, 1], true),
  good("marchewka", "warzywa", ["marchewka-2"], [1, 2], [1, 1], [1, 1], [1, 1], true),
  good("pomidor", "warzywa", ["pomidor-2"], [2, 3], [1, 2], [1, 2], [1, 1], true),
  good("papryka", "warzywa", ["papryka-2"], [3, 5], [1, 2], [1, 2], [1, 1], true),
  good("brokul", "warzywa", ["brokul-2"], [4, 8], [2, 3], [2, 4], [1, 2], true),
  good("baklazan", "warzywa", ["baklazan-2"], [4, 7], [1, 3], [2, 3], [1, 2], true),
  good("kukurydza", "warzywa", ["kukurydza-2"], [2, 4], [1, 2], [1, 2], [1, 1], true),
  good("banan", "owoce-lata", ["banan-2"], [1, 2], [1, 1], [1, 1], [1, 1], true),
  good("truskawki", "owoce-lata", ["truskawki-2"], [5, 12], [3, 5], [3, 6], [2, 4], true),
  good("arbuz", "owoce-lata", ["arbuz-2"], [3, 8], [2, 4], [2, 5], [2, 4], true),
  good("borowki", "owoce-lata", ["borowki-2"], [5, 12], [2, 5], [3, 6], [2, 4], true),
  good("ananas", "owoce-lata", ["ananas-2"], [5, 10], [2, 4], [3, 5], [1, 3], true),
  good("lody", "lody", ["lody-galki-2", "lody-krecone-2", "lod-patyk-2"], [4, 9], [2, 5], [3, 6], [2, 5], true),
  good("chleb", "pieczywo", ["chleb-2"], [5, 9], [2, 4], [3, 5], [1, 3], true),
  good("bulka", "pieczywo", ["bulka-2"], [1, 2], [1, 1], [1, 2], [1, 1], true),
  good("rogalik", "pieczywo", ["rogalik-2"], [2, 5], [1, 2], [2, 4], [1, 2], true),
  good("paczek", "slodycze", ["paczek-2"], [3, 6], [1, 3], [2, 3], [1, 2], true),
  good("lizak", "slodycze", ["lizak-2"], [1, 4], [1, 2], [1, 2], [1, 2], true),
  good("czekolada", "slodycze", ["czekolada-2"], [4, 9], [1, 3], [2, 4], [1, 3], true),
  good("miod", "slodycze", ["miod-2"], [18, 45], [5, 12], [6, 14], [4, 10]),
  good("tort", "slodycze", ["tort-2"], [45, 120], [20, 45], [25, 50], [15, 40]),
  good("olowek", "szkola", ["olowek-2"], [1, 4], [1, 2], [1, 2], [1, 2], true),
  good("ekierka", "szkola", ["ekierka-2"], [2, 6], [1, 3], [1, 3], [1, 3], true),
  good("klej", "szkola", ["klej-2"], [3, 7], [1, 4], [1, 4], [1, 3], true),
  good("kredki", "szkola", ["kredki-2"], [4, 10], [2, 5], [2, 5], [1, 4], true),
  good("pedzelek", "szkola", ["pedzelek-2"], [3, 9], [2, 5], [2, 5], [2, 4], true),
  good("nozyczki", "szkola", ["nozyczki-2"], [5, 14], [3, 7], [3, 7], [2, 6]),
  good("ksiazka", "szkola", ["ksiazka-2"], [15, 45], [8, 20], [8, 20], [6, 15]),
  good("plecak", "szkola", ["plecak-2"], [45, 90], [20, 50], [20, 50], [15, 45]),
  good("kwiat", "kwiaty", ["tulipan-2", "slonecznik-2", "roza-2", "zonkil-2"], [3, 10], [2, 5], [2, 6], [2, 5]),
  good("kaktus", "kaktusy", ["kaktus-okragly-2", "kaktus-wysoki-2"], [8, 25], [4, 12], [5, 15], [4, 12]),
  good("autko", "autka", ["autko-2"], [8, 25], [3, 12], [3, 12], [3, 10]),
  good("woz-strazacki", "autka", ["woz-strazacki-2"], [20, 50], [10, 25], [10, 25], [8, 22]),
  good("dinozaur", "dinozaury", ["tyranozaur-2", "stegozaur-2"], [12, 40], [5, 20], [5, 20], [4, 18]),
  good(
    "ciuchcia",
    "lokomotywy",
    ["lokomotywy-1", "lokomotywy-4", "lokomotywy-7", "lokomotywy-9", "lokomotywy-12"],
    [25, 60],
    [12, 35],
    [12, 35],
    [10, 30],
  ),
  good("lodka", "lodki", ["zaglowka-2"], [15, 45], [8, 22], [8, 22], [7, 20]),
  good("robot", "roboty", ["robot-2"], [30, 70], [15, 45], [15, 45], [12, 40]),
  good("mis", "zwierzeta", ["mis-2"], [25, 60], [10, 30], [10, 30], [8, 25]),
  good("kapibara", "pluszaki", ["kapibara-2"], [30, 80], [12, 35], [12, 35], [10, 30]),
  good("leniwiec", "pluszaki", ["leniwiec-2"], [30, 80], [12, 35], [12, 35], [10, 30]),
  good("panda", "pluszaki", ["panda-2"], [25, 70], [10, 30], [10, 30], [8, 28]),
  good("lalka", "zabawki", ["lalka-2"], [25, 70], [12, 35], [12, 35], [10, 30]),
  good("klocki", "zabawki", ["klocki-2"], [30, 90], [15, 40], [15, 40], [12, 35]),
  good("bebenek", "zabawki", ["bebenek-2"], [25, 60], [12, 30], [12, 30], [10, 25]),
  good("baczek", "zabawki", ["baczek-2"], [5, 15], [3, 8], [3, 8], [2, 6], true),
  good("jojo", "zabawki", ["jojo-2"], [4, 12], [2, 6], [2, 6], [2, 5], true),
  good("skakanka", "zabawki-dwor", ["skakanka-2"], [8, 20], [4, 10], [4, 10], [3, 8]),
  good("latawiec", "zabawki-dwor", ["latawiec-2"], [20, 50], [10, 22], [10, 22], [8, 18]),
  good("hulajnoga", "zabawki-dwor", ["hulajnoga-2"], [100, 250], [35, 80], [35, 80], [30, 70]),
  good("pilka-plazowa", "plaza", ["plaza-1"], [8, 20], [3, 8], [2, 8], [2, 7]),
  good("wiaderko", "lato-plaza", ["wiaderko-2"], [8, 20], [3, 9], [3, 9], [2, 8]),
  good("pilka-nozna", "sport", ["pilka-nozna-2"], [30, 80], [10, 30], [10, 30], [8, 25]),
  good("lotka", "sport", ["lotka-2"], [3, 8], [1, 4], [1, 4], [1, 4]),
  good("kubek", "kubki", ["kubek-2", "kubek-stozek-2", "kubek-dwa-uszy-2"], [12, 35], [5, 14], [5, 15], [4, 12]),
  good("filizanka", "kubki", ["filizanka-2"], [10, 30], [4, 12], [4, 12], [3, 10]),
  good("dzbanek", "kubki", ["dzbanek-2"], [30, 80], [12, 30], [12, 30], [10, 28]),
  good(
    "imbryk",
    "czajniki",
    ["czajniki-1", "czajniki-3", "czajniki-5", "czajniki-9"],
    [40, 90],
    [15, 40],
    [15, 40],
    [12, 35],
  ),
  good("konewka", "konewki", ["konewka-2"], [15, 40], [6, 18], [7, 20], [5, 15]),
  good("roslinka", "ogrod", ["roslinka-2"], [8, 20], [3, 9], [3, 9], [2, 8]),
  good("skarpetki", "ubrania", ["skarpeta-2"], [6, 15], [3, 8], [3, 8], [2, 6]),
  good("rekawiczki", "ubrania", ["rekawiczka-2"], [12, 30], [5, 15], [5, 15], [4, 12]),
  good("szalik", "ubrania", ["szalik-2"], [20, 50], [8, 22], [8, 22], [7, 20]),
  good("koszulka", "ubrania", ["koszulka-2"], [25, 60], [8, 20], [8, 20], [6, 18]),
  good("czapka", "czapki", ["czapki-3"], [20, 50], [8, 22], [8, 22], [7, 20]),
  good("czapka", "ubrania", ["czapka-2"], [20, 50], [8, 22], [8, 22], [7, 20]),
  good("spodnie", "ubrania", ["spodnie-2"], [40, 90], [12, 30], [12, 30], [10, 25]),
  good("sukienka", "ubrania", ["sukienka-2"], [45, 100], [15, 35], [15, 35], [12, 30]),
  good("sweter", "ubrania", ["sweter-2"], [40, 90], [15, 35], [15, 35], [12, 30]),
  good("kurtka", "ubrania", ["kurtka-zimowa-2"], [80, 200], [25, 60], [25, 60], [20, 50]),
  good("pizama", "ubrania", ["pizama-2"], [35, 80], [12, 25], [12, 25], [10, 22]),
  good("spodenki", "ubrania", ["spodenki-2"], [25, 60], [8, 20], [8, 20], [7, 18]),
  good("pasek", "ubrania", ["pasek-2"], [20, 50], [8, 18], [8, 18], [6, 15]),
  good("trampki", "buty", ["trampki-2"], [40, 90], [15, 35], [15, 35], [12, 30]),
  good("kalosze", "buty", ["kalosze-2"], [35, 80], [12, 28], [12, 28], [10, 25]),
  good("kapcie", "buty", ["kapcie-2"], [20, 50], [8, 20], [8, 20], [6, 18]),
  good("kapelusz", "kapelusze", ["kapelusze-1", "kapelusze-6", "kapelusze-7"], [30, 70], [12, 30], [12, 30], [10, 28]),
  good("parasol", "parasole", ["parasol-2"], [25, 60], [10, 28], [10, 28], [8, 25]),
  good("lampka", "lampki", ["lampka-2"], [40, 100], [18, 45], [18, 45], [15, 40]),
];

const GOOD_OF = new Map<string, Good>(GOODS.flatMap((entry) => entry.pictureIds.map((id) => [id, entry] as const)));

/** The good shown by the drawing with this id, or undefined. */
export function goodOfPicture(pictureId: string): Good | undefined {
  return GOOD_OF.get(pictureId);
}
