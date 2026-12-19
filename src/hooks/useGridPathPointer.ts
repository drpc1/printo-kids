import {
  useRef,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { cellsAlong, type BoardPoint } from "@/lib/play/grid-path";

interface GridPathPointerOptions {
  /** Columns and rows of the grid; cells are indexed row by row (`row * cols + col`). */
  cols: number;
  rows: number;
  /** Board units of one cell in the SVG's own coordinates (the grid starts at 0, 0). */
  unit: number;
  /** A solved card takes no touch. */
  disabled: boolean;
  /** The cell a tap at a point means (a tap with slack), or `null`. */
  target: (point: BoardPoint) => number | null;
  /** Whether a tap on the cell takes hold of the path: it is on the path or it extends it. */
  leads: (cell: number) => boolean;
  /** A tap on a cell (or a finger leading the path onto it). */
  onCell: (cell: number) => void;
}

interface GridPathPointer {
  /** Goes on the board's `<svg>`. */
  svgRef: RefObject<SVGSVGElement | null>;
  /** Spread onto the board's `<svg>`. */
  svgProps: {
    onPointerDown: (event: ReactPointerEvent<SVGSVGElement>) => void;
    onPointerMove: (event: ReactPointerEvent<SVGSVGElement>) => void;
    onPointerUp: (event: ReactPointerEvent<SVGSVGElement>) => void;
    onPointerCancel: (event: ReactPointerEvent<SVGSVGElement>) => void;
    onLostPointerCapture: (event: ReactPointerEvent<SVGSVGElement>) => void;
  };
  /** For a cell's `onClick`: a click without a pointer (assistive technology) taps the cell; a pointer already did. */
  clickCell: (event: ReactMouseEvent, cell: number) => void;
}

/**
 * The finger on the board of a game in which the child leads a path over a grid ("Labirynt liczbowy", "Kodowanie" in
 * Wykonaj). A finger (or the mouse) put down on the board taps the cell the point means, with slack around the end of
 * the path (`target`). When that tap was on the path or extended it (`leads`), the finger leads the path (prowadzenie
 * palcem): every cell it moves onto is a tap on that cell, without slack, and the cells a fast finger skipped or cut
 * across are tapped in order (`cellsAlong`). The board takes the pointer (`setPointerCapture`), so leading the path
 * goes on outside the board. The board's `<svg>` should be `touch-none`, so leading the path neither scrolls the page
 * nor starts a system gesture.
 */
export function useGridPathPointer({
  cols,
  rows,
  unit,
  disabled,
  target,
  leads,
  onCell,
}: GridPathPointerOptions): GridPathPointer {
  const svgRef = useRef<SVGSVGElement>(null);
  /** The pointer that leads the path, `null` while none does. */
  const leadRef = useRef<number | null>(null);
  /** Where the leading finger was at its last sample, in cell units. */
  const lastPointRef = useRef<BoardPoint | null>(null);

  /** A client point in cell units, or `null` while the SVG has no layout. */
  function toBoard(clientX: number, clientY: number): BoardPoint | null {
    const matrix = svgRef.current?.getScreenCTM();
    if (matrix === null || matrix === undefined) {
      return null;
    }
    const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    return { col: point.x / unit, row: point.y / unit };
  }

  function handleDown(event: ReactPointerEvent<SVGSVGElement>): void {
    if (disabled || leadRef.current !== null || !event.isPrimary || event.button !== 0) {
      return;
    }
    const point = toBoard(event.clientX, event.clientY);
    const cell = point === null ? null : target(point);
    if (cell === null) {
      return;
    }
    const takesHold = leads(cell);
    onCell(cell);
    if (takesHold && point !== null) {
      leadRef.current = event.pointerId;
      lastPointRef.current = point;
      svgRef.current?.setPointerCapture(event.pointerId);
    }
  }

  function handleMove(event: ReactPointerEvent<SVGSVGElement>): void {
    if (leadRef.current !== event.pointerId || disabled) {
      return;
    }
    const point = toBoard(event.clientX, event.clientY);
    if (point === null) {
      return;
    }
    const from = lastPointRef.current ?? point;
    lastPointRef.current = point;
    // Every cell the finger crossed since its last sample, without slack: a fast finger or a cut corner skips none. A
    // tap on the end of the path changes nothing; back on the cell before it, it cuts the last one.
    for (const cell of cellsAlong(from, point, cols, rows)) {
      onCell(cell);
    }
  }

  function handleUp(event: ReactPointerEvent<SVGSVGElement>): void {
    if (leadRef.current !== event.pointerId) {
      return;
    }
    leadRef.current = null;
    lastPointRef.current = null;
    if (svgRef.current?.hasPointerCapture(event.pointerId) === true) {
      svgRef.current.releasePointerCapture(event.pointerId);
    }
  }

  return {
    svgRef,
    svgProps: {
      onPointerDown: handleDown,
      onPointerMove: handleMove,
      onPointerUp: handleUp,
      onPointerCancel: handleUp,
      onLostPointerCapture: handleUp,
    },
    clickCell: (event, cell) => {
      if (event.detail === 0) {
        onCell(cell);
      }
    },
  };
}
