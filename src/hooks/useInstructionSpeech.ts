import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { LanguageId } from "@/i18n/languages";
import { pickVoice } from "@/lib/play/speech-voice";

/** When the hook rereads the voice list after mounting: Chrome returns `[]` at first and Safari may never say it changed. */
const VOICE_POLL_MS = [250, 500, 1000, 2000, 3000];
/** Safety net when the browser never sends `end`: this long per character, plus a fixed part. */
const FALLBACK_MS_PER_CHAR = 120;
const FALLBACK_MS_BASE = 3000;

/** The browser's speech synthesis; `null` on the server and where a browser has only half of it (no utterances). */
function synthesis(): SpeechSynthesis | null {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window
    ? window.speechSynthesis
    : null;
}

/** The voice to read `language` with; a browser whose voice list fails counts as one without a voice of it. */
function voiceFor(synth: SpeechSynthesis | null, language: LanguageId): SpeechSynthesisVoice | null {
  try {
    return pickVoice(synth?.getVoices() ?? [], language);
  } catch {
    return null;
  }
}

function subscribeVoices(onChange: () => void): () => void {
  const synth = synthesis();
  if (synth === null) {
    return () => undefined;
  }
  synth.addEventListener("voiceschanged", onChange);
  const timers = VOICE_POLL_MS.map((delay) => setTimeout(onChange, delay));
  return () => {
    synth.removeEventListener("voiceschanged", onChange);
    timers.forEach((timer) => {
      clearTimeout(timer);
    });
  };
}

export interface InstructionSpeech {
  /** The browser has a voice of the instruction's language; the speaker is only shown then. */
  available: boolean;
  /** An instruction is being read. */
  speaking: boolean;
  /** Reads `text` in that voice. Call it straight from a tap handler: iOS drops speech started later. */
  speak: (text: string) => void;
  /** Stops reading; does nothing when nothing is read. */
  stop: () => void;
}

/**
 * The speaker of a game view (GitHub 683): wraps `window.speechSynthesis`. `language` is the language of the instruction
 * sentence, not of the page (until S-72 every instruction is Polish, also on /en/…). It prefers a voice of that language
 * on the device and falls back to one of the browser's service (`pickVoice`); with none, `available` is false. It
 * reads only on `speak`, stops on `stop` and on unmount, and saves nothing.
 */
export function useInstructionSpeech(language: LanguageId): InstructionSpeech {
  // The snapshot asks for a voice of this language; a new one only when the language changes.
  const hasVoice = useCallback((): boolean => voiceFor(synthesis(), language) !== null, [language]);
  const available = useSyncExternalStore(subscribeVoices, hasVoice, () => false);
  const [speaking, setSpeaking] = useState(false);
  // The reference keeps the browser from collecting the utterance (and losing its `end`) while it is read.
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const fallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finish = useCallback((): void => {
    utteranceRef.current = null;
    if (fallbackRef.current !== null) {
      clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }
    setSpeaking(false);
  }, []);

  const stop = useCallback((): void => {
    if (utteranceRef.current === null) {
      return;
    }
    // Cleared first, so the `end` or `error` the cancel causes is taken for a stale one.
    finish();
    synthesis()?.cancel();
  }, [finish]);

  const speak = useCallback(
    (text: string): void => {
      const synth = synthesis();
      const voice = voiceFor(synth, language);
      if (synth === null || voice === null) {
        return;
      }
      // `cancel()` right before `speak()` gives silence on iOS, so it only runs when something is still being read.
      if (utteranceRef.current !== null || synth.speaking || synth.pending) {
        utteranceRef.current = null;
        synth.cancel();
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      const done = (): void => {
        if (utteranceRef.current === utterance) {
          finish();
        }
      };
      utterance.onend = done;
      utterance.onerror = done;
      utteranceRef.current = utterance;
      if (fallbackRef.current !== null) {
        clearTimeout(fallbackRef.current);
      }
      fallbackRef.current = setTimeout(done, FALLBACK_MS_BASE + text.length * FALLBACK_MS_PER_CHAR);
      setSpeaking(true);
      synth.speak(utterance);
    },
    [finish, language],
  );

  useEffect(() => stop, [stop]);

  return { available, speaking, speak, stop };
}
