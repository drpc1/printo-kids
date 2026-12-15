/**
 * Which line of a game board a tap lands on ("Cienie", GitHub 603; "Zegar", US-49). The eraser takes a line off wherever it
 * is touched, not only at its dots, so the board turns a tap into a point in board units and asks here for the nearest
 * line. Pure geometry: the board's measures come in as `geometry`, nothing here knows about React or the DOM.
 */

export interface LineHitPoint {
  readonly x: number;
  readonly y: number;
}

export interface LineHitGeometry {
  /** x of the dots of the left column (pictures, dials), where every line starts. */
  readonly fromX: number;
  /** x of the dots of the right column (shadows, digital clocks), where every line ends. */
  readonly toX: number;
  /** y of the dots of `row`, on either side. */
  readonly rowCenter: (row: number) => number;
  /** How far from a line a tap still counts as on it. */
  readonly radius: number;
}

/** Distance from `point` to the segment from `(x1, y1)` to `(x2, y2)`; past an end it is the distance to that end. */
function distanceToSegment(point: LineHitPoint, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const along = lengthSquared === 0 ? 0 : ((point.x - x1) * dx + (point.y - y1) * dy) / lengthSquared;
  const t = Math.min(1, Math.max(0, along));
  return Math.hypot(point.x - (x1 + t * dx), point.y - (y1 + t * dy));
}

/**
 * The left-column row whose line is nearest to `point` and no further than `geometry.radius`, or `null` when no line is that
 * close. `links` is `ShadowsPlayState.links`: for every picture the row of its shadow, `null` while it has no line. On
 * a tie the lower picture wins, so the answer never depends on anything but the numbers.
 */
export function nearestLinkedFrom(
  links: readonly (number | null)[],
  point: LineHitPoint,
  geometry: LineHitGeometry,
): number | null {
  let best: number | null = null;
  let bestDistance = Infinity;
  links.forEach((shadow, picture) => {
    if (shadow === null) {
      return;
    }
    const distance = distanceToSegment(
      point,
      geometry.fromX,
      geometry.rowCenter(picture),
      geometry.toX,
      geometry.rowCenter(shadow),
    );
    if (distance <= geometry.radius && distance < bestDistance) {
      best = picture;
      bestDistance = distance;
    }
  });
  return best;
}
