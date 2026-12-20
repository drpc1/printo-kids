import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { pickPolishVoice } from "@/lib/play/speech-voice";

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

/** The voice to read with; a browser whose voice list fails counts as one without a Polish voice. */
function polishVoice(synth: SpeechSynthesis | null): SpeechSynthesisVoice | null {
  try {
    return pickPolishVoice(synth?.getVoices() ?? []);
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

function hasPolishVoice(): boolean {
  return polishVoice(synthesis()) !== null;
}

export interface InstructionSpeech {
  /** The browser has a Polish voice; the speaker is only shown then. */
  available: boolean;
  /** An instruction is being read. */
  speaking: boolean;
  /** Reads `text` in the Polish voice. Call it straight from a tap handler: iOS drops speech started later. */
  speak: (text: string) => void;
  /** Stops reading; does nothing when nothing is read. */
  stop: () => void;
}

/**
 * The speaker of a game view (GitHub 683): wraps `window.speechSynthesis`. It prefers a Polish voice on the device and
 * falls back to a Polish voice of the browser's service (`pickPolishVoice`); with none, `available` is false. It reads
 * only on `speak`, stops on `stop` and on unmount, and saves nothing.
 */
export function useInstructionSpeech(): InstructionSpeech {
  const available = useSyncExternalStore(subscribeVoices, hasPolishVoice, () => false);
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
      const voice = polishVoice(synth);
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
    [finish],
  );

  useEffect(() => stop, [stop]);

  return { available, speaking, speak, stop };
}
