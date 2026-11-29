import { inAnyWindow, type DateWindow } from "../date-window.ts";

/** The Christmas characters are offered on the pick list from 1 December to 6 January, like the category of S-38. */
const CHRISTMAS_WINDOW: DateWindow = { from: { month: 12, day: 1 }, to: { month: 1, day: 6 } };

/** The winter characters are offered from 1 December to the end of February, like the category Zima (S-54). */
const WINTER_WINDOW: DateWindow = { from: { month: 12, day: 1 }, to: { month: 2, day: 29 } };

/** The spring characters are offered from 1 March to 31 May, the summer ones from 1 June to 31 August, the autumn ones
 * from 1 September to 30 November (GitHub 512); together with winter they cover the whole year. */
const SPRING_WINDOW: DateWindow = { from: { month: 3, day: 1 }, to: { month: 5, day: 31 } };
const SUMMER_WINDOW: DateWindow = { from: { month: 6, day: 1 }, to: { month: 8, day: 31 } };
const AUTUMN_WINDOW: DateWindow = { from: { month: 9, day: 1 }, to: { month: 11, day: 30 } };

/**
 * The characters of the special events (GitHub 513) are offered 14 days before the occasion and 1 day after it; Easter,
 * which moves between 22 March and 25 April, has one fixed window that covers both ends. Where two occasions share a
 * character (Miś), the row has a list of windows.
 */
const GRANDPARENTS_DAY_WINDOW: DateWindow = { from: { month: 1, day: 7 }, to: { month: 1, day: 23 } }; // 21-22 Jan
const VALENTINES_WINDOW: DateWindow = { from: { month: 1, day: 31 }, to: { month: 2, day: 15 } }; // 14 Feb
const EASTER_WINDOW: DateWindow = { from: { month: 3, day: 8 }, to: { month: 4, day: 30 } };
const TEDDY_BEAR_DAY_WINDOW: DateWindow = { from: { month: 11, day: 11 }, to: { month: 11, day: 26 } }; // 25 Nov
const MOTHERS_DAY_WINDOW: DateWindow = { from: { month: 5, day: 12 }, to: { month: 5, day: 27 } }; // 26 May
const CHILDRENS_DAY_WINDOW: DateWindow = { from: { month: 5, day: 18 }, to: { month: 6, day: 2 } }; // 1 June
const FATHERS_DAY_WINDOW: DateWindow = { from: { month: 6, day: 9 }, to: { month: 6, day: 24 } }; // 23 June
const SCHOOL_START_WINDOW: DateWindow = { from: { month: 8, day: 15 }, to: { month: 9, day: 7 } }; // 1 Sep
const HALLOWEEN_WINDOW: DateWindow = { from: { month: 10, day: 17 }, to: { month: 11, day: 1 } }; // 31 Oct

const noneChoice = { id: "none", label: "Brak", src: null } as const;

