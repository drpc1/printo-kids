import { PRODUCTION_HOSTNAME } from "../lib/production-host.ts";

interface LanguageEntry {
  readonly id: string;
  // BCP 47 tag for Intl (plural rules) and <html lang>.
  readonly tag: string;
  readonly hreflang: string;
  // Name of the language in that language, as the switcher shows it.
  readonly nativeName: string;
  // The short name of the country of the variant the version is written in; the switcher shows it in parentheses.
  readonly countryShort: string;
  // A language in preparation works locally, in e2e and on staging, but not on the production host.
  readonly inProduction: boolean;
}

export const LANGUAGES = [
  { id: "pl", tag: "pl", hreflang: "pl", nativeName: "Polski", countryShort: "PL", inProduction: true },
  {
    id: "en",
    tag: "en-GB",
    hreflang: "en",
    nativeName: "English",
    countryShort: "UK",
    inProduction: true,
  },
  { id: "de", tag: "de-DE", hreflang: "de", nativeName: "Deutsch", countryShort: "DE", inProduction: false },
  { id: "es", tag: "es-ES", hreflang: "es", nativeName: "Español", countryShort: "ES", inProduction: false },
  { id: "pt", tag: "pt-PT", hreflang: "pt", nativeName: "Português", countryShort: "PT", inProduction: false },
  { id: "fr", tag: "fr-FR", hreflang: "fr", nativeName: "Français", countryShort: "FR", inProduction: false },
] as const satisfies readonly LanguageEntry[];

export type Language = (typeof LANGUAGES)[number];

export type LanguageId = Language["id"];

export const DEFAULT_LANGUAGE: LanguageId = "pl";

export function isLanguageId(value: unknown): value is LanguageId {
  return LANGUAGES.some((language) => language.id === value);
}

// The BCP 47 tag of a language of the registry, for Intl (sorting, lists, plural rules).
export function languageTag(language: LanguageId): string {
  return LANGUAGES.find((entry) => entry.id === language)?.tag ?? language;
}

// The rule of a language in preparation, apart from the registry: the tests check it on made-up entries, so they do not
// depend on which languages are in preparation today.
export function languagesOn<T extends Pick<LanguageEntry, "inProduction">>(
  hostname: string,
  registry: readonly T[],
): readonly T[] {
  if (hostname !== PRODUCTION_HOSTNAME) return registry;
  return registry.filter((language) => language.inProduction);
}

export function availableLanguages(hostname: string): readonly Language[] {
  return languagesOn<Language>(hostname, LANGUAGES);
}

// The language of a `<html lang>` tag ("en-GB" → "en"); tags compare without case, as BCP 47 says. An unknown tag
// (or none) is the default language.
export function languageOfTag(tag: string): LanguageId {
  const wanted = tag.toLowerCase();
  return LANGUAGES.find((language) => language.tag.toLowerCase() === wanted)?.id ?? DEFAULT_LANGUAGE;
}
