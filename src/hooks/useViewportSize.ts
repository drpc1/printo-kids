import { useEffect, useState } from "react";

export interface ViewportSize {
  readonly width: number;
  readonly height: number;
}

function read(): ViewportSize {
  return typeof window === "undefined"
    ? { width: 0, height: 0 }
    : { width: window.innerWidth, height: window.innerHeight };
}

/** The size of the window in CSS pixels, kept up to date on resize and when the device is turned. */
export function useViewportSize(): ViewportSize {
  const [size, setSize] = useState(read);

  useEffect(() => {
    const update = (): void => {
      setSize((current) => {
        const next = read();
        return next.width === current.width && next.height === current.height ? current : next;
      });
    };
    update();
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
    };
  }, []);

  return size;
}
