import { useLayoutEffect, useState } from "react";

export interface ElementSize {
  width: number;
  height: number;
}

/**
 * The size of an element's box in CSS pixels, kept up to date by a `ResizeObserver`; `null` until the element is
 * mounted. The first size is read before the browser paints, so a layout counted from it never shows the fallback.
 * Pass the element from a callback ref (`useState` setter), so a new element is observed.
 */
export function useElementSize(element: Element | null): ElementSize | null {
  const [size, setSize] = useState<ElementSize | null>(null);

  useLayoutEffect(() => {
    if (element === null) {
      return;
    }
    const measure = (): void => {
      const { width, height } = element.getBoundingClientRect();
      setSize((current) =>
        current !== null && current.width === width && current.height === height ? current : { width, height },
      );
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    return () => {
      resize.disconnect();
    };
  }, [element]);

  return size;
}
