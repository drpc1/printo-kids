import { DEFAULT_LANGUAGE, LANGUAGES, type Language, type LanguageId } from "../i18n/languages.ts";

export type LanguagePath =
  | {
      readonly language: LanguageId;
      // The address without the language prefix: the page that serves it.
      readonly rest: string;
      readonly prefixed: boolean;
    }
  | { readonly notFound: true };

/**
 * The language of an address. `/<language>/…` of an available language is that page in that language; a language of
 * the registry that is not available on this host (one in preparation, on production) is not found. Any other address, an unknown
 * first segment included, is the Polish alias of itself.
 */
export function parseLanguagePath(pathname: string, available: readonly Language[]): LanguagePath {
  const segment = pathname.split("/")[1];
  const known = LANGUAGES.find((language) => language.id === segment);
  if (known === undefined) {
    return { language: DEFAULT_LANGUAGE, rest: pathname, prefixed: false };
  }
  if (!available.some((language) => language.id === known.id)) {
    return { notFound: true };
  }
  const rest = pathname.slice(known.id.length + 1);
  return { language: known.id, rest: rest === "" ? "/" : rest, prefixed: true };
}
