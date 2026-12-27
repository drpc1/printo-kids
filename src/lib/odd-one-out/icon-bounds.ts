import type { Icon } from "./icons.ts";

export interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Points along an SVG elliptical arc (endpoint form), end points included; enough for a bounding box. */
function arcPoints(
  [x1, y1]: [number, number],
  [rxIn, ryIn, rotation, largeArc, sweep, x2, y2]: number[],
): [number, number][] {
  if (rxIn === 0 || ryIn === 0) return [[x2, y2]];
  const phi = (rotation * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = cosPhi * dx + sinPhi * dy;
  const y1p = -sinPhi * dx + cosPhi * dy;
  // Radii too small for the end points are scaled up, as the SVG specification says.
  const scale = Math.max(1, Math.sqrt((x1p * x1p) / (rxIn * rxIn) + (y1p * y1p) / (ryIn * ryIn)));
  const rx = Math.abs(rxIn) * scale;
  const ry = Math.abs(ryIn) * scale;
  const numerator = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const denominator = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const coefficient = (largeArc === sweep ? -1 : 1) * Math.sqrt(Math.max(0, numerator / denominator));
  const cxp = (coefficient * rx * y1p) / ry;
  const cyp = (-coefficient * ry * x1p) / rx;
  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;
  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;
  const theta1 = Math.atan2(uy, ux);
  let delta = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  if (sweep === 0 && delta > 0) delta -= 2 * Math.PI;
  if (sweep === 1 && delta < 0) delta += 2 * Math.PI;
  const steps = 96;
  const points: [number, number][] = [];
  for (let k = 0; k <= steps; k++) {
    const theta = theta1 + (delta * k) / steps;
    points.push([
      cx + rx * Math.cos(theta) * cosPhi - ry * Math.sin(theta) * sinPhi,
      cy + rx * Math.cos(theta) * sinPhi + ry * Math.sin(theta) * cosPhi,
    ]);
  }
  return points;
}

/**
 * The points a path passes through, for a bounding box: the end of each segment, the control points of a curve and,
 * for an arc, the whole curve (an arc bulges past its end points, and a cap drawn as an arc would otherwise be
 * measured as flat).
 */
function pathPoints(d: string): [number, number][] {
  const tokens = d.match(/[MLQCAZ]|-?\d*\.?\d+/gi) ?? [];
  const points: [number, number][] = [];
  let command = "";
  let numbers: number[] = [];
  let current: [number, number] = [0, 0];
  let start: [number, number] = [0, 0];
  const flush = () => {
    if (command === "A") {
      for (let i = 0; i + 6 < numbers.length; i += 7) {
        points.push(...arcPoints(current, numbers.slice(i, i + 7)));
        current = [numbers[i + 5], numbers[i + 6]];
      }
    } else {
      for (let i = 0; i + 1 < numbers.length; i += 2) {
        const point: [number, number] = [numbers[i], numbers[i + 1]];
        points.push(point);
        current = point;
        if (command === "M") start = point;
      }
    }
    if (command === "Z") current = start;
    numbers = [];
  };
  for (const token of tokens) {
    if (/[A-Z]/i.test(token)) {
      flush();
      command = token.toUpperCase();
    } else numbers.push(Number(token));
  }
  flush();
  return points;
}

/** The box around the ink figures of an icon (paper figures are the white details inside it). */
export function iconBounds(icon: Icon): Bounds {
  const b: Bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const add = (x: number, y: number) => {
    b.x0 = Math.min(b.x0, x);
    b.y0 = Math.min(b.y0, y);
    b.x1 = Math.max(b.x1, x);
    b.y1 = Math.max(b.y1, y);
  };
  for (const f of icon.figures) {
    if (f.tone !== "ink") continue;
    if (f.kind === "circle") {
      add(f.cx - f.r, f.cy - f.r);
      add(f.cx + f.r, f.cy + f.r);
    } else if (f.kind === "ellipse") {
      // A rotated ellipse is bounded by the larger radius all round.
      const r = Math.max(f.rx, f.ry);
      const [rx, ry] = f.rotate ? [r, r] : [f.rx, f.ry];
      add(f.cx - rx, f.cy - ry);
      add(f.cx + rx, f.cy + ry);
    } else if (f.kind === "rect") {
      add(f.x, f.y);
      add(f.x + f.width, f.y + f.height);
    } else if (f.kind === "polygon") {
      for (const [x, y] of f.points) add(x, y);
    } else if (f.kind === "line") {
      add(f.x1, f.y1);
      add(f.x2, f.y2);
    } else {
      const half = (f.strokeWidth ?? 0) / 2;
      pathPoints(f.d).forEach(([x, y]) => {
        add(x - half, y - half);
        add(x + half, y + half);
      });
    }
  }
  return b;
}
