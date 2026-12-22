import { languageTag, type LanguageId } from "../i18n/languages.ts";
import type { MessageKey } from "../i18n/messages/pl.ts";
import { t } from "../i18n/t.ts";

/**
 * What a card practises ("Co dziś ćwiczymy?"). The label is a dictionary key; the catalog chips and the tags on a
 * thumbnail follow the alphabet of the page's language (`cardSkills`), so the order of this list is only the order
 * of `CardKind.skills`. A skill fits a card when a parent would not be surprised to find it there (a clock is not
 * "Liczby"). Not to be confused with card kind id `liczby` ("Labirynt liczbowy").
 */
export const CARD_SKILLS = [
  { id: "czas-pieniadze", labelKey: "skill.czas-pieniadze" },
  { id: "liczby", labelKey: "skill.liczby" },
  { id: "logika", labelKey: "skill.logika" },
  { id: "rysowanie", labelKey: "skill.rysowanie" },
  { id: "spostrzegawczosc", labelKey: "skill.spostrzegawczosc" },
] as const satisfies readonly { id: string; labelKey: MessageKey }[];

export type CardSkillId = (typeof CARD_SKILLS)[number]["id"];

export interface CardKind {
  id: string;
  /** The catalog title, `card.<id>.title`; the page shows it with `cardTitle(language, id)`. */
  titleKey: MessageKey;
  href: string;
  thumbnail: string;
  /** One or two skills, in the order of `CARD_SKILLS`. */
  skills: readonly CardSkillId[];
  /**
   * The child can also solve this card on the screen ("Rozwiąż na ekranie"). Shown as the "Interaktywna" tag and kept by
   * the "Interaktywne karty" switch. Not a skill: it does not count toward the one or two skills of a card.
   * A card gets it in the same change that deploys its game view.
   */
  onScreen?: true;
  /** Two or three sentences for the "Jak to działa" page, `card.<id>.description`: what the child does and what is on the sheet. */
  descriptionKey: MessageKey;
}

/** Kept in Polish title order for reading; the catalog sorts by the title in the page's language (`cardsInCatalogOrder`). */
export const CARD_KINDS = [
  {
    id: "cienie",
    titleKey: "card.cienie.title",
    descriptionKey: "card.cienie.description",
    href: "/shadows",
    thumbnail: "/thumbnails/cienie.svg",
    skills: ["spostrzegawczosc"],
    onScreen: true,
  },
  {
    id: "dyktando",
    titleKey: "card.dyktando.title",
    descriptionKey: "card.dyktando.description",
    href: "/dictation",
    thumbnail: "/thumbnails/dyktando.svg",
    skills: ["rysowanie"],
  },
  {
    id: "kodowanie",
    titleKey: "card.kodowanie.title",
    descriptionKey: "card.kodowanie.description",
    href: "/coding",
    thumbnail: "/thumbnails/kodowanie.svg",
    skills: ["logika"],
    onScreen: true,
  },
  {
    id: "krzyzowka",
    titleKey: "card.krzyzowka.title",
    descriptionKey: "card.krzyzowka.description",
    href: "/math-crossword",
    thumbnail: "/thumbnails/krzyzowka.svg",
    skills: ["liczby"],
    onScreen: true,
  },
  {
    id: "pieniadze",
    titleKey: "card.pieniadze.title",
    descriptionKey: "card.pieniadze.description",
    href: "/money",
    thumbnail: "/thumbnails/pieniadze.svg",
    skills: ["czas-pieniadze", "liczby"],
    onScreen: true,
  },
  {
    id: "niepasuje",
    titleKey: "card.niepasuje.title",
    descriptionKey: "card.niepasuje.description",
    href: "/odd-one-out",
    thumbnail: "/thumbnails/niepasuje.svg",
    skills: ["logika", "spostrzegawczosc"],
    onScreen: true,
  },
  {
    id: "labirynt",
    titleKey: "card.labirynt.title",
    descriptionKey: "card.labirynt.description",
    href: "/maze",
    thumbnail: "/thumbnails/labirynt.svg",
    skills: ["logika", "rysowanie"],
  },
  {
    id: "liczby",
    titleKey: "card.liczby.title",
    descriptionKey: "card.liczby.description",
    href: "/number-maze",
    thumbnail: "/thumbnails/liczby.svg",
    skills: ["liczby"],
    onScreen: true,
  },
  {
    id: "nonogram",
    titleKey: "card.nonogram.title",
    descriptionKey: "card.nonogram.description",
    href: "/nonogram",
    thumbnail: "/thumbnails/nonogram.svg",
    skills: ["logika"],
  },
  {
    id: "odnajmniejszego",
    titleKey: "card.odnajmniejszego.title",
    descriptionKey: "card.odnajmniejszego.description",
    href: "/size-order",
    thumbnail: "/thumbnails/odnajmniejszego.svg",
    skills: ["spostrzegawczosc"],
    onScreen: true,
  },
  {
    id: "sekwencje",
    titleKey: "card.sekwencje.title",
    descriptionKey: "card.sekwencje.description",
    href: "/sequences",
    thumbnail: "/thumbnails/sekwencje.svg",
    skills: ["logika"],
    onScreen: true,
  },
  {
    id: "kopiuj",
    titleKey: "card.kopiuj.title",
    descriptionKey: "card.kopiuj.description",
    href: "/copy-drawing",
    thumbnail: "/thumbnails/kopiuj.svg",
    skills: ["rysowanie", "spostrzegawczosc"],
  },
  {
    id: "sudoku",
    titleKey: "card.sudoku.title",
    descriptionKey: "card.sudoku.description",
    href: "/sudoku",
    thumbnail: "/thumbnails/sudoku.svg",
    skills: ["logika"],
    onScreen: true,
  },
  {
    id: "symetria",
    titleKey: "card.symetria.title",
    descriptionKey: "card.symetria.description",
    href: "/symmetry",
    thumbnail: "/thumbnails/symetria.svg",
    skills: ["rysowanie", "spostrzegawczosc"],
  },
  {
    id: "szlaczki",
    titleKey: "card.szlaczki.title",
    descriptionKey: "card.szlaczki.description",
    href: "/patterns",
    thumbnail: "/thumbnails/szlaczki.svg",
    skills: ["rysowanie"],
  },
  {
    id: "zegar",
    titleKey: "card.zegar.title",
    descriptionKey: "card.zegar.description",
    href: "/clock",
    thumbnail: "/thumbnails/zegar.svg",
    skills: ["czas-pieniadze"],
    onScreen: true,
  },
] as const satisfies readonly CardKind[];

