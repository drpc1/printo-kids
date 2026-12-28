import { languageTag, type LanguageId } from "../../i18n/languages.ts";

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
 * The region among the subtags: two letters or three digits after the language ("gb" of "en-GB" and "en-Latn-GB"). The
 * single letter of an extension ("en-u-ca-…") ends the search.
 */
function regionOf([, ...rest]: readonly string[]): string | undefined {
  const extension = rest.findIndex((subtag) => subtag.length === 1);
  return (extension === -1 ? rest : rest.slice(0, extension)).find((subtag) => /^(?:[a-z]{2}|\d{3})$/.test(subtag));
}

/**
 * Voices known by name to be a woman's or a man's, per language. The browser does not say a voice's gender, so the
 * name is all there is. Polish: Paulina and Adam on Windows (Adam comes first in the list), Zosia on Apple, Zofia,
 * Agnieszka and Marek among the online voices, "Google polski" in Chrome, and the Ivona-style names some devices
 * install. English: British voices first (Hazel, Susan and George on Windows; Libby, Sonia, Maisie, Ryan and Thomas
 * online; Kate, Serena, Stephanie, Martha, Daniel, Oliver and Arthur on Apple; the two "Google UK English" voices in
 * Chrome), then the common ones of other regions, which only count when the device has no British voice. German: voices
 * of Germany first (Katja, Hedda and Stefan on Windows; Seraphina, Amala, Conrad, Killian and Florian online; Anna,
 * Petra, Helena, Markus, Viktor, Yannick and Martin on Apple; "Google Deutsch" in Chrome), then the Austrian (Ingrid,
 * Michael, Jonas) and Swiss ones (Leni, Karsten, Jan). Spanish: voices of Spain first (Helena, Laura and Pablo on
 * Windows; Elvira and Alvaro online; Mónica, Marisol and Jorge on Apple; "Google español" in Chrome, a man's), then
 * the American ones (Sabina, Dalia, Paulina, Angelica, Paloma, Raul, Juan, Alonso). "Google español de Estados Unidos"
 * is a woman's voice whose name starts with the man's, so it stands on the first list checked. Names are compared
 * without accents (`genderRank`), so the lists have none. Portuguese: voices of Portugal first (Helia on Windows;
 * Raquel and Duarte online; Joana, Catarina and Joaquim on Apple), then the Brazilian ones (Maria and Daniel on Windows;
 * Francisca, Thalita and Antonio online; Luciana, Fernanda and Felipe on Apple; "Google português do Brasil", the only
 * Portuguese voice of Chrome on a computer). Edge writes "ThalitaMultilingual" in one word, so that name has no edge
 * after it. French: voices of France first (Hortense, Julie and Paul on Windows; Denise, Eloise, Vivienne, Henri and Remy
 * online; Audrey, Aurélie, Marie and Thomas on Apple; "Google français" in Chrome), then the Canadian (Sylvie, Caroline,
 * Amélie, Chantal, Antoine, Jean, Thierry, Claude, Nicolas), Belgian (Charline, Aude, Gerard) and Swiss ones (Ariane,
 * Fabrice, Guillaume). Some lists write "Hortence", and Edge writes "VivienneMultilingual" and "RemyMultilingual".
 */
const GENDER_NAMES: Record<LanguageId, { female: RegExp; male: RegExp }> = {
  pl: {
    female: /\b(paulina|zosia|zofia|agnieszka|ewa|maja|agata|google polski)\b/i,
    male: /\b(adam|marek|krzysztof|jacek|jan)\b/i,
  },
  en: {
    female:
      /\b(libby|sonia|hazel|serena|susan|maisie|kate|stephanie|martha|samantha|allison|ava|zira|aria|jenny|karen|moira|tessa|google uk english female)\b/i,
    male: /\b(ryan|george|daniel|thomas|oliver|arthur|alex|fred|david|mark|guy|google uk english male)\b/i,
  },
  de: {
    female: /\b(katja|hedda|seraphina|amala|anna|petra|helena|google deutsch|ingrid|leni)\b/i,
    male: /\b(stefan|conrad|killian|florian|markus|viktor|yannick|martin|michael|jonas|karsten|jan)\b/i,
  },
  es: {
    female:
      /\b(helena|laura|elvira|monica|marisol|sabina|dalia|paulina|angelica|paloma|google espanol de estados unidos)\b/i,
    male: /\b(pablo|alvaro|jorge|raul|juan|alonso|google espanol)\b/i,
  },
  pt: {
    female:
      /\b(?:(?:helia|raquel|joana|catarina|maria|francisca|luciana|fernanda|google portugues do brasil)\b|thalita)/i,
    male: /\b(duarte|joaquim|daniel|antonio|felipe)\b/i,
  },
  fr: {
    female:
      /\b(?:(?:horten[sc]e|julie|denise|eloise|audrey|aurelie|marie|google francais|sylvie|caroline|amelie|chantal|charline|aude|ariane)\b|vivienne)/i,
    male: /\b(?:(?:paul|henri|thomas|antoine|jean|thierry|claude|nicolas|gerard|fabrice|guillaume)\b|remy)/i,
  },
};

/** 0 for a woman's voice, 1 for a voice of unknown gender, 2 for a man's voice. */
function genderRank(voice: VoiceLike, language: LanguageId): number {
  const names = GENDER_NAMES[language];
  // Without accents: "Mónica" may come composed or decomposed, and `\b` sees no edge at an accented letter ("Álvaro").
  const name = voice.name.normalize("NFD").replace(/\p{M}/gu, "");
  if (names.female.test(name)) {
    return 0;
  }
  return names.male.test(name) ? 2 : 1;
}

/**
 * The voice the speaker reads an instruction in `language` with (GitHub 683): a voice of that language that runs on
 * the device first, then one that runs on the browser's service, none otherwise (the speaker is then not shown). A
 * voice is of the language when the first subtag of its `lang` is the language's ("pl-PL" and "pl_PL" for `pl`, any
 * "en-*" for `en`). Within the pool the order is:
 *
 * 1. the region of the language's tag ("en-GB" for `en`, "de-DE" for `de`) before any other region; `pl` has no
 *    region, so every Polish voice ties here;
 * 2. a woman's voice, then one whose gender is unknown, then a man's;
 * 3. the first of the list.
 *
 * So a British man's voice wins over an American woman's, but never moves the choice from the device to the service:
 * where the device runs a voice of the language, a network voice is never picked, whatever its region or gender.
 */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], language: LanguageId): V | null {
  const wanted = subtags(languageTag(language));
  const primary = wanted[0];
  const region = regionOf(wanted);
  const ofLanguage = voices.filter((voice) => subtags(voice.lang)[0] === primary);
  const local = ofLanguage.filter((voice) => voice.localService);
  const pool = local.length > 0 ? local : ofLanguage;
  const rank = (voice: V): number =>
    (region === undefined || regionOf(subtags(voice.lang)) === region ? 0 : 3) + genderRank(voice, language);
  let best: V | null = null;
  for (const voice of pool) {
    if (best === null || rank(voice) < rank(best)) {
      best = voice;
    }
  }
  return best;
}
