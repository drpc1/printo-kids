import { useState } from "react";
import { languageOfTag, type LanguageId } from "@/i18n/languages";

/**
 * The language of the page, from the `<html lang>` the server wrote: islands need no prop for it. Every island is
 * client:only, so the document is there on the first render. An unknown tag is the default language.
 */
export function useLanguage(): LanguageId {
  const [language] = useState(() => languageOfTag(document.documentElement.lang));
  return language;
}
