import { LANGUAGES, type LanguageId } from "./languages.ts";
import { formatMessage, type MessageParams } from "./message.ts";
import { en } from "./messages/en.ts";
import { pl, type MessageKey, type Messages } from "./messages/pl.ts";

// One dictionary per language of the registry: a language without one does not compile.
export const MESSAGES = { pl, en } satisfies Record<LanguageId, Messages>;

function tagOf(language: LanguageId): string {
  return LANGUAGES.find((entry) => entry.id === language)?.tag ?? language;
}

// Text under `key` in `language`, with {name} parameters filled in; a plural text picks its form by params.count.
export function t(language: LanguageId, key: MessageKey, params?: MessageParams): string {
  const messages: Messages = MESSAGES[language];
  return formatMessage(tagOf(language), messages[key], params);
}
