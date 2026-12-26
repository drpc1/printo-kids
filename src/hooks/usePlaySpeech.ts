import { createContext, useContext } from "react";

/** The one voice of a game view, shared by its speakers: the instruction and, on some boards, a word (GitHub 683). */
export interface PlaySpeech {
  /** The browser has a voice of the page's language; a speaker is only shown then. */
  available: boolean;
  /** The text being read, or `null`. A speaker shows itself as reading only for its own text. */
  reading: string | null;
  /** Reads `text`, or stops when that text is being read. Another text being read gives way. Call it from a tap handler. */
  toggle: (text: string) => void;
}

/** Provided by `PlayShell`, which also stops the reading (leave dialog, leaving, a new card). Outside a view: no voice. */
export const PlaySpeechContext = createContext<PlaySpeech>({
  available: false,
  reading: null,
  toggle: () => undefined,
});

/** The voice of the game view the component stands in. */
export function usePlaySpeech(): PlaySpeech {
  return useContext(PlaySpeechContext);
}
