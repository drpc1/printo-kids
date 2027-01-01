import { useSyncExternalStore } from "react";

/** The `play-wide` variant of `src/styles/global.css`: a screen turned sideways, where `PlayShell` has three columns. */
export const PLAY_WIDE = "(orientation: landscape) and (min-aspect-ratio: 5/4)";

function subscribe(onChange: () => void): () => void {
  const wide = window.matchMedia(PLAY_WIDE);
  wide.addEventListener("change", onChange);
  return () => {
    wide.removeEventListener("change", onChange);
  };
}

/**
 * Whether the screen has the `play-wide` layout, for a board whose parts stand differently on it, which CSS alone cannot
 * say inside an SVG. Follows the screen: turning the phone changes it.
 */
export function usePlayWide(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PLAY_WIDE).matches,
    () => false,
  );
}
