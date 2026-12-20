/**
 * The rules of a card solved on screen by joining dots with lines (kreska): "Cienie" (PRD US-48) and "Zegar" in the
 * Połącz mode (US-49). Pure functions over an immutable state; each game view keeps the state and draws it. Nothing here
 * is saved anywhere.
 *
 * The two columns are the `from` side (left; pictures, dials) and the `to` side (right; shadows, digital clocks), both
 * indexed top to bottom as on the card. The child draws a line with two taps: a dot on one side, then a dot on the
 * other. Every dot has at most one line. The eraser (Gumka) is a tool the child picks: while it is on, a tap on a dot
 * takes that dot's line off. The answer is, for every `from` row, the row of the `to` dot it belongs to.
 */

/** A dot of the board: the `from` or the `to` dot of row `row`. */
export interface ConnectDot<S extends string> {
  readonly side: S;
  readonly row: number;
}

export interface ConnectPlayState<S extends string> {
  /** For every `from` dot, the row of the `to` dot its line goes to, `null` while it has none. */
  readonly links: readonly (number | null)[];
  /** The first of the two taps of a line, waiting for a dot on the other side. */
  readonly selected: ConnectDot<S> | null;
  /** The keyboard cursor, `null` until an arrow key is used. Taps do not move it. */
  readonly cursor: ConnectDot<S> | null;
  /** True while the eraser is picked: a tap on a dot takes its line off instead of starting one. */
  readonly eraser: boolean;
  /** True until a check and again after any change of a line: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** `from` rows whose line went to a wrong dot at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

export interface ConnectPlay<S extends string> {
  readonly start: (count: number) => ConnectPlayState<S>;
  /** The `from` row whose line ends at `dot`, or `null` when the dot has no line or is off the board. */
  readonly linkedFrom: (state: ConnectPlayState<S>, dot: ConnectDot<S>) => number | null;
  readonly canErase: (state: ConnectPlayState<S>) => boolean;
  readonly tapEraser: (state: ConnectPlayState<S>) => ConnectPlayState<S>;
  readonly tapDot: (state: ConnectPlayState<S>, dot: ConnectDot<S>) => ConnectPlayState<S>;
  readonly pressKey: (state: ConnectPlayState<S>, answer: readonly number[], key: string) => ConnectPlayState<S>;
  readonly canCheck: (state: ConnectPlayState<S>) => boolean;
  readonly checkPlay: (state: ConnectPlayState<S>, answer: readonly number[]) => ConnectPlayState<S>;
  readonly playInProgress: (state: ConnectPlayState<S>) => boolean;
}

