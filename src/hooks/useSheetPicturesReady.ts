import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** How long the page waits for the next picture to arrive before it lets the parent print without the missing ones. */
const PICTURE_WAIT_MS = 10_000;

/** Address each `<image>` had when it loaded, failed, or was given up on. */
type Settled = WeakMap<SVGImageElement, string>;

function hrefOf(image: SVGImageElement): string {
  return image.href.baseVal;
}

/** The addresses the sheet still waits for, joined into one string so an unchanged list is an unchanged state. */
function awaitedPictures(root: HTMLElement, settled: Settled): string {
  return [...root.querySelectorAll("image")]
    .filter((image) => hrefOf(image) !== "" && settled.get(image) !== hrefOf(image))
    .map(hrefOf)
    .join("\n");
}

/**
 * Whether every picture file on the sheet inside `root` is loaded, so a print would have no empty places. It reads the
 * `<image>` elements of the drawing itself, so every card is covered and no card lists its pictures. A picture that
 * fails counts as settled, and when none arrives for `PICTURE_WAIT_MS` the page stops waiting: a broken file or a lost
 * connection must not block Drukuj for good.
 *
 * Pass `root` from a callback ref (`useState` setter) and, as `sheet`, the drawing the calling component renders in it:
 * a new one means the pictures have to be looked at again.
 */
export function useSheetPicturesReady(root: HTMLElement | null, sheet: ReactNode): boolean {
  const settledRef = useRef<Settled>(new WeakMap());
  const [awaited, setAwaited] = useState("");

  // An SVG <image> has no `complete`, so its own load and error events are the only signal. They do not bubble, hence
  // the capture. They come after the commit that put the picture on the page, so the listener never misses one.
  useLayoutEffect(() => {
    if (root === null) {
      return;
    }
    const settle = ({ target }: Event): void => {
      if (target instanceof SVGImageElement) {
        settledRef.current.set(target, hrefOf(target));
        setAwaited(awaitedPictures(root, settledRef.current));
      }
    };
    root.addEventListener("load", settle, true);
    root.addEventListener("error", settle, true);
    return () => {
      root.removeEventListener("load", settle, true);
      root.removeEventListener("error", settle, true);
    };
  }, [root]);

  // Before the browser can take the next click: a new card or a switched setting may have put new pictures on the sheet.
  useLayoutEffect(() => {
    if (root !== null) {
      setAwaited(awaitedPictures(root, settledRef.current));
    }
  }, [root, sheet]);

  useEffect(() => {
    if (root === null || awaited === "") {
      return;
    }
    const timer = window.setTimeout(() => {
      for (const image of root.querySelectorAll("image")) {
        settledRef.current.set(image, hrefOf(image));
      }
      setAwaited("");
    }, PICTURE_WAIT_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [root, awaited]);

  return awaited === "";
}
