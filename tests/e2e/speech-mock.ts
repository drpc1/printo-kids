// Provenance: gh683-glosnik-polecenia (phase 1)
// A stand-in for the browser's speech synthesis, so the speaker of the game view is tested the same on every machine
// (headless Chromium has no voices, a desktop may have Polish ones). Installed before the page loads: `getVoices()`
// returns the scenario's list, `speak` records what is read and keeps "speaking" until `cancel` or until the test
// ends the reading, and `cancel` is counted.
import type { Page } from "@playwright/test";

export interface MockVoice {
  name: string;
  lang: string;
  localService: boolean;
}

export interface SpokenLine {
  text: string;
  voice: string | null;
  lang: string;
}

export interface SpeechLog {
  spoken: SpokenLine[];
  cancels: number;
  speaking: boolean;
}

export const LOCAL_POLISH: MockVoice = { name: "Paulina", lang: "pl-PL", localService: true };
export const NETWORK_POLISH: MockVoice = { name: "Google polski", lang: "pl-PL", localService: false };
export const LOCAL_ENGLISH: MockVoice = { name: "Alex", lang: "en-US", localService: true };

/** The speaker's accessible name. */
export const SPEAKER = "Przeczytaj polecenie";

export async function mockSpeech(page: Page, voices: readonly MockVoice[]): Promise<void> {
  await page.addInitScript((list: readonly MockVoice[]) => {
    interface Utterance {
      text: string;
      voice: { name: string } | null;
      lang: string;
      onend: ((event: Event) => void) | null;
      onerror: ((event: Event) => void) | null;
    }
    const log = { spoken: [] as { text: string; voice: string | null; lang: string }[], cancels: 0 };
    let current: Utterance | null = null;
    const events = new EventTarget();
    class MockUtterance {
      text: string;
      voice: { name: string } | null = null;
      lang = "";
      onend: ((event: Event) => void) | null = null;
      onerror: ((event: Event) => void) | null = null;
      constructor(text = "") {
        this.text = text;
      }
    }
    const synth = {
      getVoices: () => list.map((voice) => ({ ...voice, voiceURI: voice.name, default: false })),
      speak(utterance: Utterance) {
        log.spoken.push({ text: utterance.text, voice: utterance.voice?.name ?? null, lang: utterance.lang });
        current = utterance;
      },
      cancel() {
        log.cancels += 1;
        const utterance = current;
        current = null;
        utterance?.onerror?.(new Event("error"));
      },
      get speaking() {
        return current !== null;
      },
      pending: false,
      paused: false,
      pause: () => undefined,
      resume: () => undefined,
      onvoiceschanged: null,
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      dispatchEvent: events.dispatchEvent.bind(events),
    };
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: synth });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: MockUtterance });
    Object.defineProperty(window, "__speech", {
      configurable: true,
      value: {
        log: () => ({ spoken: [...log.spoken], cancels: log.cancels, speaking: current !== null }),
        end: () => {
          const utterance = current;
          current = null;
          utterance?.onend?.(new Event("end"));
        },
      },
    });
  }, voices);
}

interface SpeechControl {
  log: () => SpeechLog;
  end: () => void;
}

export async function speechLog(page: Page): Promise<SpeechLog> {
  return page.evaluate(() => (window as unknown as { __speech: SpeechControl }).__speech.log());
}

/** The browser says the reading is over (`end`). */
export async function endSpeech(page: Page): Promise<void> {
  await page.evaluate(() => {
    (window as unknown as { __speech: SpeechControl }).__speech.end();
  });
}
