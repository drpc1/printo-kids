import type { LanguageId } from "./languages.ts";
import type { Messages } from "./messages/pl.ts";

/** The texts of one language that Layout.astro writes into the page. */
export interface PageTexts {
  readonly language: LanguageId;
  readonly messages: Messages;
}

declare global {
  var printoKidsTexts: PageTexts | undefined;
}

// `#dictionaries` in the browser: a page carries the dictionary of its own language only, so asking for another one
// is a mistake in the code and throws, instead of showing a text in the wrong language.
export function dictionaryOf(language: LanguageId): Messages {
  const texts = globalThis.printoKidsTexts;
  if (texts?.language !== language) {
    throw new Error(`This page has no dictionary of "${language}" (it has: ${texts?.language ?? "none"})`);
  }
  return texts.messages;
}
