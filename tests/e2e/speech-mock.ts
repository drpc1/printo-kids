// Provenance: gh683-glosnik-polecenia (phase 1)
// A stand-in for the browser's speech synthesis, so the speaker of the game view is tested the same on every machine
// (headless Chromium has no voices, a desktop may have Polish ones). Installed before the page loads: `getVoices()`
// returns the scenario's list, `speak` records what is read and keeps "speaking" until `cancel` or until the test
// ends the reading, and `cancel` is counted. With `late` the list is empty until the test lets the voices arrive, as
// in Chrome (which then sends `voiceschanged`) and Safari (which may send nothing). `expectSpeakerClear` is the check
// the layout tests of the game views share: the speaker stays inside the window and off the board, the tools, ✓ and
// the exit arrow (phase 2).
import { expect, type Locator, type Page } from "@playwright/test";
import type { LanguageId } from "../../src/i18n/languages.ts";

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
export const LOCAL_BRITISH: MockVoice = {
  name: "Microsoft Hazel - English (United Kingdom)",
  lang: "en-GB",
  localService: true,
};
export const LOCAL_GERMAN: MockVoice = {
  name: "Microsoft Katja - German (Germany)",
  lang: "de-DE",
  localService: true,
};
export const LOCAL_SPANISH: MockVoice = {
  name: "Microsoft Helena - Spanish (Spain)",
  lang: "es-ES",
  localService: true,
};
export const LOCAL_PORTUGUESE: MockVoice = {
  name: "Microsoft Helia - Portuguese (Portugal)",
  lang: "pt-PT",
  localService: true,
};
export const LOCAL_FRENCH: MockVoice = {
  name: "Microsoft Hortense - French (France)",
  lang: "fr-FR",
  localService: true,
};
/** The only Spanish voice of a device from America: Spanish pages read with it (S-74, question 6 of the plan). */
export const LOCAL_MEXICAN: MockVoice = {
  name: "Microsoft Sabina - Spanish (Mexico)",
  lang: "es-MX",
  localService: true,
};

/** The only French voice of a device from Canada: French pages read with it (S-76, question 5 of the plan). */
export const LOCAL_CANADIAN: MockVoice = {
  name: "Microsoft Caroline - French (Canada)",
  lang: "fr-CA",
  localService: true,
};

/** The only Portuguese voice of many computers: Portuguese pages read with it (S-75, question 5 of the plan). */
export const LOCAL_BRAZILIAN: MockVoice = {
  name: "Microsoft Maria - Portuguese (Brazil)",
  lang: "pt-BR",
  localService: true,
};

/** The voice the speaker of a page in the language picks. A new language adds a voice here. */
export const PAGE_VOICE: Record<LanguageId, MockVoice> = {
  pl: LOCAL_POLISH,
  en: LOCAL_BRITISH,
  de: LOCAL_GERMAN,
  es: LOCAL_SPANISH,
  pt: LOCAL_PORTUGUESE,
  fr: LOCAL_FRENCH,
};

/** The speaker's accessible name on a Polish page; on another one it is `t(language, "play.readInstruction")`. */
export const SPEAKER = "Przeczytaj polecenie";

/** The speaker of the game view in any language. */
export const SPEAKER_SELECTOR = "button[data-speaker]";

/** A palette button or other toggle of a game view, never the speaker (which also has `aria-pressed`). */
export const TOOL_SELECTOR = "button[aria-pressed]:not([data-speaker])";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The speaker of the game view (with a voice of the page's language from `mockSpeech`) is there, inside the window, and overlaps none of
 * `parts` (the board or its rows and fields, the tools, ✓ and the exit arrow), as the exit arrow does.
 */
export async function expectSpeakerClear(
  game: Locator,
  label: string,
  parts: readonly (readonly [string, Box])[],
): Promise<void> {
  const button = game.locator(SPEAKER_SELECTOR);
  await expect(button).toBeVisible();
  const speaker = await button.boundingBox();
  expect(speaker, `${label}: speaker has a box`).not.toBeNull();
  if (speaker === null) {
    return;
  }
  const { width, height } = await game
    .page()
    .evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const inside =
    speaker.x >= -0.5 &&
    speaker.y >= -0.5 &&
    speaker.x + speaker.width <= width + 0.5 &&
    speaker.y + speaker.height <= height + 0.5;
  expect(inside, `${label}: speaker inside the window`).toBe(true);
  for (const [name, part] of parts) {
    const overlaps =
      speaker.x < part.x + part.width &&
      part.x < speaker.x + speaker.width &&
      speaker.y < part.y + part.height &&
      part.y < speaker.y + speaker.height;
    expect(overlaps, `${label}: speaker over ${name}`).toBe(false);
  }
}

export async function mockSpeech(
  page: Page,
  voices: readonly MockVoice[],
  options: { late?: boolean } = {},
): Promise<void> {
  await page.addInitScript(
    ({ list, late }: { list: readonly MockVoice[]; late: boolean }) => {
      interface Utterance {
        text: string;
        voice: { name: string } | null;
        lang: string;
        onend: ((event: Event) => void) | null;
        onerror: ((event: Event) => void) | null;
      }
      const log = { spoken: [] as { text: string; voice: string | null; lang: string }[], cancels: 0 };
      let current: Utterance | null = null;
      let arrived = !late;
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
        getVoices: () => (arrived ? list : []).map((voice) => ({ ...voice, voiceURI: voice.name, default: false })),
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
          arrive: (announce: boolean) => {
            arrived = true;
            if (announce) {
              events.dispatchEvent(new Event("voiceschanged"));
            }
          },
        },
      });
    },
    { list: voices, late: options.late === true },
  );
}

interface SpeechControl {
  log: () => SpeechLog;
  end: () => void;
  arrive: (announce: boolean) => void;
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

/** The voice list arrives late: with `announce` the browser sends `voiceschanged` (Chrome), without it nothing (Safari). */
export async function voicesArrive(page: Page, announce: boolean): Promise<void> {
  await page.evaluate((send) => {
    (window as unknown as { __speech: SpeechControl }).__speech.arrive(send);
  }, announce);
}