/** The rules for a board whose left column is `sides.from` and right column `sides.to`. */
export function createConnectPlay<S extends string>(sides: { readonly from: S; readonly to: S }): ConnectPlay<S> {
  type State = ConnectPlayState<S>;
  type Dot = ConnectDot<S>;

  function start(count: number): State {
    return {
      links: Array.from({ length: count }, () => null),
      selected: null,
      cursor: null,
      eraser: false,
      dirty: true,
      solved: false,
      wrong: [],
    };
  }

  function sameDot(a: Dot | null, b: Dot): boolean {
    return a !== null && a.side === b.side && a.row === b.row;
  }

  function onBoard(state: State, dot: Dot): boolean {
    return Number.isInteger(dot.row) && dot.row >= 0 && dot.row < state.links.length;
  }

  function linkedFrom(state: State, dot: Dot): number | null {
    if (!onBoard(state, dot)) {
      return null;
    }
    if (dot.side === sides.from) {
      return state.links[dot.row] === null ? null : dot.row;
    }
    const from = state.links.indexOf(dot.row);
    return from === -1 ? null : from;
  }

  /**
   * Sets the line of `from` to `to` (or takes it off with `null`). A `to` dot that already had a line to another `from`
   * dot loses it first, so no two lines share one dot. Both touched rows leave `wrong`.
   */
  function setLink(state: State, from: number, to: number | null): State {
    if (state.links[from] === to) {
      return state;
    }
    const links = [...state.links];
    const previous = to === null ? -1 : links.indexOf(to);
    if (previous !== -1) {
      links[previous] = null;
    }
    links[from] = to;
    return {
      ...state,
      links,
      // The last line gone: the eraser has nothing left to take off, so it is put down.
      eraser: state.eraser && links.some((link) => link !== null),
      dirty: true,
      wrong: state.wrong.filter((index) => index !== from && index !== previous),
    };
  }

  /** Takes off the line that ends at `dot`; a dot without a line leaves the state as it is. */
  function unlink(state: State, dot: Dot): State {
    const from = linkedFrom(state, dot);
    return from === null ? state : setLink(state, from, null);
  }

  /** The eraser can be picked while the board has a line. */
  function canErase(state: State): boolean {
    return !state.solved && state.links.some((link) => link !== null);
  }

  /**
   * A tap on the eraser: picks it, or puts it down when it is already picked. Any half-made line is dropped. With no
   * line on the board there is nothing to erase, so it cannot be picked (`canErase`).
   */
  function tapEraser(state: State): State {
    if (state.solved || (!state.eraser && !canErase(state))) {
      return state;
    }
    return { ...state, eraser: !state.eraser, selected: null };
  }

  /**
   * A tap on a dot (the whole half row). With the eraser picked, the dot loses its line (a dot without one stays as it
   * is, and nothing is selected). With nothing selected, a dot with a line loses it and a dot without one is selected.
   * With a selected dot: the same dot is unselected, another dot on the same side takes the selection, and a dot on the
   * other side gets the line from the selected dot (taking it over from the dot's old line).
   */
  function tapDot(state: State, dot: Dot): State {
    if (state.solved || !onBoard(state, dot)) {
      return state;
    }
    if (state.eraser) {
      return unlink(state, dot);
    }
    const { selected } = state;
    if (selected === null) {
      if (linkedFrom(state, dot) !== null) {
        return unlink(state, dot);
      }
      return { ...state, selected: dot };
    }
    if (sameDot(selected, dot)) {
      return { ...state, selected: null };
    }
    if (selected.side === dot.side) {
      return { ...state, selected: dot };
    }
    const from = dot.side === sides.from ? dot.row : selected.row;
    const to = dot.side === sides.to ? dot.row : selected.row;
    return { ...setLink(state, from, to), selected: null };
  }

  /** The check button is on for a card with a line from every `from` dot that changed since the last check. */
  function canCheck(state: State): boolean {
    return !state.solved && state.dirty && state.links.every((link) => link !== null);
  }

  /** Compares the lines with `answer`. No wrong line solves the card. Not ready (see `canCheck`) → no change. */
  function checkPlay(state: State, answer: readonly number[]): State {
    if (!canCheck(state)) {
      return state;
    }
    const wrong = state.links.flatMap((link, from) => (link !== answer[from] ? [from] : []));
    if (wrong.length > 0) {
      return { ...state, dirty: false, selected: null, wrong };
    }
    return { ...state, dirty: false, selected: null, wrong: [], solved: true, cursor: null, eraser: false };
  }

  /**
   * A key on a computer: the first arrow puts the cursor on the first `from` dot; ↑ and ↓ move it in its column, ← and →
   * move it to the `from` or the `to` dot of the same row (no wrapping). Space taps the cursor's dot, Backspace and
   * Delete take its line off, Enter checks when the check is ready. Any other key leaves the state as it is.
   */
  function pressKey(state: State, answer: readonly number[], key: string): State {
    if (key === "Enter") {
      return canCheck(state) ? checkPlay(state, answer) : state;
    }
    if (state.solved) {
      return state;
    }
    if (key.startsWith("Arrow")) {
      if (state.cursor === null) {
        return { ...state, cursor: { side: sides.from, row: 0 } };
      }
      const at = state.cursor;
      const lastRow = state.links.length - 1;
      const row =
        key === "ArrowUp" ? Math.max(0, at.row - 1) : key === "ArrowDown" ? Math.min(lastRow, at.row + 1) : at.row;
      const side: S = key === "ArrowLeft" ? sides.from : key === "ArrowRight" ? sides.to : at.side;
      return { ...state, cursor: { side, row } };
    }
    if (state.cursor === null) {
      return state;
    }
    if (key === " ") {
      return tapDot(state, state.cursor);
    }
    if (key === "Backspace" || key === "Delete") {
      return unlink(state, state.cursor);
    }
    return state;
  }

  /**
   * True while leaving would lose the child's work: some `from` dot has a line and the card is not solved. Only then
   * does leaving the game view ask the parent first.
   */
  function playInProgress(state: State): boolean {
    return !state.solved && state.links.some((link) => link !== null);
  }

  return { start, linkedFrom, canErase, tapEraser, tapDot, pressKey, canCheck, checkPlay, playInProgress };
}
