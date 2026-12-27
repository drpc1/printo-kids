import type { Language, LanguageId } from "../i18n/languages.ts";
import { localizedPath } from "../i18n/paths.ts";
import { parseLanguagePath } from "./language-route.ts";

export interface LanguageSwitchTarget {
  readonly language: Language;
  // The same page in that language.
  readonly href: string;
}

/**
 * What the language switch of a page in `current` lists: every available language with the same page in it, query kept,
 * in the alphabetical order of their own names, the same on every page. The language of the page is on the list too, so
 * a parent who remembered another one can choose it for good. Nothing to choose from (a host that serves only this
 * language) or a page that does not exist gives an empty list: no switch.
 */
export function languageSwitchTargets(
  current: LanguageId,
  pathname: string,
  search: string,
  available: readonly Language[],
): readonly LanguageSwitchTarget[] {
  if (!available.some((language) => language.id !== current)) return [];
  const route = parseLanguagePath(pathname, available);
  if ("notFound" in route) return [];
  return available
    .toSorted((a, b) => a.nativeName.localeCompare(b.nativeName, "en"))
    .map((language) => ({ language, href: localizedPath(language.id, route.rest) + search }));
}
