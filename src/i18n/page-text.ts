import { languageTag, type LanguageId } from "./languages.ts";
import { formatMessage, messageOf, type MessageArgs, type MessageParams } from "./message.ts";
import { dePages } from "./messages/de-pages.ts";
import { enPages } from "./messages/en-pages.ts";
import { esPages } from "./messages/es-pages.ts";
import { frPages } from "./messages/fr-pages.ts";
import { plPages, type PageMessageKey, type PageMessages } from "./messages/pl-pages.ts";
import { ptPages } from "./messages/pt-pages.ts";

// One page dictionary per language of the registry: a language without one does not compile.
export const PAGE_MESSAGES = {
  pl: plPages,
  en: enPages,
  de: dePages,
  es: esPages,
  pt: ptPages,
  fr: frPages,
} satisfies Record<LanguageId, PageMessages>;

// t() for the page dictionary: a text only `.astro` markup reads on the server (descriptions, "Jak to działa").
// Islands, hooks and lib modules do not import this file (depcruise `page-texts-only-on-server`), so these texts stay
// out of the browser's bundle; a `<script>` in an `.astro` file must not import it either.
export function pageText<K extends PageMessageKey>(
  language: LanguageId,
  key: K,
  ...args: MessageArgs<(typeof plPages)[K]>
): string {
  const messages: PageMessages = PAGE_MESSAGES[language];
  const params: MessageParams | undefined = args[0];
  return formatMessage(languageTag(language), messageOf(messages, key), params);
}
