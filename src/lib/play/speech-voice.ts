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
 * The voice the speaker reads the instruction with (GitHub 683): a Polish voice that runs on the device first, then a
 * Polish one that runs on the browser's service, none otherwise (the speaker is then not shown). With several of a
 * kind the first of the list wins.
 */
export function pickPolishVoice<V extends VoiceLike>(voices: readonly V[]): V | null {
  const polish = voices.filter(isPolish);
  return polish.find((voice) => voice.localService) ?? polish.at(0) ?? null;
}
