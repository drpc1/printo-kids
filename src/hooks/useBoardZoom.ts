import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";
import {
  fitBoard,
  isZoomed,
  panBy,
  WHOLE_BOARD,
  zoomAround,
  zoomToCell,
  type ZoomFrame,
  type ZoomPoint,
  type ZoomView,
} from "@/lib/play/board-zoom";

/** A finger that moved farther than this is a pan or a pinch, not a tap. */
const TAP_SLOP_PX = 8;

interface Gesture {
  /** Pointers down on the board, in px of the container. */
  readonly pointers: Map<number, ZoomPoint>;
  /** Where the first pointer of the gesture went down. */
  start: ZoomPoint | null;
  /** The gesture moved past the slop or used two fingers: the click that follows is not a tap. */
  moved: boolean;
  /** Distance and middle of two fingers at the last move. */
  pinch: { distance: number; middle: ZoomPoint } | null;
}

export interface BoardZoom {
  /** Props of the container that holds the zoomed layer: it measures the room and takes the gestures. */
  readonly containerProps: {
    ref: RefObject<HTMLDivElement | null>;
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
    onClickCapture: (event: MouseEvent<HTMLDivElement>) => void;
  };
  readonly view: ZoomView;
  /** The view changes by a tap or a button (eased), not by a finger (follows at once). */
  readonly easing: boolean;
  /** The container and the board inside it at scale 1; `null` until the container is measured. */
  readonly frame: ZoomFrame | null;
  /** A tap on an empty field: zooms when its cell is small (see `zoomToCell`). Container px at scale 1. */
  readonly focus: (cellPx: number, center: ZoomPoint) => void;
  /** Back to the whole board (the magnifier button, a check). */
  readonly reset: () => void;
}

/**
 * The gestures of a zoomable game board (PRD US-52, glossary "Przybliżenie planszy"), over the pure math in
 * `src/lib/play/board-zoom.ts`. One finger pans a zoomed board, two fingers zoom it; a tap stays a click (on an empty
 * field or the board), and a click that ends a pan or a pinch is swallowed, so a moved finger never selects a field.
 * The pointer is captured only once it moved: a capture at `pointerdown` would send the click to the container instead
 * of the field. A change of the container's size (a phone turned) goes back to the whole board. Safari's own pinch
 * (`gesturestart`) is blocked over the board, so two fingers zoom the board, not the page.
 *
 * `aspect` is the board's width over height; the board's SVG is fitted into the container (`meet`).
 */
export function useBoardZoom(aspect: number): BoardZoom {
  const ref = useRef<HTMLDivElement | null>(null);
  const gesture = useRef<Gesture>({ pointers: new Map(), start: null, moved: false, pinch: null });
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  const [view, setView] = useState<ZoomView>(WHOLE_BOARD);
  const [easing, setEasing] = useState(true);
  const frame = box === null || box.width === 0 || box.height === 0 ? null : { box, board: fitBoard(box, aspect) };

  useEffect(() => {
    const element = ref.current;
    if (element === null) {
      return;
    }
    let measured: { width: number; height: number } | null = null;
    const resize = new ResizeObserver(() => {
      const next = { width: element.clientWidth, height: element.clientHeight };
      if (measured !== null && measured.width === next.width && measured.height === next.height) {
        return;
      }
      measured = next;
      setBox(next);
      // The bounds of a pan were counted for the old size: start from the whole board.
      setView(WHOLE_BOARD);
    });
    resize.observe(element);
    const block = (event: Event): void => {
      event.preventDefault();
    };
    element.addEventListener("gesturestart", block);
    element.addEventListener("gesturechange", block);
    return () => {
      resize.disconnect();
      element.removeEventListener("gesturestart", block);
      element.removeEventListener("gesturechange", block);
    };
  }, []);

  function local(event: PointerEvent<HTMLDivElement>): ZoomPoint {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function twoFingers(points: Map<number, ZoomPoint>): { distance: number; middle: ZoomPoint } {
    const [a, b] = [...points.values()];
    return { distance: Math.hypot(a.x - b.x, a.y - b.y), middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>): void {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    const current = gesture.current;
    if (current.pointers.size === 0) {
      current.start = local(event);
      current.moved = false;
      current.pinch = null;
    }
    current.pointers.set(event.pointerId, local(event));
    if (current.pointers.size === 2) {
      current.moved = true;
      current.pinch = twoFingers(current.pointers);
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>): void {
    const current = gesture.current;
    const previous = current.pointers.get(event.pointerId);
    if (previous === undefined || frame === null) {
      return;
    }
    const point = local(event);
    current.pointers.set(event.pointerId, point);
    if (current.pointers.size >= 2) {
      const next = twoFingers(current.pointers);
      const last = current.pinch ?? next;
      current.pinch = next;
      setEasing(false);
      setView((now) =>
        panBy(
          zoomAround(now, last.distance > 0 ? next.distance / last.distance : 1, next.middle, frame),
          next.middle.x - last.middle.x,
          next.middle.y - last.middle.y,
          frame,
        ),
      );
      return;
    }
    const start = current.start ?? point;
    if (!current.moved && Math.hypot(point.x - start.x, point.y - start.y) > TAP_SLOP_PX) {
      current.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (current.moved) {
      setEasing(false);
      setView((now) => (isZoomed(now) ? panBy(now, point.x - previous.x, point.y - previous.y, frame) : now));
    }
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>): void {
    const current = gesture.current;
    current.pointers.delete(event.pointerId);
    current.pinch = current.pointers.size >= 2 ? twoFingers(current.pointers) : null;
  }

  function onClickCapture(event: MouseEvent<HTMLDivElement>): void {
    if (gesture.current.moved) {
      // The end of a pan or a pinch: no field is selected and the entry does not end.
      event.stopPropagation();
      event.preventDefault();
      gesture.current.moved = false;
    }
  }

  return {
    containerProps: {
      ref,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClickCapture,
    },
    view,
    easing,
    frame,
    focus: (cellPx, center) => {
      if (frame === null) {
        return;
      }
      setEasing(true);
      setView((now) => zoomToCell(now, cellPx, center, frame));
    },
    reset: () => {
      setEasing(true);
      setView(WHOLE_BOARD);
    },
  };
}
