/** The part of a browser `SpeechSynthesisVoice` the choice reads; a plain object in tests. */
export interface VoiceLike {
  lang: string;
  localService: boolean;
  name: string;
  voiceURI: string;
}

function isPolish(voice: VoiceLike): boolean {
  return voice.lang.replace("_", "-").toLowerCase().startsWith("pl");
}

/**
 * Polish voices known by name to be a woman's or a man's. The browser does not say a voice's gender, so the name is all
 * there is: Paulina and Adam on Windows (Adam comes first in the list), Zosia on Apple, Zofia, Agnieszka and Marek
 * among the online voices, "Google polski" in Chrome, and the Ivona-style names some devices install.
 */
const FEMALE = /\b(paulina|zosia|zofia|agnieszka|ewa|maja|agata|google polski)\b/i;
const MALE = /\b(adam|marek|krzysztof|jacek|jan)\b/i;

/** 0 for a woman's voice, 1 for a voice of unknown gender, 2 for a man's voice. */
function genderRank(voice: VoiceLike): number {
  if (FEMALE.test(voice.name)) {
    return 0;
  }
  return MALE.test(voice.name) ? 2 : 1;
}

/**
 * The voice the speaker reads the instruction with (GitHub 683): a Polish voice that runs on the device first, then a
 * Polish one that runs on the browser's service, none otherwise (the speaker is then not shown). Within each of the
 * two a woman's voice comes first, then one whose gender is unknown, then a man's; with several alike the first of the
 * list wins. Where the device runs a voice, the choice never moves to the service for a woman's voice.
 */
export function pickPolishVoice<V extends VoiceLike>(voices: readonly V[]): V | null {
  const polish = voices.filter(isPolish);
  const local = polish.filter((voice) => voice.localService);
  const pool = local.length > 0 ? local : polish;
  let best: V | null = null;
  for (const voice of pool) {
    if (best === null || genderRank(voice) < genderRank(best)) {
      best = voice;
    }
  }
  return best;
}
