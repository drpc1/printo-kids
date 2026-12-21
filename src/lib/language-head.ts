import { DEFAULT_LANGUAGE, LANGUAGES, type Language, type LanguageId } from "../i18n/languages.ts";
import { localizedPath } from "../i18n/paths.ts";

export interface LanguageHead {
  // The `<html lang>` tag of the page's language.
  readonly lang: string;
  readonly canonical: string;
  // One per available language, then x-default on the Polish page.
  readonly alternates: readonly { readonly hreflang: string; readonly href: string }[];
}

// What `<head>` says about the languages of the page at `rest` (the address without its language prefix).
export function languageHead(
  language: LanguageId,
  rest: string,
  origin: string,
  available: readonly Language[],
): LanguageHead {
  const tag = LANGUAGES.find((entry) => entry.id === language)?.tag ?? language;
  return {
    lang: tag,
    canonical: origin + localizedPath(language, rest),
    alternates: [
      ...available.map((entry) => ({ hreflang: entry.hreflang, href: origin + localizedPath(entry.id, rest) })),
      { hreflang: "x-default", href: origin + localizedPath(DEFAULT_LANGUAGE, rest) },
    ],
  };
}
