import { useLayoutEffect, useState } from "react";

/** The `play-wide` variant of `src/styles/global.css`: a screen turned sideways, where `PlayShell` has three columns. */
const PLAY_WIDE = "(orientation: landscape) and (min-aspect-ratio: 5/4)";

/** Kept free between the board and the side columns against rounding. */
const SLACK_PX = 2;

function px(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * The widest board `PlayShell` can take on a wide screen (`play-wide`): width over height of the space between its two
 * side columns, which are as wide as the controls column needs. A board that lays itself out in the box it is given
 * (the "Kodowanie" game puts its fields under or beside the grid) passes this as `boardAspect`, so the board takes the
 * whole free middle and the controls keep their size.
 *
 * `controls` is the element the view passes as `controls`: its parent is the shell's controls column and the column's
 * parent is the view. The column is measured by its children (palette and ✓), whose sizes do not depend on the
 * column, so a column squeezed by a too wide board still reports what it needs. Upright the shell ignores the aspect,
 * and the last one is kept. The column's children are watched too: after the praise the shell swaps ✓ for "Nowa karta".
 *
 * This leans on `PlayShell` rendering `controls` as a direct child of its controls column, and that column as a direct
 * child of the view (a note in `PlayShell` says so). If that changes, the aspect stays at `fallback` and the layout
 * test of the "Kodowanie" game on a phone turned sideways fails.
 */
export function useWideBoardAspect(controls: HTMLElement | null, fallback: number): number {
  const [aspect, setAspect] = useState(fallback);

  useLayoutEffect(() => {
    const column = controls?.parentElement ?? null;
    const view = column?.parentElement ?? null;
    if (controls === null || column === null || view === null) {
      return;
    }
    const wide = window.matchMedia(PLAY_WIDE);
    const measure = (): void => {
      if (!wide.matches) {
        return;
      }
      const style = getComputedStyle(view);
      const width = view.clientWidth - px(style.paddingLeft) - px(style.paddingRight);
      const height = view.clientHeight - px(style.paddingTop) - px(style.paddingBottom);
      const side = Math.max(0, ...Array.from(column.children, (child) => child.getBoundingClientRect().width));
      const free = width - 2 * px(style.columnGap) - 2 * side - SLACK_PX;
      if (free <= 0 || height <= 0) {
        return;
      }
      const next = free / height;
      setAspect((current) => (Math.abs(current - next) < 1e-3 ? current : next));
    };
    measure();
    const resize = new ResizeObserver(measure);
    const observeColumn = (): void => {
      resize.observe(column);
      for (const child of Array.from(column.children)) {
        resize.observe(child);
      }
    };
    resize.observe(view);
    resize.observe(controls);
    observeColumn();
    const swapped = new MutationObserver(() => {
      observeColumn();
      measure();
    });
    swapped.observe(column, { childList: true });
    wide.addEventListener("change", measure);
    return () => {
      swapped.disconnect();
      resize.disconnect();
      wide.removeEventListener("change", measure);
    };
  }, [controls]);

  return aspect;
}
