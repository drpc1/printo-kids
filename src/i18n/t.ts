import { LANGUAGES, type LanguageId } from "./languages.ts";
import { formatMessage, type MessageArgs, type MessageParams } from "./message.ts";
import { en } from "./messages/en.ts";
import { pl, type MessageKey, type Messages } from "./messages/pl.ts";

// One dictionary per language of the registry: a language without one does not compile.
export const MESSAGES = { pl, en } satisfies Record<LanguageId, Messages>;

function tagOf(language: LanguageId): string {
  return LANGUAGES.find((entry) => entry.id === language)?.tag ?? language;
}

// Text under `key` in `language`, with {name} parameters filled in; a plural text picks its form by params.count.
// The parameters come from the Polish text of the key, so a missing one does not compile.
export function t<K extends MessageKey>(language: LanguageId, key: K, ...args: MessageArgs<(typeof pl)[K]>): string {
  const messages: Messages = MESSAGES[language];
  const params: MessageParams | undefined = args[0];
  return formatMessage(tagOf(language), messages[key], params);
}
