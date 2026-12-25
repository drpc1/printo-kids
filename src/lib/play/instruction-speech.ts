import type { LanguageId } from "../../i18n/languages.ts";
import { t, type PlainMessageKey } from "../../i18n/t.ts";

/** What the speaker of a game view reads (`speech` of `PlayShell`). */
export interface InstructionSpeechSource {
  text: string;
  /** The language of `text`; the voice is picked for it. */
  language: LanguageId;
  /** The key of the card: a new card stops the reading. */
  key: string;
}

/**
 * The instruction of a card for the speaker (GitHub 683), from one source: the sentence under `messageKey` and the
 * language it is written in always go together, so a voice never reads a sentence of another language.
 */
export function instructionSpeech(
  language: LanguageId,
  messageKey: PlainMessageKey,
  cardKey: string,
): InstructionSpeechSource {
  return { text: t(language, messageKey), language, key: cardKey };
}
