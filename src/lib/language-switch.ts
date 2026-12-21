import type { Language, LanguageId } from "../i18n/languages.ts";
import { localizedPath } from "../i18n/paths.ts";
import { parseLanguagePath } from "./language-route.ts";

export interface LanguageSwitchTarget {
  // The other language, the one the switch names and moves to.
  readonly language: Language;
  readonly href: string;
}

/**
 * Where the language switch of a page in `current` leads: the same page, query kept, in the other available language.
 * A host that serves one language (production while English is in preparation) has no switch: null. With a third
 * language (S-73) the switch becomes a list; until then the first other language is the one.
 */
export function languageSwitchTarget(
  current: LanguageId,
  pathname: string,
  search: string,
  available: readonly Language[],
): LanguageSwitchTarget | null {
  const other = available.find((language) => language.id !== current);
  if (other === undefined) return null;
  const route = parseLanguagePath(pathname, available);
  // A page that does not exist in any language has nothing to switch to.
  if ("notFound" in route) return null;
  return { language: other, href: localizedPath(other.id, route.rest) + search };
}
