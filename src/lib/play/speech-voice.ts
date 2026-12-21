import { LANGUAGES, type LanguageId } from "../../i18n/languages.ts";

/** The part of a browser `SpeechSynthesisVoice` the choice reads; a plain object in tests. */
export interface VoiceLike {
  lang: string;
  localService: boolean;
  name: string;
  voiceURI: string;
}

/** The subtags of a voice's or a language's tag, in lower case: "pl_PL" (Android) and "PL-pl" give `["pl", "pl"]`. */
function subtags(tag: string): string[] {
  return tag.replace(/_/g, "-").toLowerCase().split("-");
}

/**
 * Voices known by name to be a woman's or a man's, per language. The browser does not say a voice's gender, so the
 * name is all there is. Polish: Paulina and Adam on Windows (Adam comes first in the list), Zosia on Apple, Zofia,
 * Agnieszka and Marek among the online voices, "Google polski" in Chrome, and the Ivona-style names some devices
 * install. English is a minimal British list (Libby, Sonia and Ryan online on Windows, Hazel and George on Windows,
 * Serena and Daniel on Apple, the two "Google UK English" voices in Chrome); S-72 extends it.
 */
const GENDER_NAMES: Record<LanguageId, { female: RegExp; male: RegExp }> = {
  pl: {
    female: /\b(paulina|zosia|zofia|agnieszka|ewa|maja|agata|google polski)\b/i,
    male: /\b(adam|marek|krzysztof|jacek|jan)\b/i,
  },
  en: {
    female: /\b(libby|sonia|hazel|serena|google uk english female)\b/i,
    male: /\b(ryan|george|daniel|google uk english male)\b/i,
  },
};

/** 0 for a woman's voice, 1 for a voice of unknown gender, 2 for a man's voice. */
function genderRank(voice: VoiceLike, language: LanguageId): number {
  const names = GENDER_NAMES[language];
  if (names.female.test(voice.name)) {
    return 0;
  }
  return names.male.test(voice.name) ? 2 : 1;
}

/**
 * The voice the speaker reads an instruction in `language` with (GitHub 683): a voice of that language that runs on
 * the device first, then one that runs on the browser's service, none otherwise (the speaker is then not shown). A
 * voice is of the language when the first subtag of its `lang` is the language's ("pl-PL" and "pl_PL" for `pl`, any
 * "en-*" for `en`). Within the pool the order is:
 *
 * 1. the region of the language's tag ("en-GB" for `en`) before any other region; `pl` has no region, so every Polish
 *    voice ties here;
 * 2. a woman's voice, then one whose gender is unknown, then a man's;
 * 3. the first of the list.
 *
 * So a British man's voice wins over an American woman's, but never moves the choice from the device to the service:
 * where the device runs a voice of the language, a network voice is never picked, whatever its region or gender.
 */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], language: LanguageId): V | null {
  const wanted = subtags(LANGUAGES.find((entry) => entry.id === language)?.tag ?? language);
  const primary = wanted[0];
  const region = wanted.at(1);
  const ofLanguage = voices.filter((voice) => subtags(voice.lang)[0] === primary);
  const local = ofLanguage.filter((voice) => voice.localService);
  const pool = local.length > 0 ? local : ofLanguage;
  const rank = (voice: V): number =>
    (region === undefined || subtags(voice.lang).at(1) === region ? 0 : 3) + genderRank(voice, language);
  let best: V | null = null;
  for (const voice of pool) {
    if (best === null || rank(voice) < rank(best)) {
      best = voice;
    }
  }
  return best;
}
