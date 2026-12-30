/**
 * The everyday objects of the "Który nie pasuje" category rule: 60 things in six categories, each shown by one card
 * drawing (`drawings/catalog.ts`). "Od najmniejszego" draws from them too. Forty use a drawing the catalog already had,
 * the other twenty were drawn for them (`drawings/icon-pictures.data.ts`).
 */
export type IconCategory = "zwierzeta" | "jedzenie" | "przyroda" | "kosmos" | "budowle" | "ubrania";

export interface Icon {
  id: string;
  /** For tests and comments only; the card never shows a name. */
  name: string;
  category: IconCategory;
  /** Id of the card drawing that shows the object. */
  drawing: string;
}

export const ICON_CATEGORIES: readonly IconCategory[] = [
  "zwierzeta",
  "jedzenie",
  "przyroda",
  "kosmos",
  "budowle",
  "ubrania",
];

export const ICON_CATEGORY_NAMES: Record<IconCategory, string> = {
  zwierzeta: "Zwierzęta",
  jedzenie: "Jedzenie",
  przyroda: "Przyroda",
  kosmos: "Kosmos i maszyny",
  budowle: "Domy i budowle",
  ubrania: "Ubrania",
};

/** Every icon, category by category in `ICON_CATEGORIES` order. */
export const ICONS: readonly Icon[] = [
  { id: "kot", name: "kot", category: "zwierzeta", drawing: "koty-1" },
  { id: "ryba", name: "ryba", category: "zwierzeta", drawing: "ryby-tropikalne-2" },
  { id: "zolw", name: "żółw", category: "zwierzeta", drawing: "morskie-wydluzone-4" },
  { id: "krolik", name: "królik", category: "zwierzeta", drawing: "zwierzeta-farma-8" },
  { id: "kaczka", name: "kaczka", category: "zwierzeta", drawing: "zwierzeta-farma-5" },
  { id: "pies", name: "pies", category: "zwierzeta", drawing: "psy-1" },
  { id: "krowa", name: "krowa", category: "zwierzeta", drawing: "zwierzeta-farma-1" },
  { id: "slon", name: "słoń", category: "zwierzeta", drawing: "safari-2" },
  { id: "pszczola", name: "pszczoła", category: "zwierzeta", drawing: "chrzaszcze-2" },
  { id: "biedronka", name: "biedronka", category: "zwierzeta", drawing: "chrzaszcze-1" },
  { id: "bocian", name: "bocian", category: "zwierzeta", drawing: "bociany-1" },
  { id: "pingwin", name: "pingwin", category: "zwierzeta", drawing: "safari-5" },

  { id: "marchewka", name: "marchewka", category: "jedzenie", drawing: "marchewka-2" },
  { id: "lody", name: "lody", category: "jedzenie", drawing: "lody-1" },
  { id: "banan", name: "banan", category: "jedzenie", drawing: "owoce-lata-3" },
  { id: "truskawka", name: "truskawka", category: "jedzenie", drawing: "owoce-lata-1" },
  { id: "arbuz", name: "arbuz", category: "jedzenie", drawing: "owoce-lata-5" },
  { id: "ser", name: "ser", category: "jedzenie", drawing: "ser-2" },
  { id: "babeczka", name: "babeczka", category: "jedzenie", drawing: "babeczka-2" },
  { id: "pizza", name: "pizza", category: "jedzenie", drawing: "pizza-2" },
  { id: "pisanka", name: "pisanka", category: "jedzenie", drawing: "pisanka-2" },

  { id: "drzewo", name: "drzewo", category: "przyroda", drawing: "drzewa-5" },
  { id: "choinka", name: "choinka", category: "przyroda", drawing: "drzewa-7" },
  { id: "szyszka", name: "szyszka", category: "przyroda", drawing: "szyszka-2" },
  { id: "zoladz", name: "żołądź", category: "przyroda", drawing: "zoladz-2" },
  { id: "slonecznik", name: "słonecznik", category: "przyroda", drawing: "slonecznik-2" },
  { id: "stokrotka", name: "stokrotka", category: "przyroda", drawing: "stokrotka-2" },
  { id: "chmura", name: "chmura", category: "przyroda", drawing: "chmura-2" },
  { id: "tulipan", name: "tulipan", category: "przyroda", drawing: "tulipan-2" },
  { id: "balwanek", name: "bałwanek", category: "przyroda", drawing: "balwanki-1" },
  { id: "platek", name: "płatek śniegu", category: "przyroda", drawing: "platek-2" },

  { id: "rakieta", name: "rakieta", category: "kosmos", drawing: "rakiety-1" },
  { id: "auto", name: "auto", category: "kosmos", drawing: "auta-1" },
  { id: "samolot", name: "samolot", category: "kosmos", drawing: "podroz-9" },
  { id: "lodka", name: "łódka", category: "kosmos", drawing: "lodki-1" },
  { id: "ufo", name: "UFO", category: "kosmos", drawing: "ufo-2" },
  { id: "traktor", name: "traktor", category: "kosmos", drawing: "traktor-2" },
  { id: "ciezarowka", name: "ciężarówka", category: "kosmos", drawing: "ciezarowka-2" },
  { id: "rower", name: "rower", category: "kosmos", drawing: "letnie-rzeczy-1" },
  { id: "planeta", name: "planeta", category: "kosmos", drawing: "planeta-2" },
  { id: "autobus", name: "autobus", category: "kosmos", drawing: "pojazdy-specjalne-2" },

  { id: "domek", name: "domek", category: "budowle", drawing: "domek-komin-2" },
  { id: "wieza", name: "wieża", category: "budowle", drawing: "wieze-2" },
  { id: "namiot", name: "namiot", category: "budowle", drawing: "podroz-6" },
  { id: "latarnia", name: "latarnia morska", category: "budowle", drawing: "latarnia-2" },
  { id: "wiezowiec", name: "wieżowiec", category: "budowle", drawing: "wiezowiec-2" },
  { id: "kosciol", name: "kościół", category: "budowle", drawing: "kosciol-2" },
  { id: "wiatrak", name: "wiatrak", category: "budowle", drawing: "wiatrak-2" },
  { id: "zamek", name: "zamek", category: "budowle", drawing: "wieze-4" },
  { id: "pagoda", name: "pagoda", category: "budowle", drawing: "pagoda-2" },
  { id: "blok", name: "blok", category: "budowle", drawing: "blok-2" },
  { id: "iglo", name: "iglo", category: "budowle", drawing: "iglo-2" },

  { id: "czapka", name: "czapka", category: "ubrania", drawing: "czapka-2" },
  { id: "rekawiczka", name: "rękawiczka", category: "ubrania", drawing: "rekawiczka-2" },
  { id: "szalik", name: "szalik", category: "ubrania", drawing: "szalik-2" },
  { id: "but", name: "but", category: "ubrania", drawing: "buty-6" },
  { id: "kalosze", name: "kalosze", category: "ubrania", drawing: "buty-4" },
  { id: "kurtka", name: "kurtka", category: "ubrania", drawing: "kurtka-2" },
  { id: "sukienka", name: "sukienka", category: "ubrania", drawing: "sukienka-2" },
  { id: "skarpetka", name: "skarpetka", category: "ubrania", drawing: "skarpeta-2" },
];

export function iconById(id: string): Icon | undefined {
  return ICONS.find((icon) => icon.id === id);
}

export function iconsOfCategory(category: IconCategory): readonly Icon[] {
  return ICONS.filter((icon) => icon.category === category);
}
