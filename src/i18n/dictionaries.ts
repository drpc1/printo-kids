import type { LanguageId } from "./languages.ts";
import { de } from "./messages/de.ts";
import { en } from "./messages/en.ts";
import { es } from "./messages/es.ts";
import { fr } from "./messages/fr.ts";
import { pl, type Messages } from "./messages/pl.ts";
import { pt } from "./messages/pt.ts";

// One dictionary per language of the registry: a language without one does not compile.
export const MESSAGES = { pl, en, de, es, pt, fr } satisfies Record<LanguageId, Messages>;

// `#dictionaries` on the server, in tests and in scripts (package.json `imports`). The browser gets
// dictionaries.browser.ts instead, so no dictionary is in its JavaScript.
export function dictionaryOf(language: LanguageId): Messages {
  return MESSAGES[language];
}