/** The ids of the catalog, as a union: what `CARD_ENGINES` and the card settings are keyed by. */
export type CardKindId = (typeof CARD_KINDS)[number]["id"];

type CatalogCard = (typeof CARD_KINDS)[number];

/** Every card, sorted by its title in the alphabet of `language`. */
export function cardsInCatalogOrder(language: LanguageId): CatalogCard[] {
  const tag = languageTag(language);
  return [...CARD_KINDS].sort((left, right) =>
    t(language, left.titleKey).localeCompare(t(language, right.titleKey), tag),
  );
}

function kindOf(id: CardKind["id"]): CatalogCard {
  const kind = CARD_KINDS.find((candidate) => candidate.id === id);
  if (!kind) {
    throw new Error(`Unknown card kind: ${id}`);
  }
  return kind;
}

export function cardTitle(language: LanguageId, id: CardKind["id"]): string {
  return t(language, kindOf(id).titleKey);
}

export function cardPageTitle(language: LanguageId, id: CardKind["id"]): string {
  return t(language, "page.cardTitle", { title: cardTitle(language, id) });
}

/** The sentence under the heading of a card page ("Wygeneruj labirynt i wydrukuj go na kartce A4."). */
export function cardPageDescription(language: LanguageId, id: CardKindId): string {
  return t(language, `page.${id}.description`);
}

/** The skills with their labels in `language`, in the order of the catalog chips: alphabetical in that language. */
export function cardSkills(language: LanguageId): { id: CardSkillId; label: string }[] {
  const tag = languageTag(language);
  return CARD_SKILLS.map((skill) => ({ id: skill.id, label: t(language, skill.labelKey) })).sort((left, right) =>
    left.label.localeCompare(right.label, tag),
  );
}

/** Labels of the skills of a card in `language`, in the order of the catalog chips. */
export function cardSkillLabels(language: LanguageId, kind: Pick<CardKind, "skills">): string[] {
  return cardSkills(language)
    .filter((skill) => kind.skills.includes(skill.id))
    .map((skill) => skill.label);
}

/** Keys of the on-screen mark: the tag on a thumbnail and the switch above the catalog. Neither is a skill. */
export const ON_SCREEN_TAG = "catalog.onScreenTag" satisfies MessageKey;
export const ON_SCREEN_SWITCH = "catalog.onScreenSwitch" satisfies MessageKey;

/** The cards the child can solve on the screen, in catalog order. */
export function cardsOnScreen(language: LanguageId): CatalogCard[] {
  return cardsInCatalogOrder(language).filter((kind) => "onScreen" in kind);
}
