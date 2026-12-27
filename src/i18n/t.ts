import { languageTag, type LanguageId } from "./languages.ts";
import { formatMessage, messageOf, type MessageArgs, type MessageParams } from "./message.ts";
import { de } from "./messages/de.ts";
import { en } from "./messages/en.ts";
import { es } from "./messages/es.ts";
import { pl, type MessageKey, type Messages } from "./messages/pl.ts";

// One dictionary per language of the registry: a language without one does not compile.
export const MESSAGES = { pl, en, de, es } satisfies Record<LanguageId, Messages>;

// Text under `key` in `language`, with {name} parameters filled in; a plural text picks its form by params.count.
// The parameters come from the Polish text of the key, so a missing one does not compile.
export function t<K extends MessageKey>(language: LanguageId, key: K, ...args: MessageArgs<(typeof pl)[K]>): string {
  const messages: Messages = MESSAGES[language];
  const params: MessageParams | undefined = args[0];
  return formatMessage(languageTag(language), messageOf(messages, key), params);
}

/** A key of a text without {parameters}: data that holds a key to translate later is typed with it. */
export type PlainMessageKey = {
  [K in MessageKey]: MessageArgs<(typeof pl)[K]> extends [params?: undefined] ? K : never;
}[MessageKey];