export const CHARACTER_CHOICES = [
  noneChoice,
  {
    id: "balwanek",
    label: "Bałwanek",
    src: "/characters/balwanek.webp",
    contentLeft: 298 / 1024,
    contentRight: 296 / 1024,
    window: WINTER_WINDOW,
  },
  {
    id: "mikolaj",
    label: "Mikołaj",
    src: "/characters/mikolaj.webp",
    contentLeft: 376 / 1024,
    contentRight: 376 / 1024,
    window: CHRISTMAS_WINDOW,
  },
  {
    id: "renifer",
    label: "Renifer",
    src: "/characters/renifer.webp",
    contentLeft: 258 / 1024,
    contentRight: 258 / 1024,
    window: CHRISTMAS_WINDOW,
  },
  {
    id: "pingwin",
    label: "Pingwin",
    src: "/characters/pingwin.webp",
    contentLeft: 298 / 1024,
    contentRight: 298 / 1024,
    window: WINTER_WINDOW,
  },
  {
    id: "niedzwiedz-polarny",
    label: "Niedźwiedź polarny",
    src: "/characters/niedzwiedz-polarny.webp",
    contentLeft: 202 / 1024,
    contentRight: 202 / 1024,
    window: WINTER_WINDOW,
  },
  {
    id: "bocian",
    label: "Bocian",
    src: "/characters/bocian.webp",
    contentLeft: 274 / 1024,
    contentRight: 274 / 1024,
    window: SPRING_WINDOW,
  },
  {
    id: "motyl",
    label: "Motyl",
    src: "/characters/motyl.webp",
    contentLeft: 162 / 1024,
    contentRight: 160 / 1024,
    window: SPRING_WINDOW,
  },
  {
    id: "pszczolka",
    label: "Pszczółka",
    src: "/characters/pszczolka.webp",
    contentLeft: 158 / 1024,
    contentRight: 158 / 1024,
    window: SPRING_WINDOW,
  },
  {
    id: "biedronka",
    label: "Biedronka",
    src: "/characters/biedronka.webp",
    contentLeft: 170 / 1024,
    contentRight: 170 / 1024,
    window: SUMMER_WINDOW,
  },
  {
    id: "krab",
    label: "Krab",
    src: "/characters/krab.webp",
    contentLeft: 136 / 1024,
    contentRight: 136 / 1024,
    window: SUMMER_WINDOW,
  },
  {
    id: "jez",
    label: "Jeż",
    src: "/characters/jez.webp",
    contentLeft: 138 / 1024,
    contentRight: 138 / 1024,
    window: AUTUMN_WINDOW,
  },
  {
    id: "lis",
    label: "Lis",
    src: "/characters/lis.webp",
    contentLeft: 172 / 1024,
    contentRight: 172 / 1024,
    window: AUTUMN_WINDOW,
  },
  {
    id: "wiewiorka",
    label: "Wiewiórka",
    src: "/characters/wiewiorka.webp",
    contentLeft: 192 / 1024,
    contentRight: 192 / 1024,
    window: AUTUMN_WINDOW,
  },
  {
    id: "babcia",
    label: "Babcia",
    src: "/characters/babcia.webp",
    contentLeft: 370 / 1024,
    contentRight: 368 / 1024,
    window: GRANDPARENTS_DAY_WINDOW,
  },
  {
    id: "dziadek",
    label: "Dziadek",
    src: "/characters/dziadek.webp",
    contentLeft: 356 / 1024,
    contentRight: 356 / 1024,
    window: GRANDPARENTS_DAY_WINDOW,
  },
  {
    id: "mis",
    label: "Miś",
    src: "/characters/mis.webp",
    contentLeft: 272 / 1024,
    contentRight: 270 / 1024,
    window: [VALENTINES_WINDOW, TEDDY_BEAR_DAY_WINDOW],
  },
  {
    id: "amorek",
    label: "Amorek",
    src: "/characters/amorek.webp",
    contentLeft: 292 / 1024,
    contentRight: 290 / 1024,
    window: VALENTINES_WINDOW,
  },
  {
    id: "zajaczek",
    label: "Zajączek",
    src: "/characters/zajaczek.webp",
    contentLeft: 294 / 1024,
    contentRight: 294 / 1024,
    window: EASTER_WINDOW,
  },
  {
    id: "kurczaczek",
    label: "Kurczaczek",
    src: "/characters/kurczaczek.webp",
    contentLeft: 244 / 1024,
    contentRight: 244 / 1024,
    window: EASTER_WINDOW,
  },
  {
    id: "mama",
    label: "Mama",
    src: "/characters/mama.webp",
    contentLeft: 346 / 1024,
    contentRight: 344 / 1024,
    window: MOTHERS_DAY_WINDOW,
  },
  {
    id: "mis-z-balonem",
    label: "Miś z balonem",
    src: "/characters/mis-z-balonem.webp",
    contentLeft: 302 / 1024,
    contentRight: 300 / 1024,
    window: CHILDRENS_DAY_WINDOW,
  },
  {
    id: "tata",
    label: "Tata",
    src: "/characters/tata.webp",
    contentLeft: 368 / 1024,
    contentRight: 366 / 1024,
    window: FATHERS_DAY_WINDOW,
  },
  {
    id: "sowa",
    label: "Sowa",
    src: "/characters/sowa.webp",
    contentLeft: 292 / 1024,
    contentRight: 290 / 1024,
    window: SCHOOL_START_WINDOW,
  },
  {
    id: "dziecko",
    label: "Dziecko z plecakiem",
    src: "/characters/dziecko.webp",
    contentLeft: 358 / 1024,
    contentRight: 356 / 1024,
    window: SCHOOL_START_WINDOW,
  },
  {
    id: "dziewczynka",
    label: "Dziewczynka z plecakiem",
    src: "/characters/dziewczynka.webp",
    contentLeft: 336 / 1024,
    contentRight: 334 / 1024,
    window: SCHOOL_START_WINDOW,
  },
  {
    id: "duszek",
    label: "Duszek",
    src: "/characters/duszek.webp",
    contentLeft: 246 / 1024,
    contentRight: 244 / 1024,
    window: HALLOWEEN_WINDOW,
  },
  {
    id: "nietoperz",
    label: "Nietoperz",
    src: "/characters/nietoperz.webp",
    contentLeft: 140 / 1024,
    contentRight: 140 / 1024,
    window: HALLOWEEN_WINDOW,
  },
  {
    id: "pajak",
    label: "Pająk na nitce",
    src: "/characters/pajak.webp",
    contentLeft: 288 / 1024,
    contentRight: 288 / 1024,
    window: HALLOWEEN_WINDOW,
  },
  {
    id: "dinozaur",
    label: "Dinozaur",
    src: "/characters/dinozaur.webp",
    contentLeft: 191 / 1024,
    contentRight: 212 / 1024,
  },
  {
    id: "jednorozec",
    label: "Jednorożec",
    src: "/characters/jednorozec.webp",
    contentLeft: 192 / 1024,
    contentRight: 192 / 1024,
  },
  { id: "kot", label: "Kot", src: "/characters/kot.webp", contentLeft: 208 / 1024, contentRight: 208 / 1024 },
  { id: "pies", label: "Pies", src: "/characters/pies.webp", contentLeft: 192 / 1024, contentRight: 192 / 1024 },
  {
    id: "rakieta",
    label: "Rakieta",
    src: "/characters/rakieta.webp",
    contentLeft: 333 / 1024,
    contentRight: 332 / 1024,
  },
  { id: "robot", label: "Robot", src: "/characters/robot.webp", contentLeft: 307 / 1024, contentRight: 307 / 1024 },
  {
    id: "samochodzik",
    label: "Samochodzik",
    src: "/characters/samochodzik.webp",
    contentLeft: 213 / 1024,
    contentRight: 189 / 1024,
  },
  { id: "smok", label: "Smok", src: "/characters/smok.webp", contentLeft: 192 / 1024, contentRight: 192 / 1024 },
  {
    id: "strazak",
    label: "Strażak",
    src: "/characters/strazak.webp",
    contentLeft: 322 / 1024,
    contentRight: 321 / 1024,
  },
  {
    id: "syrenka",
    label: "Syrenka",
    src: "/characters/syrenka.webp",
    contentLeft: 366 / 1024,
    contentRight: 366 / 1024,
  },
  { id: "wrozka", label: "Wróżka", src: "/characters/wrozka.webp", contentLeft: 266 / 1024, contentRight: 266 / 1024 },
] as const;

