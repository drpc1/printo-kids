import { dictionaryOf } from "#dictionaries";
import { languageTag, type LanguageId } from "./languages.ts";
import { formatMessage, messageOf, type MessageArgs, type MessageParams } from "./message.ts";
import type { MessageKey, Messages, pl } from "./messages/pl.ts";

// Text under `key` in `language`, with {name} parameters filled in; a plural text picks its form by params.count.
// The parameters come from the Polish text of the key, so a missing one does not compile.
// In the browser only the language of the page has a dictionary (dictionaries.browser.ts); any other one throws.
export function t<K extends MessageKey>(language: LanguageId, key: K, ...args: MessageArgs<(typeof pl)[K]>): string {
  const messages: Messages = dictionaryOf(language);
  const params: MessageParams | undefined = args[0];
  return formatMessage(languageTag(language), messageOf(messages, key), params);
}

/** A key of a text without {parameters}: data that holds a key to translate later is typed with it. */
export type PlainMessageKey = {
  [K in MessageKey]: MessageArgs<(typeof pl)[K]> extends [params?: undefined] ? K : never;
}[MessageKey];
