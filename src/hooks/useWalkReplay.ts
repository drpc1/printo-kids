import { useEffect, useState, useSyncExternalStore } from "react";
import type { CodingWriteCheck } from "@/lib/coding/play";

/** The pace of the character's walk after a check: one step every 320 ms (the mockup's pace). */
export const WALK_STEP_MS = 320;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export interface WalkReplay {
  /** How many steps of `check.cells` the character has made: it stands on `cells[shown]`. */
  shown: number;
  /** The character is on its way; the view takes no taps or keys. */
  walking: boolean;
  /** The walk is over: the frame, the wrong picture or the praise may show. */
  done: boolean;
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => {
    query.removeEventListener("change", onChange);
  };
}

function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION).matches;
}

/**
 * Replays a check of a "Kodowanie" game in time (PRD US-50): the check holds the whole walk at once, and this hook says
 * how much of it is seen. It starts on the start cell and adds one step every `WALK_STEP_MS`; after the last step it
 * waits one more beat, so the child sees the character arrive before the frame or the praise. A check with no step
 * (a wrong picture in Wykonaj, or any Zapisz check, where the character stays on the start) is over at once, and so is every check with
 * `prefers-reduced-motion: reduce`.
 *
 * A new check (another reference) starts again from the start; `null` (no check, a changed field, a new card) resets
 * it. The timer is cleared on unmount and whenever the walk stops or the check changes.
 */
export function useWalkReplay(check: CodingWriteCheck | null): WalkReplay {
  const reduced = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const [replay, setReplay] = useState<{ check: CodingWriteCheck | null; ticks: number }>({ check, ticks: 0 });

  let ticks = replay.ticks;
  if (replay.check !== check) {
    // A new check starts from the start in this very render, so the old count never shows on it.
    ticks = 0;
    setReplay({ check, ticks });
  }

  const steps = check === null ? 0 : check.cells.length - 1;
  const done = check !== null && (reduced || steps === 0 || ticks > steps);
  const walking = check !== null && !done;
  const shown = done ? steps : Math.min(ticks, steps);

  useEffect(() => {
    if (!walking) {
      return;
    }
    const timer = setInterval(() => {
      setReplay((current) => (current.check === check ? { check, ticks: current.ticks + 1 } : current));
    }, WALK_STEP_MS);
    return () => {
      clearInterval(timer);
    };
  }, [walking, check]);

  return { shown, walking, done };
}