/** Empty margin before the first opaque pixel, as a fraction of the square file. Own images have none. */
export function characterContentLeft(id: string): number {
  const row = CHARACTER_CHOICES.find((option) => option.id === id);
  if (row === undefined || !("contentLeft" in row)) {
    return 0;
  }
  return row.contentLeft;
}

/** Empty margin after the last opaque pixel, as a fraction of the square file. Own images have none. */
export function characterContentRight(id: string): number {
  const row = CHARACTER_CHOICES.find((option) => option.id === id);
  if (row === undefined || !("contentRight" in row)) {
    return 0;
  }
  return row.contentRight;
}

/**
 * The rows of the pick list on `today`: a character with a window is offered only inside it, except the one that
 * is `selected` (a saved favourite or last-used one stays on the list). `separatorAfter` is the id of the last
 * seasonal row shown, where the list draws a line, or null when none is shown. The catalog itself does not depend
 * on the date, so a saved seasonal character is never replaced by "Brak".
 */
export function characterPickRowsOn(
  today: Date,
  selected: string,
): { rows: readonly (typeof CHARACTER_CHOICES)[number][]; separatorAfter: string | null } {
  const rows = CHARACTER_CHOICES.filter(
    (row) => !("window" in row) || row.id === selected || inAnyWindow(row.window, today),
  );
  const seasonal = rows.filter((row) => "window" in row);
  return { rows, separatorAfter: seasonal.length === 0 ? null : seasonal[seasonal.length - 1].id };
}

export function characterSheetSrc(id: string): string | null {
  const row = CHARACTER_CHOICES.find((option) => option.id === id);
  if (row === undefined) {
    return null;
  }
  return row.src;
}

export function characterRow(id: string): (typeof CHARACTER_CHOICES)[number] {
  const match = CHARACTER_CHOICES.find((option) => option.id === id);
  if (match !== undefined) {
    return match;
  }

  const none = CHARACTER_CHOICES.find((option) => option.id === "none");
  if (none !== undefined) {
    return none;
  }

  return noneChoice;
}

export type CharacterChoice = (typeof CHARACTER_CHOICES)[number]["id"];

/** A parent photo. It is allowed on a profile and in last-used, and it is not a catalog file. */
export const OWN_IMAGE_ID = "wlasne" as const;

export const OWN_IMAGE_LABEL = "Własny obrazek";

export type SheetCharacterId = CharacterChoice | typeof OWN_IMAGE_ID;

export const ALLOWED_CHARACTER_IDS: readonly string[] = [...CHARACTER_CHOICES.map((option) => option.id), OWN_IMAGE_ID];

/** A catalog id, or `wlasne`. Anything else, including a data URL, falls back to "none". */
export function characterChoice(value: string): SheetCharacterId {
  if (value === OWN_IMAGE_ID) {
    return OWN_IMAGE_ID;
  }

  const match = CHARACTER_CHOICES.find((option) => option.id === value);
  if (match === undefined) {
    return "none";
  }
  return match.id;
}
