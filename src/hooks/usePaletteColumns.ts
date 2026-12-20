import { useLayoutEffect, useState } from "react";
import { paletteColumns } from "@/lib/sequence/palette-columns";

/** The same query as the `play-wide` variant in `src/styles/global.css`. */
const WIDE = "(orientation: landscape) and (min-aspect-ratio: 5/4)";

/**
 * How many buttons stand in a row of the Sekwencje palette sideways (`play-wide`), so that `items` buttons fit the
 * panel's height in rows. It reads the panel's `max-height` and a button's size as the page laid them out (not the
 * window size in JavaScript, which can disagree with CSS on a phone), and reads again when the window changes.
 * Upright the palette wraps by itself and the value is not used.
 *
 * `panel` is the element itself (from a callback ref kept in state), not a ref object: the game view's dialog mounts
 * its content a render after the view, so a ref was still empty when this effect ran and the palette stayed at three
 * columns, which sideways ran over the eraser and ✓.
 */
export function usePaletteColumns(panel: HTMLElement | null, items: number): number {
  const [columns, setColumns] = useState(3);

  useLayoutEffect(() => {
    const element = panel;
    if (element === null) {
      return;
    }
    const wide = window.matchMedia(WIDE);
    const measure = (): void => {
      if (!wide.matches) {
        return;
      }
      const style = getComputedStyle(element);
      const height = parseFloat(style.maxHeight) - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const button = element.querySelector("button");
      const size = button === null ? 0 : button.getBoundingClientRect().width;
      if (Number.isFinite(height) && size > 0) {
        setColumns(paletteColumns(items, height, size));
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.documentElement);
    wide.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      wide.removeEventListener("change", measure);
    };
  }, [panel, items]);

  return columns;
}
