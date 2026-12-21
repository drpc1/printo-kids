import type { Dictionary, PluralForms } from "../message.ts";

// Polish is the source of keys: every other dictionary has exactly these keys (type Messages).
// Values are the texts the pages show today; e2e tests look for them.
export const pl = {
  "footer.howItWorks": "Jak to działa",
  "footer.feedback": "Podziel się opinią",
  // The component puts a space before it.
  "footer.opensInNewTab": "(otwiera się w nowej karcie)",
  "nav.allCards": "Wszystkie karty",
  "play.readInstruction": "Przeczytaj polecenie",
  "language.switchLabel": "Język",
} as const satisfies Dictionary;

export type Messages = {
  readonly [K in keyof typeof pl]: (typeof pl)[K] extends string ? string : PluralForms;
};

export type MessageKey = keyof Messages;
